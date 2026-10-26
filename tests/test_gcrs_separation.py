import numpy as np
import pytest

from astropy import units as u
from astropy.coordinates import (
    CartesianDifferential,
    CartesianRepresentation,
    GCRS,
    TEME,
)
from astropy.time import Time
from sgp4.api import Satrec

from backend.conjunction_engine import SATELLITE_TLE, DEBRIS_TLE


def test_gcrs_separation_matches_expected_synthetic_result():
    tca_seconds = 83400.0

    satellite = Satrec.twoline2rv(*SATELLITE_TLE)
    debris = Satrec.twoline2rv(*DEBRIS_TLE)

    epoch = Time(
        satellite.jdsatepoch,
        satellite.jdsatepochF,
        format="jd",
        scale="utc",
    )
    tca = epoch + tca_seconds * u.s

    states = []

    for obj in (satellite, debris):
        error, position, velocity = obj.sgp4(
            tca.jd1,
            tca.jd2,
        )
        assert error == 0

        representation = CartesianRepresentation(
            np.asarray(position) * u.km
        )
        differential = CartesianDifferential(
            np.asarray(velocity) * u.km / u.s
        )

        teme = TEME(
            representation.with_differentials(differential),
            obstime=tca,
        )
        states.append(teme.transform_to(GCRS(obstime=tca)))

    delta_km = (
        states[0].cartesian.xyz - states[1].cartesian.xyz
    ).to_value(u.km)

    separation_km = float(np.linalg.norm(delta_km))

    assert separation_km == pytest.approx(
        21.67218,
        abs=0.01,
    )
