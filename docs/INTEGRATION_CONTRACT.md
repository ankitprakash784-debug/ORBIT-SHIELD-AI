# ORBIT-SHIELD AI — Frontend/Backend Integration Contract

## 1. Backend Base URL

Local development: `http://127.0.0.1:8000`

API documentation: `http://127.0.0.1:8000/docs`

All endpoints currently use HTTP GET and return JSON.

## 2. Available Endpoints

| Endpoint | Purpose |
|---|---|
| `/` | Project status |
| `/health` | Backend health check |
| `/api/v1/scenario` | Basic synthetic linear-motion scenario |
| `/api/v1/conjunction` | Sampled SGP4 conjunction comparison |
| `/api/v1/maneuvers` | Illustrative A/B/C maneuver candidates |
| `/api/v1/maneuver-simulation` | Synthetic two-object maneuver comparison |
| `/api/v1/secondary-screening` | Instantaneous position screening |

## 3. Important Response Fields

### `/api/v1/conjunction`

- `scenario_id`
- `tca_hours`
- `tca_seconds`
- `miss_distance_km`
- `risk_level`
- `warning`

### `/api/v1/maneuvers`

- `conjunction`
- `maneuver_assessment.candidates`
- `maneuver_assessment.recommended_option`
- `maneuver_assessment.decision`

### `/api/v1/maneuver-simulation`

- `baseline`
- `maneuver_candidates`
- `change_vs_baseline_km`
- `recommended_option`
- `decision`
- `warning`

### `/api/v1/secondary-screening`

- `objects_screened`
- `pairs_checked`
- `close_approaches`
- `assessment_status`
- `warning`

## 4. Frontend Integration Rules

- Fetch data from the endpoints above; do not hardcode calculated results as live data.
- Show loading and error states.
- Display units explicitly: km, km/s, seconds, and m/s.
- Label synthetic/demo data clearly.
- Do not label any maneuver as safe based only on the current prototype outputs.
- `recommended_option` may be `null`.
- `risk_level: UNASSESSED` means collision risk has not been assessed.
- `safety_status: NOT_ASSESSED` means a candidate has not been proven safe.
- `HUMAN_REVIEW_REQUIRED` is not a safety clearance.

## 5. Local Development

Start the backend from the project root:

```bash
source .venv/bin/activate
python -m uvicorn backend.main:app --reload
```

Keep the backend running while testing the frontend.

## 6. Current Limitations

The project currently contains synthetic scenarios, a sampled SGP4 comparison using archival TLE data, a simplified two-body maneuver simulation, and instantaneous secondary-position screening.

These components are not a flight-qualified collision-avoidance system. They do not provide calibrated collision probability, full uncertainty analysis, or comprehensive future secondary-conjunction prediction.
