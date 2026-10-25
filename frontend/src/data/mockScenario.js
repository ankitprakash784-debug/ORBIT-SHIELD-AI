
export const mockScenario = {
  scenario_id: "DEMO-CONJUNCTION-001",
  data_type: "illustrative",
  tca_hours: 18.5,
  miss_distance_km: 2.4,
  risk_level: "HIGH",
    // Illustrative display positions for the radar demo.
  // These are UI percentages, not real orbital coordinates.
  tracking_targets: [
    {
      id: "OS-001",
      label: "Primary satellite",
      x: 62,
      y: 28,
      longitude: -102,
      latitude: 36,
      type: "satellite",
    },
    {
      id: "DEBRIS-002",
      label: "Tracked debris",
      x: 35,
      y: 63,
      longitude: 24,
      latitude: -7,
      type: "debris",
    },
    {
      id: "OBJ-003",
      label: "Secondary object",
      x: 76,
      y: 42,
      longitude: 118,
      latitude: 24,
      type: "satellite",
    },
  ],

  maneuvers: [
    {
      option: "A",
      delta_v_cm_s: 12,
      risk_score: 72,
      secondary_risk: "PASS",
      status: "REJECTED",
      reason: "Fails the primary risk-reduction threshold."
    },
    {
      option: "B",
      delta_v_cm_s: 18,
      risk_score: 24,
      secondary_risk: "PASS",
      status: "ACCEPTABLE",
      reason: "Passes the illustrative primary and secondary screening checks."
    },
    {
      option: "C",
      delta_v_cm_s: 9,
      risk_score: 85,
      secondary_risk: "FAIL",
      status: "REJECTED",
      reason: "Fails secondary-conjunction screening."
    }
  ],

  recommended_option: "B"
};
