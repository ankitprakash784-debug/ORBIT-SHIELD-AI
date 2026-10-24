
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
import {
  ComposableMap,
  Geographies,
  Geography,
  Graticule,
  Line,
  Marker,
  Sphere,
} from "react-simple-maps";

import worldAtlas from "world-atlas/countries-110m.json";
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

function RiskMeter({ score, compact = false }) {
  const numericScore = Number(score);
  const hasScore =
    score !== null &&
    score !== undefined &&
    score !== "" &&
    Number.isFinite(numericScore);

  const safeScore = hasScore
    ? Math.min(100, Math.max(0, numericScore))
    : 0;

  const tone = !hasScore
    ? "unknown"
    : safeScore >= 70
      ? "high"
      : safeScore >= 35
        ? "medium"
        : "low";

  const caption = !hasScore
    ? "Score unavailable"
    : safeScore >= 70
      ? "HIGH RISK"
      : safeScore >= 35
        ? "MODERATE RISK"
        : "LOWER RISK";

  return (
    <div
      className={`mc-risk-meter mc-risk-${tone} ${
        compact ? "mc-risk-meter-compact" : ""
      }`}
    >
      <div
        className="mc-risk-track"
        role="progressbar"
        aria-label="Illustrative risk score"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={hasScore ? safeScore : undefined}
      >
        <span style={{ width: `${safeScore}%` }} />
      </div>

      <span className="mc-risk-caption">{caption}</span>
    </div>
  );
}


function WorldMap() {
  const targets = Array.isArray(mockScenario.tracking_targets)
    ? mockScenario.tracking_targets.filter(
        (target) =>
          Number.isFinite(target.longitude) &&
          Number.isFinite(target.latitude)
      )
    : [];

  const cyanTrack = [
    [-165, -8],
    [-140, 22],
    [-102, 36],
    [-65, 23],
    [-28, 4],
    [10, -12],
    [44, -25],
    [78, -10],
    [118, 24],
    [150, 38],
    [170, 20],
  ];

  const amberTrack = [
    [-150, 48],
    [-120, 10],
    [-82, -18],
    [-40, -35],
    [0, -32],
    [35, -15],
    [70, 17],
    [105, 46],
    [135, 28],
    [165, -8],
  ];

  return (
    <div className="mc-map-canvas">
      <ComposableMap
        className="mc-world-svg"
        width={720}
        height={300}
        projection="geoEqualEarth"
        projectionConfig={{
          scale: 108,
          center: [0, 0],
        }}
        aria-label="Illustrative geographic world map with satellite ground tracks"
      >
        <Sphere
          fill="#061525"
          stroke="#3989b0"
          strokeWidth={0.65}
        />

        <Geographies geography={worldAtlas}>
          {({ geographies }) =>
            geographies.map((geography) => (
              <Geography
  key={geography.rsmKey}
  geography={geography}
  className="mc-map-country"
  fill="#315d76"
  stroke="#76b7d3"
  strokeWidth={0.55}
/>
            ))
          }
        </Geographies>

        <Graticule
          stroke="rgba(100, 181, 218, 0.15)"
          strokeWidth={0.45}
          step={[20, 20]}
        />

        {cyanTrack.slice(1).map((point, index) => (
          <Line
            key={`cyan-track-${index}`}
            from={cyanTrack[index]}
            to={point}
            stroke="#36d8ee"
            strokeWidth={1.8}
            strokeDasharray="6 5"
            strokeLinecap="round"
            opacity={0.95}
          />
        ))}

        {amberTrack.slice(1).map((point, index) => (
          <Line
            key={`amber-track-${index}`}
            from={amberTrack[index]}
            to={point}
            stroke="#ffc15c"
            strokeWidth={1.35}
            strokeDasharray="3 7"
            strokeLinecap="round"
            opacity={0.85}
          />
        ))}

        {targets.map((target) => {
          const isDebris = target.type === "debris";
          const targetColor = isDebris ? "#ffd17e" : "#70e7ff";

          return (
            <Marker
              key={target.id}
              coordinates={[target.longitude, target.latitude]}
            >
              <g>
                <circle
                  r={7}
                  fill={targetColor}
                  fillOpacity={0.15}
                />
                <circle
                  r={3}
                  fill={targetColor}
                  stroke="#e8fbff"
                  strokeWidth={0.7}
                />
                <title>
                  {target.id} — {target.label} (illustrative)
                </title>
              </g>
            </Marker>
          );
        })}

        <text
          x={18}
          y={23}
          fill="#80aecb"
          fontSize={10}
          letterSpacing={2}
        >
          ILLUSTRATIVE GROUND TRACK
        </text>

        <text
          x={565}
          y={286}
          fill="#80aecb"
          fontSize={10}
        >
          NOT LIVE DATA
        </text>
      </ComposableMap>
    </div>
  );
}

function TrackingRadar() {
  const targets = Array.isArray(mockScenario.tracking_targets)
    ? mockScenario.tracking_targets
    : [];

  return (
    <div
      className="mc-radar-display"
      aria-label="Illustrative satellite tracking radar"
    >
      <div className="mc-radar-grid" />
      <div className="mc-radar-ring mc-radar-ring-one" />
      <div className="mc-radar-ring mc-radar-ring-two" />
      <div className="mc-radar-ring mc-radar-ring-three" />

      <div className="mc-radar-crosshair horizontal" />
      <div className="mc-radar-crosshair vertical" />
      <div className="mc-radar-sweep" />

      {targets.map((target, index) => (
        <span
          key={target.id}
          className={`mc-radar-point point-${(index % 3) + 1}`}
          data-type={target.type}
          style={{
            left: `${target.x}%`,
            top: `${target.y}%`,
          }}
          title={`${target.id} — ${target.label}`}
          role="img"
          aria-label={target.label}
        />
      ))}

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
     <div className="mc-orbital-profile">
  <div className="mc-orbital-profile__heading">
    <div>
      <span className="mc-eyebrow">SATELLITE PROFILE</span>
      <h3>Orbital Parameters</h3>
      <p>OS-001 · Illustrative mission profile</p>
    </div>

    <span className="mc-orbital-profile__badge">LEO</span>
  </div>

  <div className="mc-orbital-profile__grid">
    <div className="mc-orbital-profile__metric">
      <span>Orbital Period</span>
      <strong>~95 <small>min</small></strong>
      <p>Approximate, circular orbit</p>
    </div>

    <div className="mc-orbital-profile__metric">
      <span>Inclination</span>
      <strong>51.6<small>°</small></strong>
      <p>Illustrative value</p>
    </div>

    <div className="mc-orbital-profile__metric">
      <span>Eccentricity</span>
      <strong>0.001</strong>
      <p>Nearly circular example</p>
    </div>

    <div className="mc-orbital-profile__metric">
      <span>Orbit Type</span>
      <strong>LEO</strong>
      <p>Low Earth Orbit</p>
    </div>
  </div>

  <p className="mc-orbital-profile__note">
    Illustrative values — not live satellite telemetry.
  </p>
</div>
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
            <div className="mc-satellite-imagery">
  <img
    className="mc-satellite-imagery__image"
    src="/satellite-coastline.jpg"
    alt="Illustrative satellite imagery showing land, ocean, and clouds"
  />

  <div className="mc-satellite-imagery__overlay">
    <span className="mc-satellite-imagery__badge">
      ILLUSTRATIVE SATELLITE IMAGERY
    </span>

    <div className="mc-satellite-imagery__footer">
      <div>
        <span>Source</span>
        <strong>NASA / MODIS</strong>
      </div>

      <div>
        <span>Resolution</span>
        <strong>375 m</strong>
      </div>

      <div>
        <span>Status</span>
        <strong>DEMO IMAGE</strong>
      </div>
    </div>
  </div>
</div>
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
                <RiskMeter score={selectedManeuver.risk_score} />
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

<section className="mc-glass-panel mc-pipeline-panel">
  <div className="mc-panel-heading">
    <div>
      <span className="mc-eyebrow">AUTONOMOUS WORKFLOW</span>
      <h2>Mission Decision Pipeline</h2>
      <p className="mc-muted">
        From conjunction detection to an explainable maneuver decision.
      </p>
    </div>
    <StatusPill tone="cyan">ILLUSTRATIVE WORKFLOW</StatusPill>
  </div>

  <div className="mc-pipeline-steps">
    <article className="mc-pipeline-step">
      <span className="mc-pipeline-index">01</span>
      <div className="mc-pipeline-icon">
        <Crosshair size={20} />
      </div>
      <span className="mc-pipeline-state">SCENARIO INPUT</span>
      <h3>Detect</h3>
      <p>
        {mockScenario.tracking_targets?.length ?? 0} illustrative objects
        configured for the scenario.
      </p>
    </article>

    <article className="mc-pipeline-step">
      <span className="mc-pipeline-index">02</span>
      <div className="mc-pipeline-icon">
        <Target size={20} />
      </div>
      <span className="mc-pipeline-state">CONJUNCTION ANALYSIS</span>
      <h3>Predict</h3>
      <p>
        TCA: {mockScenario.tca_hours ?? "—"} hrs
        <br />
        Miss distance: {mockScenario.miss_distance_km ?? "—"} km
      </p>
    </article>

    <article className="mc-pipeline-step">
      <span className="mc-pipeline-index">03</span>
      <div className="mc-pipeline-icon">
        <Orbit size={20} />
      </div>
      <span className="mc-pipeline-state">CANDIDATE GENERATION</span>
      <h3>Generate</h3>
      <p>{maneuvers.length} illustrative maneuver candidates available.</p>
    </article>

    <article className="mc-pipeline-step">
      <span className="mc-pipeline-index">04</span>
      <div className="mc-pipeline-icon">
        <ShieldCheck size={20} />
      </div>
      <span className="mc-pipeline-state">SECONDARY SCREENING</span>
      <h3>Screen</h3>
      <p>
        {maneuvers.filter(
          (item) =>
            String(item.secondary_risk ?? "").toUpperCase() === "PASS"
        ).length}{" "}
        candidates pass the illustrative secondary-risk check.
      </p>
    </article>

    <article className="mc-pipeline-step">
      <span className="mc-pipeline-index">05</span>
      <div className="mc-pipeline-icon">
        <CheckCircle2 size={20} />
      </div>
      <span className="mc-pipeline-state">DECISION SUMMARY</span>
      <h3>Decide</h3>
      <p>
        {selectedManeuver
          ? `Option ${selectedManeuver.option} is currently selected.`
          : "No candidate is currently selected."}
      </p>
    </article>
  </div>

  <p className="mc-small-note">
    This is an illustrative workflow view. Operational orbital calculations
    and maneuver validation must come from the backend.
  </p>
</section>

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

<section className="mc-glass-panel mc-satellite-profile">
  <div className="mc-panel-heading">
    <div>
      <span className="mc-eyebrow">SATELLITE PROFILE</span>
      <h2>Primary Satellite Overview</h2>
      <p className="mc-muted">
        Illustrative mission profile for satellite OS-001.
      </p>
    </div>
    <StatusPill tone="cyan">DEMO TELEMETRY</StatusPill>
  </div>

  <div className="mc-satellite-profile-grid">
    <article className="mc-profile-metric">
      <div className="mc-profile-metric-icon">
        <Satellite size={19} />
      </div>
      <div>
        <span>Object ID</span>
        <strong>OS-001</strong>
        <small>Primary satellite</small>
      </div>
    </article>

    <article className="mc-profile-metric">
      <div className="mc-profile-metric-icon">
        <Activity size={19} />
      </div>
      <div>
        <span>Altitude</span>
        <strong>{units === "Metric" ? "550 km" : "342 mi"}</strong>
        <small>Illustrative altitude</small>
      </div>
    </article>

    <article className="mc-profile-metric">
      <div className="mc-profile-metric-icon">
        <Gauge size={19} />
      </div>
      <div>
        <span>Velocity</span>
        <strong>{units === "Metric" ? "7.6 km/s" : "4.72 mi/s"}</strong>
        <small>Illustrative velocity</small>
      </div>
    </article>

    <article className="mc-profile-metric">
      <div className="mc-profile-metric-icon">
        <Orbit size={19} />
      </div>
      <div>
        <span>Orbit class</span>
        <strong>LEO</strong>
        <small>Low Earth Orbit</small>
      </div>
    </article>
  </div>

  <p className="mc-small-note">
    Values shown are illustrative demo data, not live satellite telemetry.
  </p>
</section>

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
  const trackingTargets = Array.isArray(mockScenario.tracking_targets)
    ? mockScenario.tracking_targets
    : [];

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
            <p className="mc-muted">
              Illustrative geographic view of the tracking scenario.
            </p>
          </div>
          <StatusPill>ILLUSTRATIVE</StatusPill>
        </div>

        <WorldMap />

        <p className="mc-small-note">
          Ground track is schematic and does not represent live satellite
          coordinates.
        </p>
      </section>

      <section className="mc-glass-panel mc-tracked-objects-panel">
        <div className="mc-panel-heading">
          <div>
            <span className="mc-eyebrow">OBJECT CATALOGUE</span>
            <h2>Tracked Objects</h2>
            <p className="mc-muted">
              Objects associated with the current illustrative scenario.
            </p>
          </div>
          <StatusPill>{trackingTargets.length} DEMO OBJECTS</StatusPill>
        </div>

        {trackingTargets.length > 0 ? (
          <div className="mc-tracked-object-list">
            {trackingTargets.map((target) => {
              const isDebris =
                String(target.type ?? "").toLowerCase() === "debris";
              const ObjectIcon = isDebris ? Orbit : Satellite;

              return (
                <div className="mc-object-row" key={target.id}>
                  <ObjectIcon size={20} />

                  <div>
                    <strong>
                      {target.id} · {target.label}
                    </strong>
                    <span>
                      {isDebris ? "Debris object" : "Satellite object"}
                      {" · "}Illustrative coordinates:{" "}
                      {target.latitude}°, {target.longitude}°
                    </span>
                  </div>

                  <StatusPill tone={isDebris ? "amber" : "green"}>
                    {isDebris ? "DEBRIS DEMO" : "SATELLITE DEMO"}
                  </StatusPill>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="mc-small-note">
            No illustrative tracking targets are configured for this scenario.
          </p>
        )}

        <p className="mc-small-note">
          Object positions and labels are illustrative, not live tracking
          telemetry.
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
            const status = String(maneuver.status ?? "").toUpperCase();
const secondaryRisk = String(maneuver.secondary_risk ?? "").toUpperCase();

const isSafe = status === "ACCEPTABLE" && secondaryRisk === "PASS";

const statusTone = isSafe
  ? "green"
  : status === "REJECTED" || secondaryRisk === "FAIL"
    ? "red"
    : "amber";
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
                  <StatusPill tone={statusTone}>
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
                <RiskMeter score={maneuver.risk_score} compact />
                <div className="mc-decision-line">
                  <span>Secondary risk</span>
                  <StatusPill
  tone={
    secondaryRisk === "PASS"
      ? "green"
      : secondaryRisk === "FAIL"
        ? "red"
        : "amber"
  }
>
  {maneuver.secondary_risk ?? "—"}
</StatusPill>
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
