from math import sqrt


def evaluate_maneuvers(
    initial_miss_distance_km: float,
    relative_speed_km_s: float,
    maneuver_delta_v_m_s: float = 1.0,
    minimum_separation_km: float = 5.0,
):
    """
    Educational maneuver-ranking model.

    This is a simplified screening model, NOT an orbital maneuver
    optimizer. It does not propagate post-maneuver orbital states.
    """

    if initial_miss_distance_km < 0:
        raise ValueError("Miss distance cannot be negative.")

    if relative_speed_km_s < 0:
        raise ValueError("Relative speed cannot be negative.")

    if maneuver_delta_v_m_s <= 0:
        raise ValueError("Maneuver delta-v must be greater than zero.")

    if minimum_separation_km <= 0:
        raise ValueError("Minimum separation must be greater than zero.")

    # Candidate directions are illustrative only.
    # These scores are NOT physically predicted miss distances.
    candidates = [
        {
            "option": "A",
            "direction": "along_track",
            "delta_v_m_s": maneuver_delta_v_m_s,
            "model_status": "NOT_PROPAGATED",
        },
        {
            "option": "B",
            "direction": "cross_track",
            "delta_v_m_s": maneuver_delta_v_m_s,
            "model_status": "NOT_PROPAGATED",
        },
        {
            "option": "C",
            "direction": "radial",
            "delta_v_m_s": maneuver_delta_v_m_s,
            "model_status": "NOT_PROPAGATED",
        },
    ]

    # The current separation is reported as context only.
    # Do not infer that any candidate improves it.
    for candidate in candidates:
        candidate["current_miss_distance_km"] = round(
            initial_miss_distance_km, 6
        )
        candidate["relative_speed_km_s"] = round(
            relative_speed_km_s, 6
        )
        candidate["minimum_separation_target_km"] = (
            minimum_separation_km
        )
        candidate["predicted_miss_distance_km"] = None
        candidate["safe"] = None
        candidate["note"] = (
            "Candidate requires orbital-state propagation and "
            "secondary-conjunction screening before safety can be assessed."
        )

    return {
        "model": "illustrative_maneuver_candidates_v1",
        "assessment_status": "NOT_ASSESSED",
        "initial_miss_distance_km": round(
            initial_miss_distance_km, 6
        ),
        "relative_speed_km_s": round(relative_speed_km_s, 6),
        "minimum_separation_target_km": minimum_separation_km,
        "candidates": candidates,
        "recommended_option": None,
        "decision": "HUMAN_REVIEW_REQUIRED",
        "warning": (
            "No candidate has been proven safe. This prototype does not "
            "calculate post-maneuver trajectories or calibrated collision "
            "probabilities. Do not use it for real spacecraft operations."
        ),
    }
