from math import sqrt
from typing import Dict, Tuple

from backend.maneuver_simulator import rk4_step, norm

Vector3 = Tuple[float, float, float]

EARTH_RADIUS_KM = 6378.137


def subtract(a: Vector3, b: Vector3) -> Vector3:
    return (a[0] - b[0], a[1] - b[1], a[2] - b[2])


def distance(a: Vector3, b: Vector3) -> float:
    return norm(subtract(a, b))


def unit(v: Vector3) -> Vector3:
    magnitude = norm(v)
    if magnitude == 0:
        raise ValueError("Cannot normalize a zero vector.")
    return (v[0] / magnitude, v[1] / magnitude, v[2] / magnitude)


def cross(a: Vector3, b: Vector3) -> Vector3:
    return (
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
    )


def add(a: Vector3, b: Vector3) -> Vector3:
    return (a[0] + b[0], a[1] + b[1], a[2] + b[2])


def scale(s: float, v: Vector3) -> Vector3:
    return (s * v[0], s * v[1], s * v[2])


def propagate_pair(
    position_a: Vector3,
    velocity_a: Vector3,
    position_b: Vector3,
    velocity_b: Vector3,
    duration_seconds: float,
    step_seconds: float,
) -> Dict:
    """Propagate two objects with the same two-body gravity model."""

    if duration_seconds <= 0 or step_seconds <= 0:
        raise ValueError("Duration and step size must be positive.")

    r_a, v_a = position_a, velocity_a
    r_b, v_b = position_b, velocity_b

    elapsed = 0.0
    closest_distance = distance(r_a, r_b)
    closest_time = 0.0
    minimum_radius_a = norm(r_a)
    minimum_radius_b = norm(r_b)

    while elapsed < duration_seconds:
        dt = min(step_seconds, duration_seconds - elapsed)

        r_a, v_a = rk4_step(r_a, v_a, dt)
        r_b, v_b = rk4_step(r_b, v_b, dt)
        elapsed += dt

        separation = distance(r_a, r_b)

        if separation < closest_distance:
            closest_distance = separation
            closest_time = elapsed

        minimum_radius_a = min(minimum_radius_a, norm(r_a))
        minimum_radius_b = min(minimum_radius_b, norm(r_b))

    return {
        "minimum_separation_km": round(closest_distance, 6),
        "sampled_tca_seconds": round(closest_time, 3),
        "final_separation_km": round(distance(r_a, r_b), 6),
        "minimum_radius_a_km": round(minimum_radius_a, 6),
        "minimum_radius_b_km": round(minimum_radius_b, 6),
    }


def run_demo() -> Dict:
    # Synthetic objects in a common inertial coordinate frame.
    # These are invented test states, not real satellite ephemerides.
    position_a = (7000.0, 0.0, 0.0)
    velocity_a = (0.0, 7.54605329, 0.0)

    position_b = (7000.0, 20.0, 0.0)
    velocity_b = (0.0, 7.54605329, 0.0)

    duration = 3600.0
    step = 10.0
    delta_v_m_s = 1.0
    delta_v_km_s = delta_v_m_s / 1000.0

    # Baseline: neither object performs a maneuver.
    baseline = propagate_pair(
        position_a, velocity_a, position_b, velocity_b,
        duration, step
    )

    # Construct illustrative local directions for object A.
    radial = unit(position_a)
    normal = unit(cross(position_a, velocity_a))
    along_track = unit(velocity_a)

    directions = {
        "A": ("along_track", along_track),
        "B": ("cross_track", normal),
        "C": ("radial", radial),
    }

    candidates = []

    for option, (direction_name, direction) in directions.items():
        changed_velocity_a = add(
            velocity_a,
            scale(delta_v_km_s, direction),
        )

        result = propagate_pair(
            position_a, changed_velocity_a,
            position_b, velocity_b,
            duration, step,
        )

        candidates.append({
            "option": option,
            "direction": direction_name,
            "delta_v_m_s": delta_v_m_s,
            **result,
            "change_vs_baseline_km": round(
                result["minimum_separation_km"]
                - baseline["minimum_separation_km"],
                6,
            ),
            "safety_status": "NOT_ASSESSED",
        })

    return {
        "scenario_id": "SYNTHETIC-TWO-BODY-001",
        "model": "two_body_earth_gravity_rk4",
        "duration_seconds": duration,
        "integration_step_seconds": step,
        "baseline": baseline,
        "maneuver_candidates": candidates,
        "recommended_option": None,
        "decision": "HUMAN_REVIEW_REQUIRED",
        "warning": (
            "Synthetic two-body demonstration only. TCA is sampled, "
            "and these invented states do not represent real satellites. "
            "No uncertainty, secondary-conjunction screening, calibrated "
            "collision probability, or operational safety assessment."
        ),
    }


if __name__ == "__main__":
    import json
    print(json.dumps(run_demo(), indent=2))
