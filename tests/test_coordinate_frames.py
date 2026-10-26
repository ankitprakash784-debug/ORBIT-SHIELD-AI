import numpy as np
import pytest

from backend.coordinate_frames import teme_to_gcrs
from backend.conjunction_engine import SATELLITE_TLE
from sgp4.api import Satrec


def get_epoch_state():
    satellite = Satrec.twoline2rv(*SATELLITE_TLE)
    error, position, velocity = satellite.sgp4(
        satellite.jdsatepoch,
        satellite.jdsatepochF,
    )

    assert error == 0

    return (
        position,
        velocity,
        satellite.jdsatepoch,
        satellite.jdsatepochF,
    )


def test_teme_to_gcrs_returns_finite_state():
    position, velocity, jd, fr = get_epoch_state()

    result = teme_to_gcrs(position, velocity, jd, fr)

    assert result["frame"] == "GCRS"
    assert len(result["position_km"]) == 3
    assert len(result["velocity_km_s"]) == 3
    assert np.all(np.isfinite(result["position_km"]))
    assert np.all(np.isfinite(result["velocity_km_s"]))


def test_teme_to_gcrs_rejects_wrong_vector_length():
    with pytest.raises(ValueError):
        teme_to_gcrs([1, 2], [1, 2, 3], 2451723, 0.5)


def test_teme_to_gcrs_rejects_non_finite_values():
    with pytest.raises(ValueError):
        teme_to_gcrs(
            [float("nan"), 2, 3],
            [1, 2, 3],
            2451723,
            0.5,
        )


def test_teme_to_gcrs_preserves_epoch():
    position, velocity, jd, fr = get_epoch_state()

    result = teme_to_gcrs(position, velocity, jd, fr)

    assert result["epoch_jd_utc"] == pytest.approx(jd + fr)
