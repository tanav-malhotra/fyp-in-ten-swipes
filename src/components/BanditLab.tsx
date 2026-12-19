import { useMemo, useState } from "react";
import { TOPIC_MAP } from "../lib/catalog";
import { simulateBanditSession } from "../lib/recommender";

const SWEEP_POINTS = [0, 5, 10, 15, 20, 25, 35, 45, 60, 75];

export function BanditLab() {
  const [epsilon, setEpsilon] = useState(0);
  const [seed, setSeed] = useState(4091);

  const session = useMemo(() => simulateBanditSession(epsilon, seed), [epsilon, seed]);

  const sweepCurve = useMemo(() => {
    return SWEEP_POINTS.map((eps) => {
      let sum = 0;
      const runs = 18;
      for (let r = 0; r < runs; r++) {
        sum += simulateBanditSession(eps, 1000 + r * 97).avgReward;
      }
      return { eps, avg: sum / runs };
    });
  }, []);

  const curvePath = sweepCurve
    .map((pt, idx) => {
      const x = 36 + (pt.eps / 75) * 380;
      const y = 128 - ((pt.avg - 3.5) / 5.5) * 100;
      return `${idx === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");

  const cursorX = 36 + (epsilon / 75) * 380;

  return (
    <div className="lab-frame">
      <div className="lab-topbar">
        <div className="lab-title-cluster">
          <span className="lab-heading">Explore vs. Exploit (60-swipe session)</span>
        </div>
        <div className="persona-row">
          <button type="button" className="btn-ghost" onClick={() => setEpsilon(0)}>
            0% (Pure exploit)
          </button>
          <button type="button" className="btn-ghost" onClick={() => setEpsilon(20)}>
            20% (Sweet spot)
          </button>
          <button type="button" className="btn-ghost" onClick={() => setEpsilon(65)}>
            65% (Chaos)
          </button>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => setSeed((s) => (s * 1103515245 + 12345) >>> 0)}
          >
            Re-roll
          </button>
        </div>
      </div>

      <div className="bandit-premise">
        <span>
          Hidden user preference: loves <strong style={{ color: TOPIC_MAP.synth.color }}>Synth &amp; Beats (9.6/10)</strong>,
          mildly enjoys <strong style={{ color: TOPIC_MAP.cooking.color }}>Cooking (6.3/10)</strong>—and starts on one lucky Cooking video.
        </span>
      </div>

      <label className="range-control bandit-slider">
        <div className="range-head">
          <span>Wildcard explore rate (ε)</span>
          <span className="mono-num">{epsilon}% random test clips</span>
        </div>
        <input
          type="range"
          min={0}
          max={75}
          step={1}
          value={epsilon}
          onChange={(e) => setEpsilon(Number(e.target.value))}
        />
      </label>

      <div className="bandit-timeline-wrap">
        <div className="bandit-timeline-legend">
          <span>Each tile is one swipe (1 → 60). White dot = wildcard exploration test.</span>
        </div>
        <div className="bandit-grid">
          {session.steps.map((step) => {
            const topic = TOPIC_MAP[step.topicId];
            return (
              <div
                key={step.index}
                className="bandit-cell"
                style={{ backgroundColor: topic.color }}
                title={`Swipe #${step.index + 1}: ${topic.name} (${step.wasExplore ? "Explore" : "Exploit"}, score ${step.reward})`}
              >
                {step.wasExplore && <span className="explore-pip" />}
              </div>
            );
          })}
        </div>
      </div>

      <div className="bandit-bottom-grid">
        <div className="bandit-stats-col">
          <div className="stat-tile">
            <span className="stat-tile-label">Found Synth &amp; Beats?</span>
            <span
              className="stat-tile-val"
              data-tone={session.foundHiddenGemAt !== null ? "good" : "danger"}
            >
              {session.foundHiddenGemAt !== null
                ? `Swipe #${session.foundHiddenGemAt}`
                : "Never found"}
            </span>
          </div>
          <div className="stat-tile">
            <span className="stat-tile-label">Avg enjoyment</span>
            <span className="stat-tile-val">{session.avgReward} / 10</span>
          </div>
          <div className="stat-tile">
            <span className="stat-tile-label">Repetition burnout</span>
            <span className="stat-tile-val" data-tone={session.burnoutPct > 45 ? "danger" : "neutral"}>
              {session.burnoutPct}%
            </span>
          </div>
        </div>

        <div className="bandit-curve-col">
          <div className="curve-caption">Average enjoyment across explore rates (18-session mean)</div>
          <svg viewBox="0 0 440 150" className="bandit-curve-svg" role="img" aria-label="Enjoyment curve peaking near 20 percent exploration">
            <line x1="36" y1="128" x2="416" y2="128" stroke="#D6D3D1" strokeWidth="1" />
            <line x1="36" y1="24" x2="36" y2="128" stroke="#D6D3D1" strokeWidth="1" />
            <rect x={36 + (12 / 75) * 380} y="24" width={(18 / 75) * 380} height="104" fill="#2563EB" fillOpacity="0.09" />
            <path d={curvePath} fill="none" stroke="#18181B" strokeWidth="2.4" strokeLinejoin="round" />
            <line x1={cursorX} y1="20" x2={cursorX} y2="132" stroke="#2563EB" strokeWidth="2" strokeDasharray="3 2" />
            <text x="36" y="144" className="curve-axis-text">0%</text>
            <text x={36 + (20 / 75) * 380} y="144" textAnchor="middle" className="curve-axis-text">20%</text>
            <text x="416" y="144" textAnchor="end" className="curve-axis-text">75%</text>
            <text x="30" y="32" textAnchor="end" className="curve-axis-text">9</text>
            <text x="30" y="128" textAnchor="end" className="curve-axis-text">4</text>
          </svg>
        </div>
      </div>
    </div>
  );
}
