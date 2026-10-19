from fastapi.testclient import TestClient

from backend.main import app

client = TestClient(app)


def test_health_endpoint():
    response = client.get("/health")

    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "timestamp_utc" in data


def test_basic_scenario_contract():
    response = client.get("/api/v1/scenario")

    assert response.status_code == 200
    data = response.json()

    assert data["scenario_id"] == "SYNTHETIC-001"
    assert "tca_hours" in data
    assert "miss_distance_km" in data
    assert "risk_level" in data
    assert data["risk_level"] == "UNASSESSED"


def test_conjunction_contract():
    response = client.get("/api/v1/conjunction")

    assert response.status_code == 200
    data = response.json()

    assert data["scenario_id"] == "SYNTHETIC-SGP4-001"
    assert "tca_hours" in data
    assert "miss_distance_km" in data
    assert "warning" in data


def test_maneuvers_contract():
    response = client.get("/api/v1/maneuvers")

    assert response.status_code == 200
    data = response.json()
    assessment = data["maneuver_assessment"]

    assert "candidates" in assessment
    assert [item["option"] for item in assessment["candidates"]] == [
        "A", "B", "C"
    ]
    assert assessment["recommended_option"] is None


def test_maneuver_simulation_contract():
    response = client.get("/api/v1/maneuver-simulation")

    assert response.status_code == 200
    data = response.json()

    assert "baseline" in data
    assert "maneuver_candidates" in data
    assert [item["option"] for item in data["maneuver_candidates"]] == [
        "A", "B", "C"
    ]
    assert data["recommended_option"] is None


def test_secondary_screening_contract():
    response = client.get("/api/v1/secondary-screening")

    assert response.status_code == 200
    data = response.json()

    assert data["objects_screened"] == 3
    assert data["pairs_checked"] == 3
    assert data["assessment_status"] == "SCREENING_ONLY"
    assert len(data["close_approaches"]) == 1


def test_root_endpoint():
    response = client.get("/")

    assert response.status_code == 200
    assert response.json()["project"] == "ORBIT-SHIELD AI"
