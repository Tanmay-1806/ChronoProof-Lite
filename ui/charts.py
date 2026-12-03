"""Apache ECharts 6.1 option builders for ChronoProof-Lite."""

from __future__ import annotations

from typing import Any

import pandas as pd

_LEGEND = {"top": 2, "left": 8, "icon": "roundRect", "itemWidth": 10, "itemHeight": 10}
_GRID = {"left": 14, "right": 20, "top": 58, "bottom": 46, "containLabel": True}
_MARKER_COLOR = "#94A3B8"


def model_trajectories_spec(
    weights_df: pd.DataFrame,
    model_names: dict[str, str],
    feature: str = "weight_0",
) -> dict[str, Any]:
    """Pivot per-model feature trajectories into a wide dataframe for ECharts."""
    if weights_df.empty:
        return {"series": []}
    work = weights_df.copy()
    work["Model"] = work["model_id"].map(model_names).fillna(work["model_id"])
    wide = work.pivot_table(index="step", columns="Model", values=feature, aggfunc="mean").reset_index()
    wide["step"] = wide["step"].astype(str)
    series_cols = [c for c in wide.columns if c != "step"]
    return {
        "dataset": {"source": wide},
        "tooltip": {"trigger": "axis"},
        "legend": _LEGEND,
        "grid": _GRID,
        "dataZoom": [
            {"type": "inside"},
            {"type": "slider", "height": 18, "bottom": 8},
        ],
        "xAxis": {"type": "category", "boundaryGap": False, "name": "Time step"},
        "yAxis": {"type": "value", "scale": True, "name": feature},
        "series": [
            {
                "name": col,
                "type": "line",
                "smooth": 0.25,
                "showSymbol": False,
                "lineStyle": {"width": 2.2},
                "emphasis": {"focus": "series"},
                "encode": {"x": "step", "y": col},
            }
            for col in series_cols
        ],
    }


def watch_and_cusum_spec(
    steps_df: pd.DataFrame,
    pelt_points: list[int],
    cusum_points: list[int],
    cusum_threshold: float,
) -> dict[str, Any]:
    """Dual-axis ECharts line + CUSUM statistic with PELT & CUSUM markers."""
    source = steps_df[["step", "monitor", "cusum", "residual"]].copy()
    source["step"] = source["step"].astype(str)

    mark_lines: list[dict[str, Any]] = []
    for pt in pelt_points[:8]:
        mark_lines.append(
            {
                "name": f"PELT #{pt}",
                "xAxis": str(pt),
                "lineStyle": {"color": "#DC2626", "type": "dashed", "width": 1.6},
                "label": {"show": True, "position": "insideEndTop", "fontSize": 10, "formatter": "{b}"},
            }
        )
    for idx, pt in enumerate(cusum_points[:10]):
        mark_lines.append(
            {
                "name": f"CUSUM #{pt}",
                "xAxis": str(pt),
                "lineStyle": {"color": "#EA580C", "type": "dotted", "width": 1.4},
                # Show label only on the first CUSUM crossing so consecutive ticks don't collide
                "label": {
                    "show": idx == 0,
                    "position": "insideStartTop",
                    "fontSize": 10,
                    "formatter": "{b}",
                },
            }
        )

    watch_series: dict[str, Any] = {
        "name": "Watch signal",
        "type": "line",
        "yAxisIndex": 0,
        "smooth": 0.2,
        "showSymbol": False,
        "lineStyle": {"width": 2.4},
        "encode": {"x": "step", "y": "monitor"},
    }
    if mark_lines:
        watch_series["markLine"] = {
            "silent": True,
            "symbol": ["none", "none"],
            "data": mark_lines,
        }

    cusum_series: dict[str, Any] = {
        "name": "Page CUSUM",
        "type": "line",
        "yAxisIndex": 1,
        "smooth": 0.15,
        "showSymbol": False,
        "lineStyle": {"width": 1.8, "type": "dashed"},
        "areaStyle": {"opacity": 0.14},
        "encode": {"x": "step", "y": "cusum"},
        "markLine": {
            "silent": True,
            "symbol": ["none", "none"],
            "lineStyle": {"color": "#EA580C", "type": "dashed", "opacity": 0.75},
            "label": {
                "position": "insideEndTop",
                "formatter": f"CUSUM limit ({cusum_threshold:.1f})",
                "fontSize": 10,
            },
            "data": [{"yAxis": round(float(cusum_threshold), 3)}],
        },
    }

    return {
        "dataset": {"source": source},
        "tooltip": {"trigger": "axis"},
        "legend": _LEGEND,
        "grid": _GRID,
        "dataZoom": [
            {"type": "inside"},
            {"type": "slider", "height": 18, "bottom": 8},
        ],
        "xAxis": {"type": "category", "boundaryGap": False},
        "yAxis": [
            {"type": "value", "name": "Watch signal", "scale": True},
            {"type": "value", "name": "CUSUM", "scale": True, "splitLine": {"show": False}},
        ],
        "series": [watch_series, cusum_series],
    }


def anomaly_score_spec(steps_df: pd.DataFrame, threshold: float) -> dict[str, Any]:
    """Combined unusualness score with adaptive POT/GPD threshold markLine."""
    source = steps_df[["step", "combined", "if_score", "ae_score"]].copy()
    source["step"] = source["step"].astype(str)
    source["combined"] = source["combined"].round(4)

    return {
        "dataset": {"source": source},
        "tooltip": {"trigger": "axis"},
        "legend": _LEGEND,
        "grid": _GRID,
        "dataZoom": [
            {"type": "inside"},
            {"type": "slider", "height": 18, "bottom": 8},
        ],
        "xAxis": {"type": "category", "boundaryGap": False},
        "yAxis": {"type": "value", "min": 0, "max": 1.12, "name": "Ensemble rank"},
        "series": [
            {
                "name": "Combined rank",
                "type": "line",
                "smooth": 0.2,
                "showSymbol": False,
                "lineStyle": {"width": 2.4},
                "areaStyle": {"opacity": 0.16},
                "encode": {"x": "step", "y": "combined"},
                "markLine": {
                    "silent": True,
                    "symbol": ["none", "none"],
                    "lineStyle": {"color": "#EA580C", "type": "dashed", "width": 2},
                    "label": {
                        "position": "insideStartBottom",
                        "formatter": f"POT/GPD limit ({threshold:.3f})",
                        "fontSize": 10,
                    },
                    "data": [{"yAxis": round(float(threshold), 4)}],
                },
            }
        ],
    }


def feature_attribution_spec(attribution: list[dict[str, Any]]) -> dict[str, Any]:
    """Horizontal bar chart of peak and flagged-mean |z-score| per feature."""
    if not attribution:
        return {"series": []}
    df = pd.DataFrame(attribution).sort_values("max_abs_z", ascending=True)
    df["mean_abs_z"] = df["mean_abs_z"].round(2)
    df["max_abs_z"] = df["max_abs_z"].round(2)
    return {
        "dataset": {"source": df},
        "tooltip": {"trigger": "axis"},
        "legend": _LEGEND,
        "grid": {"left": 12, "right": 18, "top": 38, "bottom": 12, "containLabel": True},
        "xAxis": {"type": "value", "name": "|z-score| vs clean reference"},
        "yAxis": {"type": "category"},
        "series": [
            {
                "name": "Flagged window mean |z|",
                "type": "bar",
                "encode": {"x": "mean_abs_z", "y": "feature"},
            },
            {
                "name": "Peak |z|",
                "type": "bar",
                "encode": {"x": "max_abs_z", "y": "feature"},
            },
        ],
    }


def tradeoff_exposure_spec(table: pd.DataFrame) -> dict[str, Any]:
    """Exposure wait (seconds) vs batch interval K."""
    df = table[["k", "worst_case_exposure_seconds", "mean_exposure_seconds"]].copy()
    df["k"] = df["k"].astype(str)
    return {
        "dataset": {"source": df},
        "tooltip": {"trigger": "axis"},
        "legend": _LEGEND,
        "grid": {"left": 14, "right": 18, "top": 56, "bottom": 16, "containLabel": True},
        "xAxis": {"type": "category", "name": "K"},
        "yAxis": {"type": "value", "name": "Seconds"},
        "series": [
            {
                "name": "Worst-case wait (s)",
                "type": "line",
                "smooth": 0.25,
                "encode": {"x": "k", "y": "worst_case_exposure_seconds"},
            },
            {
                "name": "Average wait (s)",
                "type": "line",
                "smooth": 0.25,
                "lineStyle": {"type": "dashed"},
                "encode": {"x": "k", "y": "mean_exposure_seconds"},
            },
        ],
    }


def tradeoff_fee_spec(table: pd.DataFrame) -> dict[str, Any]:
    """Illustrative anchoring fee (USD) vs batch interval K."""
    df = table[["k", "illustrative_fee_usd", "anchors"]].copy()
    df["k"] = df["k"].astype(str)
    df["illustrative_fee_usd"] = df["illustrative_fee_usd"].round(2)
    return {
        "dataset": {"source": df},
        "tooltip": {"trigger": "axis"},
        "legend": _LEGEND,
        "grid": {"left": 14, "right": 18, "top": 56, "bottom": 16, "containLabel": True},
        "xAxis": {"type": "category", "name": "K"},
        "yAxis": {"type": "value", "axisLabel": {"formatter": "$%,.2f"}},
        "series": [
            {
                "name": "Estimated total fee (USD)",
                "type": "bar",
                "encode": {"x": "k", "y": "illustrative_fee_usd"},
            }
        ],
    }
