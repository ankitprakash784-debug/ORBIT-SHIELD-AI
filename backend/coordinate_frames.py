"""Coordinate-frame conversion helpers for ORBIT-SHIELD AI."""

from typing import Dict, Sequence

import numpy as np
from astropy import units as u
from astropy.coordinates import (
    CartesianDifferential,
    CartesianRepresentation,
    GCRS,
    TEME,
)
from astropy.time import Time


def teme_to_gcrs(
    position_km: Sequence[float],
    velocity_km_s: Sequence[float],
    jd: float,
    fr: float,
) -> Dict:
    """
    Transform a TEME position and velocity to GCRS at the given epoch.

    Inputs:
        position_km: TEME position [x, y, z], in kilometres.
        velocity_km_s: TEME velocity [vx, vy, vz], in km/s.
        jd, fr: SGP4 Julian date integer and fractional components.

    Note:
        This converts coordinates at one epoch. It does not propagate
        an orbit or validate a collision-avoidance maneuver.
    """
    position = np.asarray(position_km, dtype=float)
    velocity = np.asarray(velocity_km_s, dtype=float)

    if position.shape != (3,) or velocity.shape != (3,):
        raise ValueError("Position and velocity must each contain 3 values.")

    if not np.all(np.isfinite(position)) or not np.all(np.isfinite(velocity)):
        raise ValueError("Position and velocity values must be finite.")

    if not np.isfinite(jd) or not np.isfinite(fr):
        raise ValueError("Julian date values must be finite.")

    epoch = Time(float(jd), float(fr), format="jd", scale="utc")

    representation = CartesianRepresentation(position * u.km)
    differential = CartesianDifferential(velocity * u.km / u.s)

    teme = TEME(
        representation.with_differentials(differential),
        obstime=epoch,
    )
    gcrs = teme.transform_to(GCRS(obstime=epoch))

    return {
        "frame": "GCRS",
        "epoch_jd_utc": float(jd) + float(fr),
        "position_km": gcrs.cartesian.xyz.to_value(u.km).tolist(),
        "velocity_km_s": gcrs.velocity.d_xyz.to_value(u.km / u.s).tolist(),
        "warning": (
            "Coordinate transformation only. This result does not establish "
            "maneuver safety or validate orbital propagation."
        ),
    }
