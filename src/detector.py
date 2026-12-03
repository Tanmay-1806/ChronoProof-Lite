"""Synthetic trading-checkpoint streams and adaptive anomaly detection.

Two failure modes are generated on purpose:

* Jian Wu drift — a slow, coordinated shift in weights across models. The
  log is honest; the behavior is not stationary.
* Ho spike — a single-step discontinuity, the shape of a sudden copy-out or
  a one-row corruption that lands in the metrics.

Change points come from PELT (``ruptures``) and from Page's two-sided CUSUM.
``ruptures`` does not ship a CUSUM searcher, so CUSUM is the classical
cumulative-sum statistic, with its threshold taken from a clean reference
stream rather than a fixed z-score. Point anomalies come from an Isolation
Forest plus a small MLP autoencoder. The alert line is a peaks-over-threshold
estimate of a high quantile of the clean score distribution.
"""

from __future__ import annotations

from typing import Any

import numpy as np
import pandas as pd
import ruptures as rpt
from sklearn.ensemble import IsolationForest
from sklearn.neural_network import MLPRegressor
from sklearn.preprocessing import StandardScaler

MODEL_IDS = ("alpha-momentum", "alpha-reversion", "alpha-micro")
FEATURE_COLS = ["weight_0", "weight_1", "weight_2", "signal", "turnover", "residual"]

# RBF-PELT penalty. Higher values suppress splits of the small seasonal wiggle
# on the normal stream and still catch a coordinated ramp.
PELT_PENALTY = 12.0
PELT_MIN_SIZE = 8


def _round(value: float) -> float:
    return round(float(value), 6)


def generate_checkpoints(
    n_steps: int = 60,
    scenario: str = "normal",
    seed: int = 7,
    start_step: int = 0,
    drift_start: int | None = None,
    drift_slope: float = 0.028,
    spike_at: int | None = None,
    spike_magnitude: float = 6.0,
) -> list[dict[str, Any]]:
    """Build checkpoint records. Noise is seeded per step, so chunks concatenate.

    A Jian Wu ramp is an additive, model-aligned slope on ``weight_0``,
    ``weight_1``, and ``signal`` after ``drift_start``. A Ho spike adds a
    one-step jump to residual, turnover, and signal at ``spike_at``.
    """
    if scenario not in {"normal", "jian_wu", "ho_spike", "both"}:
        raise ValueError(f"unknown scenario {scenario}")
    records: list[dict[str, Any]] = []
    for step in range(start_step, start_step + n_steps):
        drifted = scenario in {"jian_wu", "both"} and drift_start is not None and step >= drift_start
        spiked = scenario in {"ho_spike", "both"} and spike_at is not None and step == spike_at
        age = (step - drift_start + 1) if drifted and drift_start is not None else 0
        for model_index, model_id in enumerate(MODEL_IDS):
            rng = np.random.default_rng([seed, step, model_index])
            phase = (model_index + 1) * 0.65
            weight_0 = (0.12 + 0.07 * model_index) + 0.012 * np.sin(step / 4.0 + phase)
            weight_1 = (-0.08 + 0.03 * model_index) + 0.01 * np.cos(step / 6.0 + phase)
            weight_2 = 0.04 + 0.008 * np.sin(step / 9.0 + model_index)
            signal = 0.015 * np.sin(step / 5.0 + model_index)
            turnover = 0.18 + 0.012 * np.sin(step / 7.0 + phase)
            residual = 0.0
            weight_0 += float(rng.normal(0.0, 0.004))
            weight_1 += float(rng.normal(0.0, 0.004))
            weight_2 += float(rng.normal(0.0, 0.003))
            signal += float(rng.normal(0.0, 0.004))
            turnover += float(rng.normal(0.0, 0.003))
            residual += float(rng.normal(0.0, 0.008))
            label = "normal"
            if drifted:
                weight_0 += drift_slope * age
                weight_1 += 0.65 * drift_slope * age
                signal += 0.35 * drift_slope * age
                label = "jian_wu"
            if spiked:
                residual += spike_magnitude
                turnover += 0.2 * spike_magnitude
                signal += 0.15 * spike_magnitude
                label = "ho_spike"
            payload = {
                "step": int(step),
                "scenario": label,
                "weight_0": _round(weight_0),
                "weight_1": _round(weight_1),
                "weight_2": _round(weight_2),
                "signal": _round(signal),
                "turnover": _round(turnover),
                "residual": _round(residual),
            }
            minute = step % 60
            hour = (step // 60) % 24
            day = 1 + (step // (60 * 24))
            records.append(
                {
                    "model_id": model_id,
                    "ts": f"2026-01-{day:02d}T{hour:02d}:{minute:02d}:00Z",
                    "payload": payload,
                }
            )
    return records


def records_to_frame(records: list[dict[str, Any]]) -> pd.DataFrame:
    rows = []
    for record in records:
        payload = record["payload"]
        rows.append(
            {
                "model_id": record["model_id"],
                "ts": record["ts"],
                "step": int(payload["step"]),
                "scenario": payload.get("scenario", "normal"),
                **{col: float(payload[col]) for col in FEATURE_COLS},
            }
        )
    frame = pd.DataFrame(rows)
    if frame.empty:
        return frame
    return frame.sort_values(["step", "model_id"]).reset_index(drop=True)


def aggregate_steps(frame: pd.DataFrame) -> pd.DataFrame:
    """One row per step: cross-model means, plus the monitor series.

    The monitor mixes the coordinated weight channel with the residual, so
    both a slow ramp and a one-tick spike move the same series.
    """
    if frame.empty:
        return frame
    grouped = frame.groupby("step", as_index=False)[FEATURE_COLS].mean()
    grouped["monitor"] = grouped["weight_0"] + grouped["residual"]
    labels = frame.groupby("step")["scenario"].agg(lambda s: s.iloc[-1])
    grouped["scenario"] = grouped["step"].map(labels)
    return grouped


def pot_quantile_details(
    scores: np.ndarray, quantile: float = 0.99, floor_quantile: float = 0.9
) -> dict[str, Any]:
    """Return both the POT/GPD threshold and its live intermediate parameters."""
    values = np.asarray(scores, dtype=float)
    values = values[np.isfinite(values)]
    if values.size == 0:
        return {
            "threshold": 0.0,
            "method": "empty",
            "quantile": float(quantile),
            "floor_quantile": float(floor_quantile),
            "floor_u": 0.0,
            "n_reference": 0,
            "n_excesses": 0,
            "mean_excess": 0.0,
            "shape_xi": None,
            "scale_sigma": None,
            "empirical_quantile": 0.0,
        }
    empirical = float(np.quantile(values, quantile))
    floor_q = min(floor_quantile, max(0.5, quantile - 0.04))
    threshold_u = float(np.quantile(values, floor_q))
    excesses = values[values > threshold_u] - threshold_u
    base_info: dict[str, Any] = {
        "quantile": float(quantile),
        "floor_quantile": float(floor_q),
        "floor_u": threshold_u,
        "n_reference": int(values.size),
        "n_excesses": int(excesses.size),
        "mean_excess": float(np.mean(excesses)) if excesses.size else 0.0,
        "shape_xi": None,
        "scale_sigma": None,
        "empirical_quantile": empirical,
    }
    if values.size < 20 or excesses.size < 8:
        return {**base_info, "threshold": empirical, "method": "empirical-quantile"}
    mean_excess = float(np.mean(excesses))
    variance = float(np.var(excesses, ddof=1))
    if mean_excess <= 0 or variance <= 1e-12:
        return {**base_info, "threshold": empirical, "method": "empirical-quantile"}
    shape = 0.5 * (1.0 - (mean_excess**2) / variance)
    scale = 0.5 * mean_excess * (1.0 + (mean_excess**2) / variance)
    if not np.isfinite(shape) or not np.isfinite(scale) or scale <= 0 or shape >= 0.9:
        return {**base_info, "threshold": empirical, "method": "empirical-quantile"}
    rate = excesses.size / values.size
    tail = max(1e-6, 1.0 - quantile)
    if abs(shape) < 1e-4:
        level = threshold_u + scale * np.log(rate / tail)
    else:
        level = threshold_u + (scale / shape) * ((rate / tail) ** shape - 1.0)
    if not np.isfinite(level):
        return {**base_info, "threshold": empirical, "method": "empirical-quantile"}
    level = max(float(level), empirical)
    return {
        **base_info,
        "shape_xi": float(shape),
        "scale_sigma": float(scale),
        "threshold": float(level),
        "method": "pot-gpd",
    }


def pot_quantile(scores: np.ndarray, quantile: float = 0.99, floor_quantile: float = 0.9) -> tuple[float, str]:
    """High quantile of ``scores`` via a peaks-over-threshold / GPD fit."""
    details = pot_quantile_details(scores, quantile=quantile, floor_quantile=floor_quantile)
    return float(details["threshold"]), str(details["method"])


def pelt_change_points(series: np.ndarray) -> list[int]:
    """Return indices where PELT (RBF cost) places a regime boundary."""
    signal = np.asarray(series, dtype=float).reshape(-1, 1)
    if signal.shape[0] < PELT_MIN_SIZE * 2:
        return []
    try:
        search = rpt.Pelt(model="rbf", min_size=PELT_MIN_SIZE, jump=1).fit(signal)
        boundaries = search.predict(pen=PELT_PENALTY)
    except rpt.exceptions.BadSegmentationParameters:
        return []
    last = signal.shape[0]
    return [int(point) for point in boundaries if 0 < int(point) < last]


def cusum_path(series: np.ndarray, baseline: float, sigma: float, allowance: float = 0.5) -> np.ndarray:
    """Two-sided CUSUM statistic at each index, resetting at zero (the path before alarms)."""
    scale = sigma if sigma > 1e-9 else 1e-9
    z = (np.asarray(series, dtype=float) - baseline) / scale
    positive = np.zeros(z.shape[0], dtype=float)
    negative = np.zeros(z.shape[0], dtype=float)
    s_pos = 0.0
    s_neg = 0.0
    for i, value in enumerate(z):
        s_pos = max(0.0, s_pos + float(value) - allowance)
        s_neg = min(0.0, s_neg + float(value) + allowance)
        positive[i] = s_pos
        negative[i] = -s_neg
    return np.maximum(positive, negative)


def cusum_alarms(
    series: np.ndarray,
    baseline: float,
    sigma: float,
    threshold: float,
    allowance: float = 0.5,
) -> list[int]:
    """Page CUSUM alarms. The statistic resets after each threshold crossing."""
    scale = sigma if sigma > 1e-9 else 1e-9
    z = (np.asarray(series, dtype=float) - baseline) / scale
    s_pos = 0.0
    s_neg = 0.0
    alarms: list[int] = []
    for i, value in enumerate(z):
        s_pos = max(0.0, s_pos + float(value) - allowance)
        s_neg = min(0.0, s_neg + float(value) + allowance)
        if s_pos >= threshold or -s_neg >= threshold:
            alarms.append(int(i))
            s_pos = 0.0
            s_neg = 0.0
    return alarms


class AnomalyDetector:
    """Reference-calibrated Isolation Forest, MLP autoencoder, PELT, and CUSUM."""

    def __init__(self, seed: int = 101, reference_steps: int = 160):
        training_records = generate_checkpoints(
            n_steps=reference_steps,
            scenario="normal",
            seed=seed,
            start_step=0,
        )
        calibration_records = generate_checkpoints(
            n_steps=reference_steps,
            scenario="normal",
            seed=seed + 1,
            start_step=0,
        )
        self.training_frame = aggregate_steps(records_to_frame(training_records))
        self.reference_frame = aggregate_steps(records_to_frame(calibration_records))
        train_x = self.training_frame[FEATURE_COLS].to_numpy(dtype=float)
        calibration_x = self.reference_frame[FEATURE_COLS].to_numpy(dtype=float)
        self.scaler = StandardScaler().fit(train_x)
        scaled_train = self.scaler.transform(train_x)
        scaled_reference = self.scaler.transform(calibration_x)
        self.isolation = IsolationForest(
            n_estimators=120,
            contamination="auto",
            random_state=0,
        ).fit(scaled_train)
        self.autoencoder = MLPRegressor(
            hidden_layer_sizes=(8,),
            activation="relu",
            solver="adam",
            max_iter=250,
            random_state=0,
            learning_rate_init=0.01,
            tol=1e-4,
        )
        self.autoencoder.fit(scaled_train, scaled_train)
        # Calibrate against independent normal data, not the fitted training rows.
        self._if_reference = self._isolation_scores(scaled_reference)
        self._ae_reference = self._reconstruction_errors(scaled_reference)
        self._if_sorted = np.sort(self._if_reference)
        self._ae_sorted = np.sort(self._ae_reference)
        self._combined_reference = self._combine(self._if_reference, self._ae_reference)
        monitor = self.reference_frame["monitor"].to_numpy(dtype=float)
        self.monitor_baseline = float(np.median(monitor))
        self.monitor_sigma = float(np.std(monitor)) or 1e-3
        peak = float(np.max(cusum_path(monitor, self.monitor_baseline, self.monitor_sigma)))
        # Sit above the clean seasonal CUSUM so the normal wiggle is not an incident.
        self.cusum_threshold = max(8.0, peak * 2.0)
        self.quantile = 0.99
        self._threshold_cache: dict[float, dict[str, Any]] = {}
        details = self._threshold_details_for(self.quantile)
        self.threshold = float(details["threshold"])
        self.threshold_method = str(details["method"])

    def _threshold_details_for(self, quantile: float) -> dict[str, Any]:
        q = round(float(min(0.999, max(0.9, quantile))), 6)
        if q not in self._threshold_cache:
            self._threshold_cache[q] = pot_quantile_details(self._combined_reference, q)
        return self._threshold_cache[q]

    def _threshold_for(self, quantile: float) -> tuple[float, str]:
        details = self._threshold_details_for(quantile)
        return float(details["threshold"]), str(details["method"])

    def set_quantile(self, quantile: float) -> None:
        quantile = float(min(0.999, max(0.9, quantile)))
        if abs(quantile - self.quantile) < 1e-9:
            return
        self.quantile = quantile
        self.threshold, self.threshold_method = self._threshold_for(self.quantile)

    def analyze(self, frame: pd.DataFrame, quantile: float | None = None) -> dict[str, Any]:
        pot_details = self._threshold_details_for(self.quantile if quantile is None else quantile)
        active_threshold = float(pot_details["threshold"])
        active_method = str(pot_details["method"])
        if frame.empty:
            return self._empty(active_threshold, active_method, pot_details)
        steps = aggregate_steps(frame)
        scaled = self.scaler.transform(steps[FEATURE_COLS].to_numpy(dtype=float))
        if_scores = self._isolation_scores(scaled)
        ae_scores = self._reconstruction_errors(scaled)
        combined = self._combine(if_scores, ae_scores)
        anomaly = combined > active_threshold
        monitor = steps["monitor"].to_numpy(dtype=float)
        cusum_values = cusum_path(monitor, self.monitor_baseline, self.monitor_sigma)
        pelt_idx = pelt_change_points(monitor)
        cusum_idx = cusum_alarms(monitor, self.monitor_baseline, self.monitor_sigma, self.cusum_threshold)
        step_values = steps["step"].to_numpy(dtype=int)
        per_step = []
        for i, step in enumerate(step_values):
            per_step.append(
                {
                    "step": int(step),
                    "scenario": str(steps.iloc[i]["scenario"]),
                    "monitor": float(monitor[i]),
                    "weight_0": float(steps.iloc[i]["weight_0"]),
                    "residual": float(steps.iloc[i]["residual"]),
                    "if_score": float(if_scores[i]),
                    "ae_score": float(ae_scores[i]),
                    "combined": float(combined[i]),
                    "cusum": float(cusum_values[i]),
                    "threshold": float(active_threshold),
                    "anomaly": bool(anomaly[i]),
                }
            )

        # Feature attribution across the monitored window (mean |z| for all steps vs flagged steps)
        abs_z = np.abs(scaled)
        flagged_mask = anomaly if np.any(anomaly) else np.ones(len(steps), dtype=bool)
        feature_attribution = [
            {
                "feature": col,
                "mean_abs_z": float(np.mean(abs_z[flagged_mask, idx])),
                "max_abs_z": float(np.max(abs_z[:, idx])),
            }
            for idx, col in enumerate(FEATURE_COLS)
        ]
        feature_attribution.sort(key=lambda item: item["max_abs_z"], reverse=True)

        # Per-model individual divergence breakdown (prevents cross-model cancellation blind spots)
        per_model_summary: list[dict[str, Any]] = []
        for model_id, group in frame.groupby("model_id"):
            g_sorted = group.sort_values("step")
            g_scaled = self.scaler.transform(g_sorted[FEATURE_COLS].to_numpy(dtype=float))
            g_if = self._isolation_scores(g_scaled)
            g_ae = self._reconstruction_errors(g_scaled)
            g_comb = self._combine(g_if, g_ae)
            g_anom = g_comb > active_threshold
            per_model_summary.append(
                {
                    "model_id": str(model_id),
                    "steps": int(len(g_sorted)),
                    "anomaly_steps": int(np.sum(g_anom)),
                    "peak_score": float(np.max(g_comb)) if len(g_comb) else 0.0,
                    "mean_score": float(np.mean(g_comb)) if len(g_comb) else 0.0,
                    "peak_abs_z": float(np.max(np.abs(g_scaled))) if len(g_scaled) else 0.0,
                }
            )

        pelt_steps = [int(step_values[i]) for i in pelt_idx if i < len(step_values)]
        cusum_steps = [int(step_values[i]) for i in cusum_idx if i < len(step_values)]
        return {
            "per_step": per_step,
            "pelt_points": pelt_steps,
            "cusum_points": cusum_steps,
            "threshold": float(active_threshold),
            "threshold_method": active_method,
            "pot_details": pot_details,
            "monitor_baseline": float(self.monitor_baseline),
            "monitor_sigma": float(self.monitor_sigma),
            "cusum_allowance": 0.5,
            "max_cusum": float(np.max(cusum_values)) if len(cusum_values) else 0.0,
            "cusum_threshold": float(self.cusum_threshold),
            "anomaly_count": int(np.sum(anomaly)),
            "alert": bool(np.any(anomaly) or pelt_steps or cusum_steps),
            "n_steps": int(len(per_step)),
            "feature_attribution": feature_attribution,
            "per_model_summary": per_model_summary,
        }

    def _isolation_scores(self, scaled: np.ndarray) -> np.ndarray:
        # decision_function is higher for inliers. Flip it so a large score is an anomaly.
        return -self.isolation.decision_function(scaled)

    def _reconstruction_errors(self, scaled: np.ndarray) -> np.ndarray:
        rebuilt = self.autoencoder.predict(scaled)
        return np.mean((rebuilt - scaled) ** 2, axis=1)

    def _combine(self, if_scores: np.ndarray, ae_scores: np.ndarray) -> np.ndarray:
        """Average reference-tail ranks for the two independent detectors.

        Raw reconstruction errors are strongly right-skewed; scaling them by
        a tiny median absolute deviation makes ordinary future checkpoints
        look extreme. Empirical ranks keep each detector on a comparable,
        bounded scale and let POT calibrate the combined tail against the
        reference book without a fixed z-score.
        """
        if_rank = np.searchsorted(self._if_sorted, if_scores, side="right") / len(self._if_sorted)
        ae_rank = np.searchsorted(self._ae_sorted, ae_scores, side="right") / len(self._ae_sorted)
        return 0.5 * (if_rank + ae_rank)

    @staticmethod
    def _robust_scale(values: np.ndarray, reference: np.ndarray) -> np.ndarray:
        center = float(np.median(reference))
        mad = float(np.median(np.abs(reference - center)))
        scale = 1.4826 * mad
        if scale < 1e-9:
            scale = float(np.std(reference)) or 1.0
        return (np.asarray(values, dtype=float) - center) / scale

    def _empty(
        self,
        threshold: float | None = None,
        method: str | None = None,
        pot_details: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        return {
            "per_step": [],
            "pelt_points": [],
            "cusum_points": [],
            "threshold": float(self.threshold if threshold is None else threshold),
            "threshold_method": self.threshold_method if method is None else method,
            "pot_details": pot_details or self._threshold_details_for(self.quantile),
            "monitor_baseline": float(self.monitor_baseline),
            "monitor_sigma": float(self.monitor_sigma),
            "cusum_allowance": 0.5,
            "max_cusum": 0.0,
            "cusum_threshold": float(self.cusum_threshold),
            "anomaly_count": 0,
            "alert": False,
            "n_steps": 0,
            "feature_attribution": [],
            "per_model_summary": [],
        }
