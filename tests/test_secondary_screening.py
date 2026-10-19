import pytest

from backend.secondary_screening import screen_object_positions, run_demo


def test_demo_detects_expected_close_approach():
    result = run_demo()

    assert result["objects_screened"] == 3
    assert result["pairs_checked"] == 3
    assert len(result["close_approaches"]) == 1

    pair = result["close_approaches"][0]
    assert pair["object_a"] == "SAT-A"
    assert pair["object_b"] == "DEBRIS-B"
    assert pair["separation_km"] == pytest.approx(5.0)


def test_pairs_are_sorted_by_separation():
    objects = [
        {"object_id": "A", "position_km": (0, 0, 0)},
        {"object_id": "B", "position_km": (3, 0, 0)},
        {"object_id": "C", "position_km": (4, 0, 0)},
    ]

    result = screen_object_positions(objects, screening_threshold_km=10)

    distances = [
        item["separation_km"]
        for item in result["close_approaches"]
    ]

    assert distances == sorted(distances)


def test_duplicate_object_ids_are_rejected():
    objects = [
        {"object_id": "A", "position_km": (0, 0, 0)},
        {"object_id": "A", "position_km": (1, 0, 0)},
    ]

    with pytest.raises(ValueError, match="unique"):
        screen_object_positions(objects)


def test_invalid_threshold_is_rejected():
    with pytest.raises(ValueError, match="positive"):
        screen_object_positions([], screening_threshold_km=0)


def test_invalid_position_length_is_rejected():
    objects = [
        {"object_id": "A", "position_km": (0, 0)},
        {"object_id": "B", "position_km": (1, 0, 0)},
    ]

    with pytest.raises(ValueError, match="exactly 3"):
        screen_object_positions(objects)
