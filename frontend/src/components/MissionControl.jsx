
import { useState } from "react";
import "./MissionControl.css";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
  CircleDot,
  ClipboardList,
  Crosshair,
  Download,
  FileText,
  Gauge,
  LayoutDashboard,
  LogOut,
  MapPin,
  Orbit,
  Radar,
  Satellite,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Target,
  XCircle,
} from "lucide-react";

import OrbitalScene from "./OrbitalScene";
import { mockScenario } from "../data/mockScenario";

const navigation = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Satellite", icon: Satellite },
  { label: "Tracking", icon: Radar },
  { label: "Missions", icon: Crosshair },
  { label: "Alerts", icon: ShieldAlert },
  { label: "Reports", icon: FileText },
  { label: "Settings", icon: Settings },
];

function StatusPill({ children, tone = "blue" }) {
  return <span className={`mc-status mc-status-${tone}`}>{children}</span>;
}

function Metric({ label, value, unit, icon: Icon, tone = "blue" }) {
  return (
    <article className="mc-metric">
      <div className={`mc-metric-icon mc-tone-${tone}`}>
        <Icon size={17} />
      </div>
      <div className="mc-metric-copy">
        <span>{label}</span>
        <strong>
          {value}
          {unit && <small> {unit}</small>}
        </strong>
      </div>
    </article>
  );
}

function WorldMap() {
  return (
    <div className="mc-map-canvas">
      <svg
        viewBox="0 0 720 300"
        className="mc-world-svg"
        role="img"
        aria-label="Illustrative world map and satellite ground track"
      >
        <defs>
          <pattern
            id="mc-map-grid"
            width="36"
            height="30"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 36 0 L 0 0 0 30"
              fill="none"
              stroke="rgba(88,175,220,0.13)"
              strokeWidth="0.8"
            />
          </pattern>
          <linearGradient id="mc-continent" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#235c78" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#142e49" stopOpacity="0.6" />
          </linearGradient>
        </defs>

        <rect width="720" height="300" fill="url(#mc-map-grid)" />

        <g fill="url(#mc-continent)" stroke="#50b8e1" strokeOpacity="0.35">
          <path d="M65 60 L92 37 132 34 157 51 183 53 203 77 183 99 159 103 144 127 128 149 109 133 102 109 79 94Z" />
          <path d="M161 145 L188 151 205 178 199 208 183 239 169 269 152 239 147 204 135 179Z" />
          <path d="M276 69 L308 50 338 59 357 80 344 101 319 103 301 91Z" />
          <path d="M316 112 L349 106 377 126 382 165 362 209 344 241 325 217 312 181 294 149Z" />
          <path d="M365 65 L404 44 446 50 472 69 499 71 520 91 552 95 570 114 545 132 515 123 489 145 461 135 434 124 414 104 386 101Z" />
          <path d="M492 151 L516 140 539 155 549 184 532 207 508 194 496 174Z" />
          <path d="M573 210 L599 201 624 217 616 237 585 241 568 225Z" />
          <path d="M620 92 L645 83 665 101 658 119 637 121 623 109Z" />
        </g>

        <g fill="none" strokeLinecap="round">
          <path
            d="M40 182 C150 42, 260 40, 360 136 S550 242, 680 85"
            stroke="#4bdbf1"
            strokeWidth="2"
            strokeDasharray="7 7"
            opacity="0.85"
          />
          <path
            d="M60 75 C180 235, 325 256, 450 100 S610 65, 670 180"
            stroke="#f5bd58"
            strokeWidth="1.5"
            strokeDasharray="4 8"
            opacity="0.75"
          />
        </g>

        {[
          [220, 92],
          [360, 136],
          [508, 175],
          [450, 100],
        ].map(([x, y], index) => (
          <g key={index}>
            <circle
              cx={x}
              cy={y}
              r="8"
              fill="#46d9fa"
              fillOpacity="0.13"
            />
            <circle cx={x} cy={y} r="3" fill="#79e6ff" />
          </g>
        ))}

        <text x="18" y="22" fill="#80aecb" fontSize="10" letterSpacing="2">
          ILLUSTRATIVE GROUND TRACK
        </text>
        <text x="565" y="284" fill="#80aecb" fontSize="10">
          NOT LIVE DATA
        </text>
      </svg>
    </div>
  );
}

function TrackingRadar() {
  return (
    <div className="mc-radar-display">
      <div className="mc-radar-grid" />
      <div className="mc-radar-ring mc-radar-ring-one" />
      <div className="mc-radar-ring mc-radar-ring-two" />
      <div className="mc-radar-ring mc-radar-ring-three" />
      <div className="mc-radar-crosshair horizontal" />
      <div className="mc-radar-crosshair vertical" />
      <div className="mc-radar-sweep" />
      <span className="mc-radar-point point-one" />
      <span className="mc-radar-point point-two" />
      <span className="mc-radar-point point-three" />
      <div className="mc-radar-center">
        <Radar size={21} />
      </div>
      <span className="mc-radar-label radar-label-top">90°</span>
      <span className="mc-radar-label radar-label-left">180°</span>
      <span className="mc-radar-label radar-label-right">0°</span>
      <span className="mc-radar-label radar-label-bottom">270°</span>
    </div>
  );
}

export default function MissionControl({ onLogout }) {
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [coordinatesVisible, setCoordinatesVisible] = useState(true);
  const [telemetryVisible, setTelemetryVisible] = useState(true);
  const [labelsVisible, setLabelsVisible] = useState(true);
  const [alertAcknowledged, setAlertAcknowledged] = useState(false);
  const [selectedOption, setSelectedOption] = useState(
    mockScenario.recommended_option ?? "B",
  );
  const [units, setUnits] = useState("Metric");
  const [reportMessage, setReportMessage] = useState("");

  const maneuvers = Array.isArray(mockScenario.maneuvers)
    ? mockScenario.maneuvers
    : [];

  const selectedManeuver = maneuvers.find(
    (item) => item.option === selectedOption,
  );

  const riskLevel = String(mockScenario.risk_level ?? "UNKNOWN").toUpperCase();

  function downloadReport() {
    const report = {
      project: "ORBIT-SHIELD AI",
      report_type: "Illustrative mission report",
      data_classification: "Demo data — not for operational flight use",
      generated_at: new Date().toISOString(),
      scenario: mockScenario,
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: "application/json",
    });

    const href = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = href;
    link.download = "orbit-shield-mission-report.json";
    link.click();
    URL.revokeObjectURL(href);
    setReportMessage("Illustrative report downloaded successfully.");
  }

  function renderEarth() {
    return (
      <section className="mc-glass-panel mc-earth-panel">
        <div className="mc-panel-heading">
          <div>
            <span className="mc-eyebrow">PLANETARY VIEW</span>
            <h2>Orbital Operations</h2>
          </div>
          <StatusPill tone="cyan">
            <CircleDot size={10} /> SIMULATION
          </StatusPill>
        </div>

        <div className="mc-earth-viewport">
          <OrbitalScene />
          {labelsVisible && (
            <div className="mc-earth-legend">
              <span>
                <i className="mc-legend-dot cyan" /> Satellite
              </span>
              <span>
                <i className="mc-legend-dot amber" /> Debris
              </span>
              <span>
                <i className="mc-legend-dot blue" /> Orbit
              </span>
            </div>
          )}
        </div>

        {coordinatesVisible && (
          <div className="mc-coordinate-strip">
            <div>
              <MapPin size={15} />
              <span>REFERENCE COORDINATES</span>
            </div>
            <strong>28.6139° N</strong>
            <strong>77.2090° E</strong>
            <span className="mc-muted">Illustrative only</span>
          </div>
        )}
      </section>
    );
  }

  function renderRadarAndTelemetry() {
    return (
      <aside className="mc-right-stack">
        <section className="mc-glass-panel mc-radar-panel">
          <div className="mc-panel-heading">
            <div>
              <span className="mc-eyebrow">OBJECT DETECTION</span>
              <h2>Tracking Radar</h2>
            </div>
            <span className="mc-live-dot" />
          </div>
          <TrackingRadar />
          <div className="mc-radar-footer">
            <span>Scanning volume</span>
            <strong>360°</strong>
            <span className="mc-muted">Illustrative simulation</span>
          </div>
        </section>

        {telemetryVisible && (
          <section className="mc-glass-panel mc-telemetry-panel">
            <div className="mc-panel-heading">
              <div>
                <span className="mc-eyebrow">OBJECT TELEMETRY</span>
                <h2>Satellite Status</h2>
              </div>
              <Satellite size={19} />
            </div>

            <div className="mc-satellite-identity">
              <div className="mc-satellite-icon">
                <Satellite size={20} />
              </div>
              <div>
                <strong>OS-001</strong>
                <span>Demo satellite</span>
              </div>
              <StatusPill tone="green">NOMINAL*</StatusPill>
            </div>

            <div className="mc-telemetry-list">
              <div>
                <span>Altitude</span>
                <strong>{units === "Metric" ? "550 km" : "342 mi"}</strong>
              </div>
              <div>
                <span>Velocity</span>
                <strong>{units === "Metric" ? "7.6 km/s" : "4.72 mi/s"}</strong>
              </div>
              <div>
                <span>Orbit</span>
                <strong>Low Earth Orbit</strong>
              </div>
            </div>
            <p className="mc-small-note">
              *Illustrative values, not live telemetry.
            </p>
          </section>
        )}
      </aside>
    );
  }

  function renderDashboard() {
    return (
      <>
        <div className="mc-metrics-row">
          <Metric
            label="Time to closest approach"
            value={mockScenario.tca_hours ?? "—"}
            unit="hrs"
            icon={Activity}
          />
          <Metric
            label="Miss distance"
            value={mockScenario.miss_distance_km ?? "—"}
            unit="km"
            icon={Target}
            tone="violet"
          />
          <Metric
            label="Conjunction risk"
            value={riskLevel}
            icon={ShieldAlert}
            tone="amber"
          />
          <Metric
            label="Candidates evaluated"
            value={maneuvers.length}
            icon={Gauge}
            tone="green"
          />
        </div>

        <div className="mc-main-grid">
          {renderEarth()}
          {renderRadarAndTelemetry()}
        </div>

        <div className="mc-lower-grid">
          <section className="mc-glass-panel mc-map-panel">
            <div className="mc-panel-heading">
              <div>
                <span className="mc-eyebrow">GLOBAL COVERAGE</span>
                <h2>Satellite Ground Track</h2>
              </div>
              <StatusPill>WORLD VIEW</StatusPill>
            </div>
            <WorldMap />
          </section>

          <section className="mc-glass-panel mc-decision-panel">
            <div className="mc-panel-heading">
              <div>
                <span className="mc-eyebrow">AUTONOMOUS DECISION SUPPORT</span>
                <h2>Decision Summary</h2>
              </div>
              <ShieldCheck size={20} />
            </div>

            <div className="mc-decision-banner">
              <ShieldCheck size={22} />
              <div>
                <span>ILLUSTRATIVE RESULT</span>
                <strong>
                  {selectedManeuver
                    ? `Option ${selectedManeuver.option}`
                    : "No selected candidate"}
                </strong>
              </div>
            </div>

            {selectedManeuver ? (
              <>
                <div className="mc-decision-line">
                  <span>Delta-v</span>
                  <strong>{selectedManeuver.delta_v_cm_s ?? "—"} cm/s</strong>
                </div>
                <div className="mc-decision-line">
                  <span>Risk score</span>
                  <strong>{selectedManeuver.risk_score ?? "—"}/100</strong>
                </div>
                <div className="mc-decision-line">
                  <span>Secondary screening</span>
                  <StatusPill
                    tone={
                      String(selectedManeuver.secondary_risk).toUpperCase() ===
                      "PASS"
                        ? "green"
                        : "red"
                    }
                  >
                    {selectedManeuver.secondary_risk}
                  </StatusPill>
                </div>
                <p className="mc-muted mc-decision-reason">
                  {selectedManeuver.reason}
                </p>
              </>
            ) : (
              <p className="mc-muted">
                No candidate is selected for this illustrative scenario.
              </p>
            )}

            <button
              className="mc-secondary-action"
              onClick={() => setActiveTab("Missions")}
            >
              View mission candidates <ChevronRight size={15} />
            </button>
          </section>
        </div>
      </>
    );
  }

  function renderSatellite() {
    return (
      <>
        <div className="mc-main-grid">
          {renderEarth()}
          {renderRadarAndTelemetry()}
        </div>
        <section className="mc-glass-panel mc-object-panel">
          <div className="mc-panel-heading">
            <div>
              <span className="mc-eyebrow">OBJECT CATALOGUE</span>
              <h2>Tracked Objects</h2>
            </div>
            <StatusPill>DEMO CATALOGUE</StatusPill>
          </div>
          <div className="mc-object-row">
            <Satellite size={19} />
            <div>
              <strong>OS-001 · Primary satellite</strong>
              <span>Illustrative object · Low Earth Orbit</span>
            </div>
            <StatusPill tone="green">DEMO</StatusPill>
          </div>
          <div className="mc-object-row">
            <Orbit size={19} />
            <div>
              <strong>DEBRIS-002 · Secondary object</strong>
              <span>Illustrative object · Conjunction scenario</span>
            </div>
            <StatusPill tone="amber">MONITORED</StatusPill>
          </div>
        </section>
      </>
    );
  }

  function renderTracking() {
    return (
      <>
        <div className="mc-main-grid">
          {renderEarth()}
          {renderRadarAndTelemetry()}
        </div>
        <section className="mc-glass-panel mc-map-panel">
          <div className="mc-panel-heading">
            <div>
              <span className="mc-eyebrow">GROUND TRACK</span>
              <h2>Global Tracking Map</h2>
            </div>
            <StatusPill>ILLUSTRATIVE</StatusPill>
          </div>
          <WorldMap />
          <p className="mc-small-note">
            Ground track is schematic and does not represent live satellite
            coordinates.
          </p>
        </section>
      </>
    );
  }

  function renderMissions() {
    return (
      <section className="mc-glass-panel mc-full-panel">
        <div className="mc-panel-heading">
          <div>
            <span className="mc-eyebrow">MANEUVER CANDIDATES</span>
            <h2>Mission Planner</h2>
            <p className="mc-muted">
              Select a candidate to inspect the illustrative decision results.
            </p>
          </div>
          <StatusPill>{maneuvers.length} CANDIDATES</StatusPill>
        </div>

        <div className="mc-candidate-grid">
          {maneuvers.map((maneuver) => {
            const selected = selectedOption === maneuver.option;
            const isSafe =
              String(maneuver.status).toUpperCase() === "ACCEPTABLE" &&
              String(maneuver.secondary_risk).toUpperCase() === "PASS";

            return (
              <button
                type="button"
                key={maneuver.option}
                className={`mc-candidate-card ${selected ? "selected" : ""}`}
                onClick={() => setSelectedOption(maneuver.option)}
              >
                <div className="mc-candidate-top">
                  <span className="mc-option-letter">{maneuver.option}</span>
                  <StatusPill tone={isSafe ? "green" : "amber"}>
                    {maneuver.status}
                  </StatusPill>
                </div>
                <h3>Candidate {maneuver.option}</h3>
                <div className="mc-decision-line">
                  <span>Delta-v</span>
                  <strong>{maneuver.delta_v_cm_s ?? "—"} cm/s</strong>
                </div>
                <div className="mc-decision-line">
                  <span>Risk score</span>
                  <strong>{maneuver.risk_score ?? "—"}/100</strong>
                </div>
                <div className="mc-decision-line">
                  <span>Secondary risk</span>
                  <strong>{maneuver.secondary_risk ?? "—"}</strong>
                </div>
                <p className="mc-muted mc-decision-reason">{maneuver.reason}</p>
                <span className="mc-candidate-select">
                  {selected ? "Selected" : "Inspect candidate"}
                  <ChevronRight size={15} />
                </span>
              </button>
            );
          })}
        </div>
        <p className="mc-small-note">
          The displayed candidates come from mock data and are not operational
          maneuver recommendations.
        </p>
      </section>
    );
  }

  function renderAlerts() {
    return (
      <section className="mc-glass-panel mc-full-panel mc-alerts-view">
        <div className="mc-panel-heading">
          <div>
            <span className="mc-eyebrow">CONJUNCTION MONITOR</span>
            <h2>Safety Alerts</h2>
          </div>
          <StatusPill tone={alertAcknowledged ? "green" : "red"}>
            {alertAcknowledged ? "ACKNOWLEDGED" : "1 DEMO ALERT"}
          </StatusPill>
        </div>

        <div className="mc-alert-card">
          <div className="mc-alert-symbol">
            <ShieldAlert size={25} />
          </div>
          <div className="mc-alert-content">
            <span className="mc-eyebrow">ILLUSTRATIVE CONJUNCTION</span>
            <h3>{riskLevel} risk scenario</h3>
            <p>
              Miss distance: {mockScenario.miss_distance_km ?? "—"} km.
              Time to closest approach: {mockScenario.tca_hours ?? "—"} hours.
            </p>
            <p className="mc-muted">
              This is demo data, not a live collision prediction or confirmed
              operational alert.
            </p>
            <button
              className="mc-primary-action"
              onClick={() => setAlertAcknowledged((current) => !current)}
            >
              {alertAcknowledged ? "Mark as unacknowledged" : "Acknowledge alert"}
            </button>
          </div>
        </div>

        <div className="mc-alert-context">
          <ShieldCheck size={18} />
          <div>
            <strong>Safety rule</strong>
            <p>
              A candidate is marked acceptable in this dashboard only when its
              status is ACCEPTABLE and secondary screening is PASS.
            </p>
          </div>
        </div>
      </section>
    );
  }

  function renderReports() {
    return (
      <section className="mc-glass-panel mc-full-panel">
        <div className="mc-panel-heading">
          <div>
            <span className="mc-eyebrow">MISSION DOCUMENTATION</span>
            <h2>Reports</h2>
            <p className="mc-muted">
              Export the current illustrative scenario for review.
            </p>
          </div>
          <FileText size={22} />
        </div>

        <div className="mc-report-card">
          <div className="mc-report-icon">
            <ClipboardList size={26} />
          </div>
          <div className="mc-report-details">
            <span className="mc-eyebrow">SCENARIO REPORT</span>
            <h3>Conjunction and Maneuver Summary</h3>
            <p>
              Includes scenario metadata, TCA, miss distance, risk level and
              the illustrative maneuver candidates.
            </p>
            <StatusPill>JSON FORMAT</StatusPill>
          </div>
          <button className="mc-primary-action" onClick={downloadReport}>
            <Download size={16} /> Download report
          </button>
        </div>
        {reportMessage && (
          <p className="mc-success-message">
            <CheckCircle2 size={16} /> {reportMessage}
          </p>
        )}
        <p className="mc-small-note">
          Report contents are generated from mock data. They do not certify
          flight safety or represent live telemetry.
        </p>
      </section>
    );
  }

  function renderSettings() {
    const toggle = (label, description, value, setValue) => (
      <div className="mc-setting-row" key={label}>
        <div>
          <strong>{label}</strong>
          <p className="mc-muted">{description}</p>
        </div>
        <button
          type="button"
          className={`mc-toggle ${value ? "enabled" : ""}`}
          role="switch"
          aria-checked={value}
          onClick={() => setValue((current) => !current)}
        >
          <span />
        </button>
      </div>
    );

    return (
      <section className="mc-glass-panel mc-full-panel">
        <div className="mc-panel-heading">
          <div>
            <span className="mc-eyebrow">CONSOLE PREFERENCES</span>
            <h2>Settings</h2>
            <p className="mc-muted">
              Change what is displayed in the demo dashboard.
            </p>
          </div>
          <Settings size={22} />
        </div>

        <div className="mc-settings-list">
          {toggle(
            "Show coordinates",
            "Display the illustrative latitude and longitude.",
            coordinatesVisible,
            setCoordinatesVisible,
          )}
          {toggle(
            "Show telemetry",
            "Display demo satellite altitude, velocity and orbit.",
            telemetryVisible,
            setTelemetryVisible,
          )}
          {toggle(
            "Show orbital labels",
            "Display the satellite, debris and orbit legend.",
            labelsVisible,
            setLabelsVisible,
          )}
        </div>

        <div className="mc-setting-row mc-unit-row">
          <div>
            <strong>Measurement units</strong>
            <p className="mc-muted">Choose the displayed telemetry units.</p>
          </div>
          <div className="mc-unit-selector">
            <button
              className={units === "Metric" ? "selected" : ""}
              onClick={() => setUnits("Metric")}
            >
              Metric
            </button>
            <button
              className={units === "Imperial" ? "selected" : ""}
              onClick={() => setUnits("Imperial")}
            >
              Imperial
            </button>
          </div>
        </div>
      </section>
    );
  }

  const pageDescriptions = {
    Dashboard: "Orbital safety overview and conjunction status.",
    Satellite: "Satellite objects, orbital scene and demo telemetry.",
    Tracking: "Illustrative object tracking and ground-track visualisation.",
    Missions: "Compare candidate maneuvers and inspect screening results.",
    Alerts: "Review and acknowledge the current demo safety alert.",
    Reports: "Generate an export of the illustrative mission scenario.",
    Settings: "Customise the dashboard display preferences.",
  };

  function renderActivePage() {
    switch (activeTab) {
      case "Dashboard":
        return renderDashboard();
      case "Satellite":
        return renderSatellite();
      case "Tracking":
        return renderTracking();
      case "Missions":
        return renderMissions();
      case "Alerts":
        return renderAlerts();
      case "Reports":
        return renderReports();
      case "Settings":
        return renderSettings();
      default:
        return renderDashboard();
    }
  }

  return (
    <div className="mc-app-shell">
      <aside className="mc-sidebar">
        <div className="mc-brand">
          <div className="mc-brand-mark">
            <Orbit size={25} />
          </div>
          <div>
            <strong>ORBIT-SHIELD</strong>
            <span>MISSION INTELLIGENCE</span>
          </div>
        </div>

        <div className="mc-sidebar-label">MISSION MENU</div>

        <nav className="mc-nav" aria-label="Mission control navigation">
          {navigation.map(({ label, icon: Icon }) => (
            <button
              type="button"
              key={label}
              className={`mc-nav-item ${activeTab === label ? "active" : ""}`}
              onClick={() => setActiveTab(label)}
              aria-current={activeTab === label ? "page" : undefined}
            >
              <Icon size={18} />
              <span>{label}</span>
              {label === "Alerts" && (
                <span className="mc-nav-count">{alertAcknowledged ? "0" : "1"}</span>
              )}
              <ChevronRight size={14} className="mc-nav-arrow" />
            </button>
          ))}
        </nav>

        <div className="mc-sidebar-spacer" />

        <div className="mc-system-card">
          <span className="mc-system-pulse" />
          <div>
            <strong>Simulation online</strong>
            <span>Local demo environment</span>
          </div>
        </div>

        <div className="mc-sidebar-footer">
          <div className="mc-footer-mark">
            <Satellite size={19} />
          </div>
          <div>
            <strong>ORBIT-SHIELD AI</strong>
            <span>Frontend prototype · v0.2</span>
          </div>
        </div>
      </aside>

      <main className="mc-main">
        <header className="mc-topbar">
          <div className="mc-breadcrumb">
            <span>MISSION CONTROL</span>
            <ChevronRight size={14} />
            <strong>{activeTab.toUpperCase()}</strong>
          </div>

          <div className="mc-topbar-right">
            <StatusPill tone="cyan">
              <CircleDot size={10} /> ILLUSTRATIVE DATA
            </StatusPill>

            <div className="mc-profile-wrap">
              <button
                type="button"
                className="mc-avatar"
                aria-label="Open admin profile"
                aria-expanded={isProfileOpen}
                onClick={() => setIsProfileOpen((open) => !open)}
              >
                OS
              </button>

              {isProfileOpen && (
                <div className="mc-profile-menu">
                  <div>
                    <strong>Orbit Admin</strong>
                    <span>Administrator</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setIsProfileOpen(false);
                      onLogout?.();
                    }}
                  >
                    <LogOut size={15} /> Log out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="mc-content">
          <div className="mc-page-heading">
            <div>
              <span className="mc-eyebrow">AUTONOMOUS ORBITAL SAFETY</span>
              <h1>{activeTab === "Dashboard" ? "Mission Control" : activeTab}</h1>
              <p>{pageDescriptions[activeTab]}</p>
            </div>
            <div className="mc-heading-status">
              <span className="mc-system-pulse" />
              DEMO SYSTEM READY
            </div>
          </div>

          {renderActivePage()}

          <footer className="mc-bottom-status">
            <span>
              <span className="mc-live-dot" />
              Local simulation · Not live tracking
            </span>
            <span>ORBIT-SHIELD AI · Mission intelligence prototype</span>
          </footer>
        </div>
      </main>
    </div>
  );
}
