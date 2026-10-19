from math import sqrt
from typing import Dict, Tuple


Vector3 = Tuple[float, float, float]

EARTH_MU_KM3_S2 = 398600.4418


def add(a: Vector3, b: Vector3) -> Vector3:
    return (a[0] + b[0], a[1] + b[1], a[2] + b[2])


def scale(s: float, v: Vector3) -> Vector3:
    return (s * v[0], s * v[1], s * v[2])


def norm(v: Vector3) -> float:
    return sqrt(v[0] ** 2 + v[1] ** 2 + v[2] ** 2)


def gravity(position: Vector3) -> Vector3:
    radius = norm(position)

    if radius < 1.0:
        raise ValueError("Invalid orbital position.")

    factor = -EARTH_MU_KM3_S2 / radius**3
    return scale(factor, position)


def rk4_step(
    position: Vector3,
    velocity: Vector3,
    dt: float,
) -> Tuple[Vector3, Vector3]:
    """Propagate a point mass using a two-body Earth gravity model."""

    def derivative(state):
        r, v = state
        return v, gravity(r)

    def combine(state, derivative_value, factor):
        r, v = state
        dr, dv = derivative_value
        return add(r, scale(factor, dr)), add(v, scale(factor, dv))

    state = (position, velocity)

    k1 = derivative(state)
    k2 = derivative(combine(state, k1, dt / 2))
    k3 = derivative(combine(state, k2, dt / 2))
    k4 = derivative(combine(state, k3, dt))

    r_change = scale(
        dt / 6,
        add(
            add(k1[0], scale(2, k2[0])),
            add(scale(2, k3[0]), k4[0]),
        ),
    )

    v_change = scale(
        dt / 6,
        add(
            add(k1[1], scale(2, k2[1])),
            add(scale(2, k3[1]), k4[1]),
        ),
    )

    return add(position, r_change), add(velocity, v_change)


def simulate_two_body_maneuver(
    initial_position_km: Vector3,
    initial_velocity_km_s: Vector3,
    delta_v_km_s: Vector3,
    duration_seconds: float = 3600.0,
    step_seconds: float = 10.0,
) -> Dict:
    """
    Simulate one satellite before/after an instantaneous velocity change.

    This is a simplified two-body demonstration, not a validated
    conjunction or collision-avoidance predictor.
    """

    if duration_seconds <= 0 or step_seconds <= 0:
        raise ValueError("Duration and step size must be positive.")

    if norm(initial_position_km) <= 6378.137:
        raise ValueError("Initial position must be outside Earth's reference radius.")

    if norm(initial_velocity_km_s) == 0:
        raise ValueError("Initial velocity must be non-zero.")

    position = initial_position_km
    velocity = add(initial_velocity_km_s, delta_v_km_s)

    elapsed = 0.0
    minimum_radius = norm(position)

    while elapsed < duration_seconds:
        dt = min(step_seconds, duration_seconds - elapsed)
        position, velocity = rk4_step(position, velocity, dt)
        elapsed += dt
        minimum_radius = min(minimum_radius, norm(position))

    return {
        "duration_seconds": round(elapsed, 3),
        "final_position_km": [round(x, 6) for x in position],
        "final_velocity_km_s": [round(x, 9) for x in velocity],
        "final_radius_km": round(norm(position), 6),
        "minimum_radius_km": round(minimum_radius, 6),
        "delta_v_m_s": round(norm(delta_v_km_s) * 1000, 6),
        "model": "two_body_earth_gravity_rk4",
        "warning": (
            "Single-object demonstration only. This does not calculate "
            "miss distance to another object, secondary conjunctions, "
            "uncertainty, or collision probability."
        ),
    }


def run_demo() -> Dict:
    # Illustrative circular-orbit-like initial state.
    # This is a synthetic test, not a real satellite's state.
    position = (7000.0, 0.0, 0.0)
    velocity = (0.0, 7.54605329, 0.0)

    # A small illustrative along-track velocity change: 1 m/s.
    delta_v = (0.0, 0.001, 0.0)

    return simulate_two_body_maneuver(
        initial_position_km=position,
        initial_velocity_km_s=velocity,
        delta_v_km_s=delta_v,
        duration_seconds=3600.0,
        step_seconds=10.0,
    )


if __name__ == "__main__":
    print("ORBIT-SHIELD AI - Two-Body Maneuver Demo")
    print(run_demo())
