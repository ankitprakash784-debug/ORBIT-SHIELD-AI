import pytest

from backend.two_object_simulator import (
    propagate_pair,
    run_demo,
)


def test_demo_has_three_maneuver_candidates():
    result = run_demo()

    options = [
        candidate["option"]
        for candidate in result["maneuver_candidates"]
    ]

    assert options == ["A", "B", "C"]


def test_demo_does_not_claim_safety():
    result = run_demo()

    assert result["recommended_option"] is None
    assert result["decision"] == "HUMAN_REVIEW_REQUIRED"

    for candidate in result["maneuver_candidates"]:
        assert candidate["safety_status"] == "NOT_ASSESSED"


def test_minimum_separation_is_non_negative():
    result = run_demo()

    assert result["baseline"]["minimum_separation_km"] >= 0

    for candidate in result["maneuver_candidates"]:
        assert candidate["minimum_separation_km"] >= 0


def test_identical_initial_states_have_zero_separation():
    position = (7000.0, 0.0, 0.0)
    velocity = (0.0, 7.5, 0.0)

    result = propagate_pair(
        position,
        velocity,
        position,
        velocity,
        duration_seconds=60.0,
        step_seconds=10.0,
    )

    assert result["minimum_separation_km"] == pytest.approx(0.0)


def test_invalid_duration_is_rejected():
    position_a = (7000.0, 0.0, 0.0)
    velocity_a = (0.0, 7.5, 0.0)
    position_b = (7000.0, 20.0, 0.0)
    velocity_b = (0.0, 7.5, 0.0)

    with pytest.raises(ValueError):
        propagate_pair(
            position_a,
            velocity_a,
            position_b,
            velocity_b,
            duration_seconds=0.0,
            step_seconds=10.0,
        )
