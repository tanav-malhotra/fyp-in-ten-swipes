import { useMemo, useState } from "react";
import { TOPIC_MAP } from "../lib/catalog";
import { computeSignalMix, SignalScenario, SignalWeights } from "../lib/recommender";

const DEFAULT_WEIGHTS: SignalWeights = {
  watchSec: 1.2,
  rewatch: 5.0,
  comment: 4.5,
  like: 2.0,
  skipPenalty: 1.5,
};

export function SignalWeightLab() {
  const [scenario, setScenario] = useState<SignalScenario>({
    watchSec: 6,
    rewatched: false,
    angryComment: true,
    liked: false,
  });

  const [weights, setWeights] = useState<SignalWeights>(DEFAULT_WEIGHTS);

  const result = useMemo(() => computeSignalMix(weights, scenario), [weights, scenario]);
  const dramaPct = result.nextFeedMix.find((m) => m.topicId === "drama")?.pct ?? 0;

  return (
    <div className="lab-frame">
      <div className="lab-topbar">
        <div className="lab-title-cluster">
          <span className="lab-heading">Hate-watch &amp; signal weight simulator</span>
        </div>
        <button
          type="button"
          className="btn-ghost"
          onClick={() => {
            setScenario({ watchSec: 6, rewatched: false, angryComment: true, liked: false });
            setWeights(DEFAULT_WEIGHTS);
          }}
        >
          Reset defaults
        </button>
      </div>

      <div className="signal-grid">
        <div className="signal-col">
          <div className="signal-col-title">1. Your reaction to one Drama bait clip</div>
          <div className="bait-card">
            <span className="bait-badge">Internet Drama</span>
            <p className="bait-quote">
              &ldquo;Part 4 of the group chat leak everyone is arguing over in the comments&rdquo;
            </p>
          </div>

          <label className="range-control">
            <div className="range-head">
              <span>Time spent lingering on the clip</span>
              <span className="mono-num">{scenario.watchSec}s</span>
            </div>
            <input
              type="range"
              min={0}
              max={12}
              step={1}
              value={scenario.watchSec}
              onChange={(e) => setScenario((s) => ({ ...s, watchSec: Number(e.target.value) }))}
            />
          </label>

          <div className="check-stack">
            <label className="check-row">
              <input
                type="checkbox"
                checked={scenario.angryComment}
                onChange={(e) => setScenario((s) => ({ ...s, angryComment: e.target.checked }))}
              />
              <span>Opened comments &amp; replied &ldquo;this is fake&rdquo;</span>
            </label>
            <label className="check-row">
              <input
                type="checkbox"
                checked={scenario.rewatched}
                onChange={(e) => setScenario((s) => ({ ...s, rewatched: e.target.checked }))}
              />
              <span>Let it loop twice while reading comments</span>
            </label>
            <label className="check-row">
              <input
                type="checkbox"
                checked={scenario.liked}
                onChange={(e) => setScenario((s) => ({ ...s, liked: e.target.checked }))}
              />
              <span>Actually tapped the Like heart</span>
            </label>
          </div>
        </div>

        <div className="signal-col">
          <div className="signal-col-title">2. How the algorithm weights each signal</div>

          <label className="range-control">
            <div className="range-head">
              <span>Watch time (per second)</span>
              <span className="mono-num">×{weights.watchSec.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={3}
              step={0.2}
              value={weights.watchSec}
              onChange={(e) => setWeights((w) => ({ ...w, watchSec: Number(e.target.value) }))}
            />
          </label>

          <label className="range-control">
            <div className="range-head">
              <span>Comment / reply weight</span>
              <span className="mono-num">+{weights.comment.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={8}
              step={0.5}
              value={weights.comment}
              onChange={(e) => setWeights((w) => ({ ...w, comment: Number(e.target.value) }))}
            />
          </label>

          <label className="range-control">
            <div className="range-head">
              <span>Rewatch loop bonus</span>
              <span className="mono-num">+{weights.rewatch.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={8}
              step={0.5}
              value={weights.rewatch}
              onChange={(e) => setWeights((w) => ({ ...w, rewatch: Number(e.target.value) }))}
            />
          </label>

          <label className="range-control">
            <div className="range-head">
              <span>Explicit Like heart</span>
              <span className="mono-num">+{weights.like.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={8}
              step={0.5}
              value={weights.like}
              onChange={(e) => setWeights((w) => ({ ...w, like: Number(e.target.value) }))}
            />
          </label>
        </div>
      </div>

      <div className="signal-output">
        <div className="signal-verdict-row">
          <div>
            <div className="signal-headline">
              Total signal sent to recommender:{" "}
              <span className="mono-highlight">{result.dramaScore} pts</span>{" "}
              (equal to <strong>{result.likeEquivalent} Likes</strong>)
            </div>
            <p className="signal-subtext">
              {!scenario.liked && result.dramaScore >= weights.like * 2
                ? `You never tapped Like—yet your pause and comment told the model to dedicate ${dramaPct}% of your upcoming feed to Internet Drama.`
                : scenario.watchSec <= 1 && !scenario.angryComment && !scenario.rewatched && !scenario.liked
                ? `Instant scroll-past: Drama stays tiny (${dramaPct}%) while your actual favorites dominate.`
                : `Your next 10 clips shift to ${dramaPct}% Internet Drama based on total engagement points.`}
            </p>
          </div>
        </div>

        <div className="stacked-feed-bar" role="img" aria-label="Projected next 10 clips topic share">
          {result.nextFeedMix.map(({ topicId, pct }) => {
            const topic = TOPIC_MAP[topicId];
            if (pct <= 0) return null;
            return (
              <div
                key={topicId}
                className="stacked-segment"
                style={{ width: `${pct}%`, backgroundColor: topic.color }}
                title={`${topic.name}: ${pct}%`}
              >
                {pct >= 13 && (
                  <span>
                    {topic.short} {pct}%
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
