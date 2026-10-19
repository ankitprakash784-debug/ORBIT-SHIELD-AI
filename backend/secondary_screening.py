from itertools import combinations
from math import sqrt
from typing import Dict, List, Tuple

Vector3 = Tuple[float, float, float]


def distance_km(position_a: Vector3, position_b: Vector3) -> float:
    return sqrt(
        (position_a[0] - position_b[0]) ** 2
        + (position_a[1] - position_b[1]) ** 2
        + (position_a[2] - position_b[2]) ** 2
    )


def screen_object_positions(
    objects: List[Dict],
    screening_threshold_km: float = 10.0,
) -> Dict:
    """
    Screen one snapshot of synthetic object positions.

    This checks instantaneous separation only. It does not propagate
    trajectories or predict future conjunctions.
    """

    if screening_threshold_km <= 0:
        raise ValueError("Screening threshold must be positive.")

    ids = [obj.get("object_id") for obj in objects]

    if any(not object_id for object_id in ids):
        raise ValueError("Every object must have a non-empty object_id.")

    if len(set(ids)) != len(ids):
        raise ValueError("object_id values must be unique.")

    close_approaches = []

    for obj_a, obj_b in combinations(objects, 2):
        try:
            position_a = tuple(float(x) for x in obj_a["position_km"])
            position_b = tuple(float(x) for x in obj_b["position_km"])
        except (KeyError, TypeError, ValueError):
            raise ValueError(
                "Each object must have a numeric position_km vector."
            ) from None

        if len(position_a) != 3 or len(position_b) != 3:
            raise ValueError("Each position_km must contain exactly 3 values.")

        if not all(
            abs(value) < float("inf")
            for value in (*position_a, *position_b)
        ):
            raise ValueError("Position values must be finite.")

        separation = distance_km(position_a, position_b)

        if separation <= screening_threshold_km:
            close_approaches.append({
                "object_a": obj_a["object_id"],
                "object_b": obj_b["object_id"],
                "separation_km": round(separation, 6),
                "status": "REVIEW_REQUIRED",
            })

    close_approaches.sort(key=lambda item: item["separation_km"])

    return {
        "model": "instantaneous_position_screen_v1",
        "objects_screened": len(objects),
        "pairs_checked": len(objects) * (len(objects) - 1) // 2,
        "screening_threshold_km": screening_threshold_km,
        "close_approaches": close_approaches,
        "assessment_status": "SCREENING_ONLY",
        "warning": (
            "Synthetic snapshot screening only. No trajectory propagation, "
            "future conjunction prediction, uncertainty analysis, or "
            "collision probability is calculated."
        ),
    }


def run_demo() -> Dict:
    # Invented positions in one common coordinate frame.
    objects = [
        {"object_id": "SAT-A", "position_km": (7000.0, 0.0, 0.0)},
        {"object_id": "DEBRIS-B", "position_km": (7004.0, 3.0, 0.0)},
        {"object_id": "DEBRIS-C", "position_km": (7040.0, 0.0, 0.0)},
    ]

    return screen_object_positions(
        objects,
        screening_threshold_km=10.0,
    )


if __name__ == "__main__":
    import json
    print(json.dumps(run_demo(), indent=2))
