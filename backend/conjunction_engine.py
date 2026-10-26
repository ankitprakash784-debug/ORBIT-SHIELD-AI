"""ORBIT-SHIELD AI: two-object SGP4 comparison.

Uses an archival sample TLE modified for a controlled test.
This is NOT real satellite/debris tracking data.

SGP4 outputs both objects in the same TEME frame.
Distance is sampled at fixed time intervals; TCA is approximate.
"""

from math import sqrt
from sgp4.api import Satrec


# Archival sample TLE used only for a controlled software test.
# The second object's mean anomaly is modified to create a
# separate synthetic orbital case. Neither object is real-time data.
SATELLITE_TLE = (
    "1 00005U 58002B   00179.78495062  .00000023  "
    "00000-0  28098-4 0  4753",
    "2 00005  34.2682 348.7242 1859667 331.7664  19.3264 10.82419157413667",
)

DEBRIS_TLE = (
    "1 00005U 58002B   00179.78495062  .00000023  "
    "00000-0  28098-4 0  4753",
    "2 00005  34.2682 348.7242 1859667 331.7664  19.5000 10.82419157413667",
)


def distance_km(position_a, position_b):
    """Euclidean separation between two positions in the same frame."""
    return sqrt(sum((a - b) ** 2 for a, b in zip(position_a, position_b)))


def propagate_position(satellite, minutes_since_epoch):
    # SGP4 requires Julian date as two parts.
    jd = satellite.jdsatepoch
    fr = satellite.jdsatepochF + minutes_since_epoch / 1440.0

    # Normalize the fractional day to keep it in the expected range.
    jd_shift = int(fr)
    jd += jd_shift
    fr -= jd_shift

    error, position, velocity = satellite.sgp4(jd, fr)

    if error != 0:
        raise RuntimeError(f"SGP4 error code: {error}")

    return position, velocity


def find_sampled_closest_approach(
    horizon_hours=24.0,
    step_seconds=60.0,
):
    """Find the smallest sampled separation over a fixed time horizon."""

    if horizon_hours <= 0 or step_seconds <= 0:
        raise ValueError("Horizon and step size must be positive")

    satellite = Satrec.twoline2rv(*SATELLITE_TLE)
    debris = Satrec.twoline2rv(*DEBRIS_TLE)

    # Both sample TLEs must have the same epoch for this comparison.
    if (
        satellite.jdsatepoch != debris.jdsatepoch
        or satellite.jdsatepochF != debris.jdsatepochF
    ):
        raise ValueError("Both objects must have the same TLE epoch")

    horizon_seconds = horizon_hours * 3600.0
    sample_count = int(horizon_seconds / step_seconds)

    best = None

    for index in range(sample_count + 1):
        elapsed_seconds = index * step_seconds
        minutes_since_epoch = elapsed_seconds / 60.0

        position_a, velocity_a = propagate_position(
            satellite, minutes_since_epoch
        )
        position_b, velocity_b = propagate_position(
            debris, minutes_since_epoch
        )

        separation = distance_km(position_a, position_b)

        if best is None or separation < best["miss_distance_km"]:
            best = {
                "tca_hours": elapsed_seconds / 3600.0,
                "tca_seconds": elapsed_seconds,
                "miss_distance_km": separation,
                "position_a_km": list(position_a),
                "velocity_a_km_s": list(velocity_a),
                "position_b_km": list(position_b),
                "velocity_b_km_s": list(velocity_b),
            }
    return {
        "scenario_id": "SYNTHETIC-SGP4-001",
        "data_type": "synthetic_modified_archival_tle",
        "sampling_step_seconds": step_seconds,
        "search_horizon_hours": horizon_hours,
        "tca_hours": best["tca_hours"],
        "tca_seconds": best["tca_seconds"],
        "miss_distance_km": best["miss_distance_km"],
                "position_a_km": best["position_a_km"],
        "velocity_a_km_s": best["velocity_a_km_s"],
        "position_b_km": best["position_b_km"],
        "velocity_b_km_s": best["velocity_b_km_s"],
        "method": "SGP4 with sampled closest-approach search",
        "warning": (
            "Not real tracking data. TCA is limited by the sampling "
            "interval. This is not a calibrated collision probability."
        ),
    }


if __name__ == "__main__":
    result = find_sampled_closest_approach()

    print("ORBIT-SHIELD AI - Two-Object SGP4 Test")
    print("-" * 45)
    print("Scenario:", result["scenario_id"])
    print("Data type:", result["data_type"])
    print(f"TCA: {result['tca_hours']:.4f} hours")
    print(f"Miss distance: {result['miss_distance_km']:.6f} km")
    print(f"Sampling interval: {result['sampling_step_seconds']:.0f} seconds")
    print("Method:", result["method"])
    print("Warning:", result["warning"])
