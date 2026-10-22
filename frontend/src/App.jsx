
import { useEffect, useMemo, useState } from "react";
import AdminLogin from "./components/AdminLogin";
import MissionControl from "./components/MissionControl";
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  CircleDot,
  Crosshair,
  Gauge,
  Orbit,
  Radar,
  RefreshCw,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Satellite,
  Target,
  XCircle,
  LogOut,
  Zap,
} from "lucide-react";
import { mockScenario } from "./data/mockScenario";
import OrbitalScene from "./components/OrbitalScene";
import "./App.css";

function MetricCard({ label, value, unit, detail, icon: Icon, tone = "blue" }) {
  return (
    <article className="metric-card">
      <div className="metric-top">
        <span className={`metric-icon ${tone}`}>
          <Icon size={18} />
        </span>
        <span className="metric-detail">{detail}</span>
      </div>
      <p className="metric-label">{label}</p>
      <div className="metric-value">
        {value}
        {unit && <span>{unit}</span>}
      </div>
    </article>
  );
}

function RiskBadge({ risk }) {
  const normalized = String(risk ?? "UNKNOWN").toUpperCase();

  return (
    <span className={`risk-badge ${normalized.toLowerCase()}`}>
      <span className="status-dot" />
      {normalized}
    </span>
  );
}

function ManeuverStatus({ status }) {
  const normalized = String(status ?? "PENDING").toUpperCase();

  if (normalized === "ACCEPTABLE" || normalized === "PASS") {
    return (
      <span className="decision-status acceptable">
        <CheckCircle2 size={14} />
        {normalized}
      </span>
    );
  }

  if (normalized === "REJECTED" || normalized === "FAIL") {
    return (
      <span className="decision-status rejected">
        <XCircle size={14} />
        {normalized}
      </span>
    );
  }

  return <span className="decision-status pending">{normalized}</span>;
}

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [dashboardMode] = useState("mission-control");
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [scenario, setScenario] = useState(mockScenario);
  const [selectedOption, setSelectedOption] = useState(null);
  const [showDetails, setShowDetails] = useState(true);
  const [isResetting, setIsResetting] = useState(false);
  const [activeSection, setActiveSection] = useState(
  window.location.hash.replace("#", "") || "overview"
);


useEffect(() => {
  const sections = ["overview", "conjunction", "maneuvers", "decision"];

  const updateActiveSection = () => {
    const currentHash = window.location.hash.replace("#", "");

    if (sections.includes(currentHash)) {
      setActiveSection(currentHash);
    } else if (!currentHash) {
      setActiveSection("overview");
    }
  };

  window.addEventListener("hashchange", updateActiveSection);
  updateActiveSection();

  return () => {
    window.removeEventListener("hashchange", updateActiveSection);
  };
}, []);



  const maneuvers = Array.isArray(scenario.maneuvers)
    ? scenario.maneuvers
    : [];

  const acceptableManeuvers = useMemo(
    () =>
      maneuvers.filter(
        (maneuver) =>
          String(maneuver.status).toUpperCase() === "ACCEPTABLE" &&
          String(maneuver.secondary_risk).toUpperCase() === "PASS",
      ),
    [maneuvers],
  );

  const recommendedManeuver = acceptableManeuvers.find(
    (maneuver) => maneuver.option === scenario.recommended_option,
  );

  const activeManeuver =
    maneuvers.find((maneuver) => maneuver.option === selectedOption) ??
    recommendedManeuver ??
    maneuvers[0] ??
    null;

 
function loadDemoScenario() {
  if (isResetting) return;

  setIsResetting(true);
  setScenario({ ...mockScenario });
  setSelectedOption(null);
  setShowDetails(true);

  window.setTimeout(() => {
    setIsResetting(false);
  }, 700);
}


if (!isLoggedIn) {
  return <AdminLogin onLogin={() => setIsLoggedIn(true)} />;
}

if (dashboardMode === "mission-control") {
  return (
    <MissionControl
      onLogout={() => setIsLoggedIn(false)}
    />
  );
}

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <Orbit size={24} />
          </div>
          <div>
            <strong>ORBIT-SHIELD</strong>
            <span>MISSION INTELLIGENCE</span>
          </div>
        </div>

        <div className="sidebar-section-label">OPERATIONS</div>

        
<nav className="sidebar-nav" aria-label="Main navigation">
  <a
    className={`nav-item ${activeSection === "overview" ? "active" : ""}`}
    href="#overview"
  >
    <Activity size={18} />
    <span>Mission overview</span>
    <span className="nav-indicator" />
  </a>

  <a
    className={`nav-item ${activeSection === "conjunction" ? "active" : ""}`}
    href="#conjunction"
    onClick={() => setShowDetails(true)}
  >
    <Radar size={18} />
    <span>Conjunction analysis</span>
    <span className="nav-indicator" />
  </a>

  <a
    className={`nav-item ${activeSection === "maneuvers" ? "active" : ""}`}
    href="#maneuvers"
  >
    <Crosshair size={18} />
    <span>Maneuver planner</span>
    <span className="nav-indicator" />
  </a>

  <a
    className={`nav-item ${activeSection === "decision" ? "active" : ""}`}
    href="#decision"
  >
    <ShieldCheck size={18} />
    <span>Decision report</span>
    <span className="nav-indicator" />
  </a>
</nav>


        <div className="sidebar-section-label system-label">SYSTEM</div>

        <div className="system-status">
          <span className="system-pulse" />
          <div>
            <strong>Simulation interface</strong>
            <span>Local demo mode</span>
          </div>
        </div>

        <div className="sidebar-footer">
          <div className="footer-symbol">
            <Satellite size={18} />
          </div>
          <div>
            <strong>ORBIT-SHIELD AI</strong>
            <span>Frontend prototype · v0.1</span>
          </div>
        </div>
      </aside>

      <main className="main-content" id="overview">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Mission control</span>
            <span className="breadcrumb-divider">/</span>
            <strong>Overview</strong>
          </div>

          
<div className="topbar-right">
  <span className="environment-badge">
    <CircleDot size={12} />
    ILLUSTRATIVE DATA
  </span>

  <div className="profile-menu-wrap">
    <button
      type="button"
      className="avatar"
      onClick={() => setIsProfileOpen((open) => !open)}
      aria-label="Open admin profile"
      aria-expanded={isProfileOpen}
    >
     <div className="profile-menu-wrap"></div>
      OS
    </button>

    {isProfileOpen && (
      <div className="profile-dropdown">
        <div className="profile-info">
          <span className="profile-avatar">OS</span>
          <div>
            <strong>Orbit Admin</strong>
            <span>Administrator</span>
          </div>
        </div>

        <button
          type="button"
          className="profile-logout"
          onClick={() => {
            setIsProfileOpen(false);
            setIsLoggedIn(false);
          }}
        >
          <LogOut size={16} />
          <span>Log out</span>
        </button>
      </div>
    )}
  </div>
</div>

        </header>

        <section className="page-heading">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-line" />
              AUTONOMOUS ORBITAL SAFETY
            </div>
            <h1>Mission overview</h1>
            <p>
              Detect conjunctions. Evaluate maneuvers. Explain every decision.
            </p>
          </div>

          
<button
  className={`secondary-button ${isResetting ? "is-resetting" : ""}`}
  onClick={loadDemoScenario}
  disabled={isResetting}
  aria-label="Reset demo scenario"
>
  <RefreshCw
    size={15}
    className={isResetting ? "reset-icon-spinning" : ""}
  />
  {isResetting ? "Resetting..." : "Reset demo"}
</button>

        </section>

        <section className="scenario-toolbar" aria-label="Scenario controls">
          <div className="scenario-identity">
            <div className="scenario-icon">
              <Satellite size={20} />
            </div>
            <div>
              <span className="field-label">ACTIVE SCENARIO</span>
              <strong>{scenario.scenario_id}</strong>
            </div>
          </div>

          <div className="scenario-meta">
            <span className="meta-label">Data source</span>
            <span className="mock-tag">MOCK SCENARIO</span>
          </div>

          <button
            className="toolbar-button"
            onClick={() => setShowDetails((current) => !current)}
            aria-expanded={showDetails}
          >
            Scenario details
            <ChevronDown
              size={15}
              className={showDetails ? "chevron-open" : ""}
            />
          </button>
        </section>

        {showDetails && (
          <section className="scenario-details" id="conjunction">
            <div>
              <span className="field-label">SCENARIO ID</span>
              <strong>{scenario.scenario_id}</strong>
            </div>
            <div>
              <span className="field-label">DATA CLASSIFICATION</span>
              <strong>Illustrative · Not flight data</strong>
            </div>
            <div>
              <span className="field-label">DECISION SOURCE</span>
              <strong>Local mock response</strong>
            </div>
          </section>
        )}

        <section className="metrics-grid" aria-label="Conjunction metrics">
          <MetricCard
            label="Time to closest approach"
            value={scenario.tca_hours ?? "—"}
            unit="hrs"
            detail="Estimated TCA"
            icon={Activity}
            tone="blue"
          />
          <MetricCard
            label="Predicted miss distance"
            value={scenario.miss_distance_km ?? "—"}
            unit="km"
            detail="Scenario estimate"
            icon={Target}
            tone="violet"
          />
          <article className="metric-card risk-metric-card">
            <div className="metric-top">
              <span className="metric-icon amber">
                <AlertTriangle size={18} />
              </span>
              <span className="metric-detail">Initial assessment</span>
            </div>
            <p className="metric-label">Conjunction risk level</p>
            <div className="risk-metric-value">
              <RiskBadge risk={scenario.risk_level} />
            </div>
          </article>
          <MetricCard
            label="Candidates evaluated"
            value={maneuvers.length}
            unit=""
            detail="Maneuver options"
            icon={Gauge}
            tone="green"
          />
        </section>

        <section className="analysis-grid">
          <article className="panel visualization-panel">
            <div className="panel-heading">
              <div>
                <div className="panel-kicker">SPATIAL OVERVIEW</div>
                <h2>Orbital encounter</h2>
              </div>
              <span className="illustration-chip">ILLUSTRATIVE</span>
            </div>

            
<div className="orbit-visual three-visual">
  <OrbitalScene />
</div>


            <div className="visualization-legend">
              <span>
                <i className="legend-line blue-line" /> Satellite trajectory
              </span>
              <span>
                <i className="legend-line amber-line" /> Debris trajectory
              </span>
            </div>
            <p className="visualization-note">
              Schematic visualization only. Paths are not propagated orbital
              trajectories and are not to scale.
            </p>
          </article>


      <article className="panel collision-alert-panel">
        <div className="panel-heading">
          <div>
            <div className="panel-kicker">CONJUNCTION MONITOR</div>
            <h2>Collision Alert</h2>
          </div>
          <span
 className={`risk-badge ${String(
  scenario.risk_level ?? "unknown"
).toLowerCase()}`}
>
  <ShieldAlert size={16} />
  {String(scenario.risk_level ?? "UNKNOWN").toUpperCase()}
</span>
        </div>
<div className="risk-severity">
  <div className="risk-severity-header">
    <span className="field-label">Risk severity</span>
    <strong>
      {String(scenario.risk_level ?? "UNKNOWN").toUpperCase()}
    </strong>
  </div>

  <div
    className={`risk-severity-track ${String(
      scenario.risk_level ?? "unknown"
    ).toLowerCase()}`}
    role="img"
    aria-label={`Illustrative risk severity: ${String(
      scenario.risk_level ?? "UNKNOWN"
    ).toUpperCase()}`}
  >
    <span className="risk-severity-segment low" />
    <span className="risk-severity-segment medium" />
    <span className="risk-severity-segment high" />
  </div>

  <div className="risk-severity-labels">
    <span>LOW</span>
    <span>MEDIUM</span>
    <span>HIGH</span>
  </div>
</div>
        <div className="collision-alert-metrics">
          <div className="collision-alert-metric">
            <span className="field-label">Time to closest approach</span>
            <strong>{scenario.tca_hours ?? "—"} <small>hrs</small></strong>
          </div>
          <div className="collision-alert-metric">
            <span className="field-label">Predicted miss distance</span>
            <strong>{scenario.miss_distance_km ?? "—"} <small>km</small></strong>
          </div>
        </div>

        <div className="collision-alert-footer">
          <span className="illustrative-dot" />
          Illustrative scenario · Not live tracking
        </div>
        
            {recommendedManeuver && (
              <div className="collision-recommendation">
                <div className="collision-recommendation-icon">
                  <ShieldCheck size={20} />
                </div>

                <div className="collision-recommendation-content">
                  <span className="collision-recommendation-label">
                    RECOMMENDED MANEUVER
                  </span>

                  <strong>
                    Option {recommendedManeuver.option}
                  </strong>

                  <span className="collision-recommendation-detail">
                    Δv {recommendedManeuver.delta_v_cm_s} cm/s
                    <span className="recommendation-separator">·</span>
                    Risk score {recommendedManeuver.risk_score}/100
                  </span>
                </div>

                <span className="recommendation-pass">
                  <ShieldCheck size={14} />
                  SCREENED
                </span>
              </div>
            )}

        <div className="collision-risk-context">
          <div className="collision-risk-context-heading">
            <AlertTriangle size={16} />
            <strong>
  {String(scenario.risk_level ?? "UNKNOWN").toUpperCase() === "HIGH"
    ? "Why is this high risk?"
    : String(scenario.risk_level ?? "UNKNOWN").toUpperCase() === "MEDIUM"
      ? "Why is this medium risk?"
      : String(scenario.risk_level ?? "UNKNOWN").toUpperCase() === "LOW"
        ? "Why is this low risk?"
        : "Risk assessment context"}
</strong>
          </div>

          <p>
            The illustrative scenario reports a miss distance of{" "}
            <strong>{scenario.miss_distance_km ?? "—"} km</strong> and a time
            to closest approach of{" "}
            <strong>{scenario.tca_hours ?? "—"} hours</strong>.
            These values are the scenario context for this alert, not a live
            collision prediction.
          </p>
        </div>

      </article>


          <article className="panel decision-panel" id="decision">
            <div className="panel-heading">
              <div>
                <div className="panel-kicker">AUTONOMOUS DECISION SUPPORT</div>
                <h2>Decision summary</h2>
              </div>
              {recommendedManeuver ? (
                <ShieldCheck className="heading-status-icon" size={21} />
              ) : (
                <ShieldAlert className="heading-warning-icon" size={21} />
              )}
            </div>

            {recommendedManeuver ? (
              <>
                <div className="decision-banner">
                  <div className="decision-banner-icon">
                    <ShieldCheck size={23} />
                  </div>
                  <div>
                    <span>DEMO MODE · NOT BACKEND-VERIFIED</span>
                    <h3>Option {recommendedManeuver.option}</h3>
                    <p>
                      Marked acceptable by the illustrative screening result.
                    </p>
                  </div>
                  <CheckCircle2 size={19} className="decision-check" />
                </div>

                <div className="decision-stats">
                  <div>
                    <span>Δv magnitude</span>
                    <strong>
                      {recommendedManeuver.delta_v_cm_s}{" "}
                      <small>cm/s</small>
                    </strong>
                  </div>
                  <div>
                    <span>Documented risk score</span>
                    <strong>
                      {recommendedManeuver.risk_score}
                      <small>/100</small>
                    </strong>
                  </div>
                </div>

                <div className="screening-row">
                  <span>
                    <ShieldCheck size={15} />
                    Secondary-risk screening
                  </span>
                  <ManeuverStatus status={recommendedManeuver.secondary_risk} />
                </div>

                <div className="decision-explanation">
                  <strong>Why this candidate?</strong>
                  <p>{recommendedManeuver.reason}</p>
                </div>
              </>
            ) : (
              <div className="no-safe-state">
                <ShieldAlert size={29} />
                <h3>No acceptable maneuver found</h3>
                <p>
                  No candidate satisfies both the accepted status and secondary
                  screening checks. Do not infer a safe maneuver from this demo.
                </p>
              </div>
            )}
          </article>
        </section>

        <section className="panel maneuver-panel" id="maneuvers">
          <div className="panel-heading maneuver-heading">
            <div>
              <div className="panel-kicker">CANDIDATE EVALUATION</div>
              <h2>Maneuver comparison</h2>
              <p>Compare maneuver cost, documented score and screening result.</p>
            </div>
            <span className="candidate-count">
              {maneuvers.length} candidates
            </span>
          </div>

          <div className="table-wrapper">
            <table className="maneuver-table">
              <thead>
                <tr>
                  <th>Option</th>
                  <th>Δv (cm/s)</th>
                  <th>Risk score*</th>
                  <th>Secondary risk</th>
                  <th>Decision status</th>
                  <th>Inspect</th>
                </tr>
              </thead>
              <tbody>
                {maneuvers.map((maneuver) => {
                  const isRecommended =
                    recommendedManeuver?.option === maneuver.option;
                  const isSelected =
                    activeManeuver?.option === maneuver.option;

                  return (
                    <tr
                      key={maneuver.option}
                      className={[
                        isRecommended ? "recommended-row" : "",
                        isSelected ? "selected-row" : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                    >
                      <td>
                        <div className="option-cell">
                          <span className="option-letter">
                            {maneuver.option}
                          </span>
                          <span>Candidate {maneuver.option}</span>
                          {isRecommended && (
                            <span className="recommended-mini">RECOMMENDED*</span>
                          )}
                        </div>
                      </td>
                      <td className="numeric-cell">
                        {maneuver.delta_v_cm_s ?? "—"}
                      </td>
                      <td className="numeric-cell">
                        {maneuver.risk_score ?? "—"}
                      </td>
                      <td>
                        <ManeuverStatus status={maneuver.secondary_risk} />
                      </td>
                      <td>
                        <ManeuverStatus status={maneuver.status} />
                      </td>
                      <td>
                        <button
                          className="inspect-button"
                          onClick={() =>
                            setSelectedOption((current) =>
                              current === maneuver.option
                                ? null
                                : maneuver.option,
                            )
                          }
                          aria-label={`Inspect maneuver ${maneuver.option}`}
                        >
                          {isSelected ? "Selected" : "Inspect"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

         
          {activeManeuver && (
            <div className="candidate-detail">
              <div className="candidate-detail-icon">
                <Crosshair size={18} />
              </div>

              <div className="candidate-detail-copy">
                <span className="field-label">
                  MANEUVER INSPECTOR · OPTION {activeManeuver.option}
                </span>

                <p>
                  {activeManeuver.reason ?? "No explanation supplied."}
                </p>

                <div className="inspector-metrics">
                  <div>
                    <span>Δv magnitude</span>
                    <strong>
                      {activeManeuver.delta_v_cm_s ?? "—"} <small>cm/s</small>
                    </strong>
                  </div>

                  <div>
                    <span>Risk score*</span>
                    <strong>
                      {activeManeuver.risk_score ?? "—"} <small>/100</small>
                    </strong>
                  </div>

                  <div>
                    <span>Secondary risk</span>
                    <ManeuverStatus status={activeManeuver.secondary_risk} />
                  </div>
                </div>
              </div>

              <ManeuverStatus status={activeManeuver.status} />
            </div>
          )}


          <div className="table-footnote">
            * Risk scores are illustrative, uncalibrated values—not collision
            probabilities. Recommendation status is accepted only when the
            candidate status is ACCEPTABLE and secondary screening is PASS.
          </div>
        </section>

        <section className="bottom-status">
          <div>
            <span className="status-dot" />
            Local frontend simulation
          </div>
          <span>
            <Zap size={13} />
            Backend integration pending approved API contract
          </span>
        </section>
      </main>
    </div>
  );
}

export default App;
