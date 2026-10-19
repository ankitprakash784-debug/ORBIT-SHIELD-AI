"""ORBIT-SHIELD AI: SGP4 propagation smoke test.

The archival TLE below is used only to verify the SGP4 workflow.
It is NOT current satellite tracking data.
Position units: km
Velocity units: km/s
"""

from sgp4.api import Satrec


SAMPLE_TLE_LINE_1 = (
    "1 00005U 58002B   00179.78495062  .00000023  "
    "00000-0  28098-4 0  4753"
)

SAMPLE_TLE_LINE_2 = (
    "2 00005  34.2682 348.7242 1859667 "
    "331.7664  19.3264 10.82419157413667"
)


def propagate_tle_at_epoch():
    """Calculate a satellite state at the TLE's own epoch."""

    satellite = Satrec.twoline2rv(
        SAMPLE_TLE_LINE_1,
        SAMPLE_TLE_LINE_2,
    )

    # Evaluate at the TLE epoch to avoid pretending old data is current.
    error_code, position, velocity = satellite.sgp4(
        satellite.jdsatepoch,
        satellite.jdsatepochF,
    )

    if error_code != 0:
        raise RuntimeError(
            f"SGP4 propagation failed with error code {error_code}"
        )

    return {
        "satellite_number": "00005",
        "data_type": "archival_tle_library_test",
        "position_km": [float(value) for value in position],
        "velocity_km_s": [float(value) for value in velocity],
        "units": {
            "position": "km",
            "velocity": "km/s",
        },
        "warning": (
            "Archival sample TLE. Not suitable for current orbit prediction."
        ),
    }


if __name__ == "__main__":
    result = propagate_tle_at_epoch()

    print("ORBIT-SHIELD AI - SGP4 Propagation Test")
    print("-" * 45)
    print("Satellite:", result["satellite_number"])
    print("Data type:", result["data_type"])
    print("Position (km):")
    for value in result["position_km"]:
        print(f"  {value:.6f}")

    print("Velocity (km/s):")
    for value in result["velocity_km_s"]:
        print(f"  {value:.8f}")

    print("Warning:", result["warning"])
