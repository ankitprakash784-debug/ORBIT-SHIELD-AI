from math import sqrt
from typing import Dict, Tuple


Vector3 = Tuple[float, float, float]


def calculate_closest_approach(
    relative_position_km: Vector3,
    relative_velocity_km_s: Vector3,
    horizon_seconds: float = 86400.0,
) -> Dict[str, float]:

    if horizon_seconds <= 0:
        raise ValueError("horizon_seconds must be greater than zero")

    if len(relative_position_km) != 3 or len(relative_velocity_km_s) != 3:
        raise ValueError("Position and velocity must each have 3 components")

    if not all(
        isinstance(value, (int, float))
        for value in (*relative_position_km, *relative_velocity_km_s)
    ):
        raise ValueError("All position and velocity components must be numeric")

    rx, ry, rz = relative_position_km
    vx, vy, vz = relative_velocity_km_s

    position_squared = rx**2 + ry**2 + rz**2
    velocity_squared = vx**2 + vy**2 + vz**2

    if velocity_squared == 0:
        tca_seconds = 0.0
    else:
        dot_product = rx * vx + ry * vy + rz * vz
        estimated_time = -dot_product / velocity_squared
        tca_seconds = max(0.0, min(estimated_time, horizon_seconds))

    closest_x = rx + vx * tca_seconds
    closest_y = ry + vy * tca_seconds
    closest_z = rz + vz * tca_seconds

    return {
        "tca_seconds": tca_seconds,
        "tca_hours": tca_seconds / 3600.0,
        "miss_distance_km": sqrt(
            closest_x**2 + closest_y**2 + closest_z**2
        ),
        "initial_distance_km": sqrt(position_squared),
        "relative_speed_km_s": sqrt(velocity_squared),
    }


if __name__ == "__main__":
    result = calculate_closest_approach(
        relative_position_km=(10.0, 0.0, 0.0),
        relative_velocity_km_s=(-0.01, 0.002, 0.0),
    )

    print("ORBIT-SHIELD AI - Synthetic Calculation Test")
    print("-" * 45)
    print(f"TCA: {result['tca_seconds']:.2f} seconds")
    print(f"TCA: {result['tca_hours']:.4f} hours")
    print(f"Miss distance: {result['miss_distance_km']:.4f} km")
    print(f"Relative speed: {result['relative_speed_km_s']:.6f} km/s")
    print("Data type: synthetic linear-motion approximation")
