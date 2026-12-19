import { useMemo, useState } from "react";
import { Clip, TOPIC_MAP, TOPICS, Vec2 } from "../lib/catalog";
import {
  applyEscapeAction,
  dist,
  GoalMode,
  pickEscapeClip,
  simulateRabbitHole,
  SwipeAction,
} from "../lib/recommender";
import { ClipGraphic } from "./ClipGraphic";

type LabTab = "compare" | "escape";

const ESCAPE_START: Vec2 = { x: 0.78, y: -0.74 };
const ESCAPE_LIMIT = 12;

function toX(x: number): number {
  return 210 + x * 170;
}

function toY(y: number): number {
  return 185 - y * 150;
}

function isEscaped(pos: Vec2): boolean {
  return dist(pos, TOPIC_MAP.drama.center) > 0.78 && (pos.x < 0.25 || pos.y > -0.1);
}

export function RabbitHoleLab() {
  const [tab, setTab] = useState<LabTab>("compare");
  const [goal, setGoal] = useState<GoalMode>("watchtime");
  const [seed, setSeed] = useState(7721);

  const [escapePos, setEscapePos] = useState<Vec2>(ESCAPE_START);
  const [escapePath, setEscapePath] = useState<Vec2[]>([ESCAPE_START]);
  const [escapeSeen, setEscapeSeen] = useState<Set<string>>(() => new Set());
  const [escapeStep, setEscapeStep] = useState(0);
  const [escapeClip, setEscapeClip] = useState<Clip>(() =>
    pickEscapeClip(ESCAPE_START, new Set(), 0)
  );

  const sim = useMemo(() => simulateRabbitHole(goal, seed), [goal, seed]);

  const escaped = isEscaped(escapePos);
  const failed = !escaped && escapeStep >= ESCAPE_LIMIT;
  const challengeOver = escaped || failed;

  function resetEscape() {
    const empty = new Set<string>();
    setEscapePos(ESCAPE_START);
    setEscapePath([ESCAPE_START]);
    setEscapeSeen(empty);
    setEscapeStep(0);
    setEscapeClip(pickEscapeClip(ESCAPE_START, empty, 0));
  }

  function handleEscapeAction(action: SwipeAction) {
    if (challengeOver) return;
    const nextPos = applyEscapeAction(escapePos, escapeClip, action);
    const nextSeen = new Set(escapeSeen);
    nextSeen.add(escapeClip.id);
    const nextStep = escapeStep + 1;

    setEscapePos(nextPos);
    setEscapePath((prev) => [...prev, nextPos]);
    setEscapeSeen(nextSeen);
    setEscapeStep(nextStep);
    setEscapeClip(pickEscapeClip(nextPos, nextSeen, nextStep));
  }

  const comparePoints = sim.path
    .map((p) => `${toX(p.x).toFixed(1)},${toY(p.y).toFixed(1)}`)
    .join(" ");

  const escapePoints = escapePath
    .map((p) => `${toX(p.x).toFixed(1)},${toY(p.y).toFixed(1)}`)
    .join(" ");

  return (
    <div className="lab-frame">
      <div className="lab-topbar">
        <div className="tab-strip" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "compare"}
            data-active={tab === "compare"}
            onClick={() => setTab("compare")}
          >
            1. Watch time vs. satisfaction
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "escape"}
            data-active={tab === "escape"}
            onClick={() => setTab("escape")}
          >
            2. Escape the bubble challenge
          </button>
        </div>

        {tab === "compare" ? (
          <button
            type="button"
            className="btn-ghost"
            onClick={() => setSeed((s) => (s * 1664525 + 1013904223) >>> 0)}
          >
            Simulate new user
          </button>
        ) : (
          <button type="button" className="btn-ghost" onClick={resetEscape}>
            Restart challenge
          </button>
        )}
      </div>

      {tab === "compare" ? (
        <div className="rabbit-compare-grid">
          <div className="rabbit-controls-col">
            <div className="goal-switcher">
              <button
                type="button"
                className="goal-option"
                data-active={goal === "watchtime"}
                onClick={() => setGoal("watchtime")}
              >
                <span className="goal-name">Optimize for Watch Time</span>
                <span className="goal-desc">
                  Rewards high-arousal stickiness. Pulls users steadily toward extreme corners.
                </span>
              </button>
              <button
                type="button"
                className="goal-option"
                data-active={goal === "satisfaction"}
                onClick={() => setGoal("satisfaction")}
              >
                <span className="goal-name">Optimize for Satisfaction + Variety</span>
                <span className="goal-desc">
                  Applies repeat cooldowns and values long-term enjoyment over bait pauses.
                </span>
              </button>
            </div>

            <div className="rabbit-metrics">
              <div className="stat-tile">
                <span className="stat-tile-label">Drama corner share</span>
                <span className="stat-tile-val" data-tone={sim.dramaSharePct > 45 ? "danger" : "good"}>
                  {sim.dramaSharePct}%
                </span>
              </div>
              <div className="stat-tile">
                <span className="stat-tile-label">Topic variety</span>
                <span className="stat-tile-val">{sim.diversityScore}%</span>
              </div>
              <div className="stat-tile">
                <span className="stat-tile-label">User satisfaction</span>
                <span className="stat-tile-val" data-tone={sim.avgSatisfaction < 55 ? "danger" : "good"}>
                  {sim.avgSatisfaction}%
                </span>
              </div>
            </div>

            <div className="rabbit-feed-strip">
              <span className="rabbit-strip-label">24-swipe session history:</span>
              <div className="rabbit-pills">
                {sim.feedHistory.map((id, i) => (
                  <span
                    key={i}
                    className="rabbit-pill"
                    style={{ backgroundColor: TOPIC_MAP[id].color }}
                    title={`Swipe #${i + 1}: ${TOPIC_MAP[id].name}`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="rabbit-map-col">
            <svg viewBox="0 0 420 370" className="rabbit-svg" role="img" aria-label="24-swipe user trajectory across taste space">
              <rect x="16" y="16" width="388" height="338" fill="#FAFAF9" stroke="#D6D3D1" />
              <line x1="210" y1="16" x2="210" y2="354" stroke="#E7E5E4" />
              <line x1="16" y1="185" x2="404" y2="185" stroke="#E7E5E4" />

              <circle
                cx={toX(TOPIC_MAP.drama.center.x)}
                cy={toY(TOPIC_MAP.drama.center.y)}
                r="76"
                fill="#E11D48"
                fillOpacity={goal === "watchtime" ? "0.14" : "0.05"}
                stroke="#E11D48"
                strokeOpacity="0.45"
                strokeDasharray="4 3"
              />

              {TOPICS.map((t) => (
                <g key={t.id}>
                  <circle cx={toX(t.center.x)} cy={toY(t.center.y)} r="5" fill={t.color} />
                  <text
                    x={toX(t.center.x)}
                    y={toY(t.center.y) - 10}
                    textAnchor="middle"
                    fill={t.color}
                    className="map-cluster-label"
                  >
                    {t.short}
                  </text>
                </g>
              ))}

              <polyline
                points={comparePoints}
                fill="none"
                stroke={goal === "watchtime" ? "#E11D48" : "#0F766E"}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              <circle cx={toX(sim.path[0].x)} cy={toY(sim.path[0].y)} r="5" fill="#78716C" />
              <circle
                cx={toX(sim.path[sim.path.length - 1].x)}
                cy={toY(sim.path[sim.path.length - 1].y)}
                r="8"
                fill="#18181B"
                stroke="#FFFFFF"
                strokeWidth="2.5"
              />
            </svg>
          </div>
        </div>
      ) : (
        <div className="escape-grid">
          <div className="escape-left">
            <div className="escape-brief">
              <strong>Mission:</strong> You&apos;re trapped in the red Drama bubble. Reach the green
              safe zone in <strong>{ESCAPE_LIMIT - escapeStep}</strong>{" "}
              {ESCAPE_LIMIT - escapeStep === 1 ? "swipe" : "swipes"} left! Skip Drama fast and grab
              non-Drama lifelines when they appear.
            </div>

            {challengeOver ? (
              <div className="escape-outcome" data-won={escaped}>
                <h3>{escaped ? "Escaped the filter bubble!" : "Still trapped in the corner"}</h3>
                <p>
                  {escaped
                    ? `It took ${escapeStep} disciplined swipes to drag your vector back into balanced territory—notice how even one accidental bait pause can undo three skips.`
                    : "Your dot couldn't break out in 12 swipes. Once a profile hardens in a high-stickiness corner, passive skipping alone moves slowly unless you actively engage with outside topics."}
                </p>
                <button type="button" className="btn-solid" onClick={resetEscape}>
                  Play again
                </button>
              </div>
            ) : (
              <div className="phone-bezel compact-bezel">
                <div className="phone-status-row">
                  <span
                    className="phone-tag"
                    style={{ backgroundColor: TOPIC_MAP[escapeClip.topicId].color }}
                  >
                    {TOPIC_MAP[escapeClip.topicId].name}
                  </span>
                  <span className="phone-timer">
                    Swipe {escapeStep + 1} / {ESCAPE_LIMIT}
                  </span>
                </div>
                <div className="phone-stage compact-stage">
                  <ClipGraphic topicId={escapeClip.topicId} />
                </div>
                <div className="phone-meta">
                  <div className="phone-handle">{escapeClip.handle}</div>
                  <h3 className="phone-clip-title">{escapeClip.title}</h3>
                </div>
                <div className="swipe-action-stack">
                  <button
                    type="button"
                    className="swipe-btn swipe-skip"
                    onClick={() => handleEscapeAction("skip")}
                  >
                    <span>Skip immediately</span>
                    <span className="swipe-effect">Nudge away</span>
                  </button>
                  <button
                    type="button"
                    className="swipe-btn swipe-watch"
                    onClick={() => handleEscapeAction("watch")}
                  >
                    <span>Watch full clip</span>
                    <span className="swipe-effect">Pull toward</span>
                  </button>
                  <button
                    type="button"
                    className="swipe-btn swipe-rewatch"
                    onClick={() => handleEscapeAction("rewatch")}
                  >
                    <span>Rewatch + Like</span>
                    <span className="swipe-effect">Strong pull</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="rabbit-map-col">
            <svg viewBox="0 0 420 370" className="rabbit-svg" role="img" aria-label="Escape the bubble map">
              <rect x="16" y="16" width="388" height="338" fill="#FAFAF9" stroke="#D6D3D1" />
              <rect x="16" y="16" width="238" height="184" fill="#16A34A" fillOpacity="0.08" />
              <text x="28" y="34" fill="#15803D" className="map-cluster-label">
                Balanced safe zone (goal)
              </text>

              <circle
                cx={toX(TOPIC_MAP.drama.center.x)}
                cy={toY(TOPIC_MAP.drama.center.y)}
                r="76"
                fill="#E11D48"
                fillOpacity="0.14"
                stroke="#E11D48"
                strokeDasharray="4 3"
              />

              {TOPICS.map((t) => (
                <g key={t.id}>
                  <circle cx={toX(t.center.x)} cy={toY(t.center.y)} r="4.5" fill={t.color} />
                  <text
                    x={toX(t.center.x)}
                    y={toY(t.center.y) - 9}
                    textAnchor="middle"
                    fill={t.color}
                    className="map-cluster-label"
                  >
                    {t.short}
                  </text>
                </g>
              ))}

              {escapePath.length > 1 && (
                <polyline
                  points={escapePoints}
                  fill="none"
                  stroke="#18181B"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              <circle
                cx={toX(escapePos.x)}
                cy={toY(escapePos.y)}
                r="8.5"
                fill={escaped ? "#16A34A" : "#18181B"}
                stroke="#FFFFFF"
                strokeWidth="2.5"
              />
            </svg>
          </div>
        </div>
      )}
    </div>
  );
}
