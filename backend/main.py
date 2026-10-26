from datetime import datetime, timezone
from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI

from backend.orbital_engine import calculate_closest_approach
from backend.conjunction_engine import find_sampled_closest_approach
from backend.maneuver_engine import evaluate_maneuvers
from backend.two_object_simulator import run_demo
from backend.secondary_screening import run_demo as run_secondary_screening_demo
app = FastAPI(
    
    title="ORBIT-SHIELD AI",
    description="Satellite Collision Avoidance Simulation API",
    version="0.3.0",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {
        "project": "ORBIT-SHIELD AI",
        "status": "online",
        "message": "Orbital calculation and conjunction engines are connected.",
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "timestamp_utc": datetime.now(timezone.utc).isoformat(),
    }


@app.get("/api/v1/scenario")
def get_demo_scenario():
    result = calculate_closest_approach(
        relative_position_km=(10.0, 0.0, 0.0),
        relative_velocity_km_s=(-0.01, 0.002, 0.0),
    )

    return {
        "scenario_id": "SYNTHETIC-001",
        "data_type": "synthetic_linear_motion",
        "tca_hours": round(result["tca_hours"], 4),
        "miss_distance_km": round(result["miss_distance_km"], 4),
        "relative_speed_km_s": round(result["relative_speed_km_s"], 6),
        "risk_level": "UNASSESSED",
        "maneuvers": [],
        "recommended_option": None,
        "note": (
            "Constant relative-velocity approximation only. "
            "Collision risk and maneuver selection are not implemented."
        ),
    }


@app.get("/api/v1/conjunction")
def get_demo_conjunction():
    result = find_sampled_closest_approach(
        horizon_hours=24.0,
        step_seconds=60.0,
    )

    return {
        "scenario_id": "SYNTHETIC-SGP4-001",
        "data_type": "synthetic_modified_archival_tle",
        "method": "SGP4 sampled closest-approach search",
        "horizon_hours": 24.0,
        "sampling_interval_seconds": 60,
        "tca_hours": round(result["tca_hours"], 4),
        "tca_seconds": round(result["tca_hours"] * 3600.0, 2),
        "miss_distance_km": round(result["miss_distance_km"], 6),
        "position_a_km": result["position_a_km"],
        "velocity_a_km_s": result["velocity_a_km_s"],
        "position_b_km": result["position_b_km"],
        "velocity_b_km_s": result["velocity_b_km_s"],
        "risk_level": "UNASSESSED",
        "maneuvers": [],
        "recommended_option": None,
        "warning": (
            "Synthetic test using modified archival TLE data, not real-time "
            "satellite tracking. TCA resolution is limited by the sampling "
            "interval. No calibrated collision probability or maneuver "
            "recommendation is implemented yet."
        ),
    }
@app.get("/api/v1/maneuvers")
def get_demo_maneuvers():
    conjunction = find_sampled_closest_approach(
        horizon_hours=24.0,
        step_seconds=60.0,
    )

    result = evaluate_maneuvers(
        initial_miss_distance_km=conjunction["miss_distance_km"],
        relative_speed_km_s=0.01,
        maneuver_delta_v_m_s=1.0,
        minimum_separation_km=5.0,
    )

    return {
        "scenario_id": "SYNTHETIC-SGP4-001",
        "conjunction": {
            "tca_hours": round(conjunction["tca_hours"], 4),
            "miss_distance_km": round(
                conjunction["miss_distance_km"], 6
            ),
        },
        "maneuver_assessment": result,
    }
@app.get("/api/v1/maneuver-simulation")
def get_maneuver_simulation():
    return run_demo()
@app.get("/api/v1/secondary-screening")
def get_secondary_screening():
    return run_secondary_screening_demo()