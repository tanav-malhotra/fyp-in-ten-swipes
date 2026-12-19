import { useEffect, useMemo, useState } from "react";
import { Clip, CLIPS, TOPIC_MAP, TopicId, TOPICS, Vec2 } from "../lib/catalog";
import {
  getTopPredictedClips,
  pickNextClip,
  rankTopicMatches,
  SwipeAction,
  updateUserVector,
} from "../lib/recommender";
import { ClipGraphic } from "./ClipGraphic";

const TARGET_SWIPES = 10;

interface SwipeEvent {
  clip: Clip;
  action: SwipeAction;
  resultingPos: Vec2;
}

function toMapX(x: number): number {
  return 230 + x * 176;
}

function toMapY(y: number): number {
  return 200 - y * 160;
}

export function ColdStartLab() {
  const [userPos, setUserPos] = useState<Vec2>({ x: 0, y: 0 });
  const [path, setPath] = useState<Vec2[]>([{ x: 0, y: 0 }]);
  const [history, setHistory] = useState<SwipeEvent[]>([]);
  const [seenIds, setSeenIds] = useState<Set<string>>(() => new Set());
  const [disliked, setDisliked] = useState<Set<TopicId>>(() => new Set());
  const [currentClip, setCurrentClip] = useState<Clip>(() =>
    pickNextClip({ x: 0, y: 0 }, new Set(), 0, new Set())
  );
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    setElapsedSec(0);
    const id = window.setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + 0.1;
        return next >= currentClip.durationSec ? currentClip.durationSec : next;
      });
    }, 100);
    return () => window.clearInterval(id);
  }, [currentClip]);

  const swipeCount = history.length;
  const topicMatches = useMemo(() => rankTopicMatches(userPos), [userPos]);
  const topMatch = topicMatches[0];
  const predictedNext = useMemo(
    () => getTopPredictedClips(userPos, new Set([...seenIds, currentClip.id]), 3),
    [userPos, seenIds, currentClip.id]
  );

  const uncertaintyRadius = Math.max(28, 128 - swipeCount * 10);
  const clipTopic = TOPIC_MAP[currentClip.topicId];

  function handleSwipe(action: SwipeAction) {
    const nextPos = updateUserVector(userPos, currentClip.pos, action, swipeCount);
    const nextSeen = new Set(seenIds);
    nextSeen.add(currentClip.id);

    const nextDisliked = new Set(disliked);
    if (action === "skip") {
      nextDisliked.add(currentClip.topicId);
    } else {
      nextDisliked.delete(currentClip.topicId);
    }

    const nextCount = swipeCount + 1;
    const nextClip = pickNextClip(nextPos, nextSeen, nextCount, nextDisliked);

    setUserPos(nextPos);
    setPath((prev) => [...prev, nextPos]);
    setHistory((prev) => [...prev, { clip: currentClip, action, resultingPos: nextPos }]);
    setSeenIds(nextSeen);
    setDisliked(nextDisliked);
    setCurrentClip(nextClip);
  }

  function handleReset() {
    const empty = new Set<string>();
    const emptyDisliked = new Set<TopicId>();
    setUserPos({ x: 0, y: 0 });
    setPath([{ x: 0, y: 0 }]);
    setHistory([]);
    setSeenIds(empty);
    setDisliked(emptyDisliked);
    setCurrentClip(pickNextClip({ x: 0, y: 0 }, empty, 0, emptyDisliked));
  }

  function simulatePersona(favorite: TopicId, secondary: TopicId) {
    let pos: Vec2 = { x: 0, y: 0 };
    const nextPath: Vec2[] = [pos];
    const nextHistory: SwipeEvent[] = [];
    const nextSeen = new Set<string>();
    const nextDisliked = new Set<TopicId>();

    for (let step = 0; step < TARGET_SWIPES; step++) {
      const clip = pickNextClip(pos, nextSeen, step, nextDisliked);
      const action: SwipeAction =
        clip.topicId === favorite
          ? "rewatch"
          : clip.topicId === secondary
          ? "watch"
          : "skip";

      pos = updateUserVector(pos, clip.pos, action, step);
      nextSeen.add(clip.id);
      if (action === "skip") nextDisliked.add(clip.topicId);
      else nextDisliked.delete(clip.topicId);

      nextPath.push(pos);
      nextHistory.push({ clip, action, resultingPos: pos });
    }

    setUserPos(pos);
    setPath(nextPath);
    setHistory(nextHistory);
    setSeenIds(nextSeen);
    setDisliked(nextDisliked);
    setCurrentClip(pickNextClip(pos, nextSeen, TARGET_SWIPES, nextDisliked));
  }

  const polylinePoints = path.map((p) => `${toMapX(p.x).toFixed(1)},${toMapY(p.y).toFixed(1)}`).join(" ");
  const progressPct = Math.min(100, (elapsedSec / currentClip.durationSec) * 100);

  return (
    <div className="lab-frame cold-start-frame">
      <div className="lab-topbar">
        <div className="lab-title-cluster">
          <span className="lab-dot" />
          <span className="lab-heading">Live cold-start lab</span>
          <span className="mono-badge">
            Swipe {Math.min(swipeCount, TARGET_SWIPES)} / {TARGET_SWIPES}
            {swipeCount > TARGET_SWIPES ? ` (+${swipeCount - TARGET_SWIPES})` : ""}
          </span>
        </div>

        <div className="persona-row">
          <span className="persona-label">Quick test:</span>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => simulatePersona("coding", "chess")}
          >
            Night-owl coder
          </button>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => simulatePersona("skate", "synth")}
          >
            Skate &amp; beats
          </button>
          <button type="button" className="btn-ghost" onClick={handleReset} disabled={swipeCount === 0}>
            Reset
          </button>
        </div>
      </div>

      <div className="cold-start-grid">
        <div className="phone-column">
          <div className="phone-bezel">
            <div className="phone-status-row">
              <span className="phone-tag" style={{ backgroundColor: clipTopic.color }}>
                {clipTopic.name}
              </span>
              <span className="phone-timer">
                {elapsedSec.toFixed(1)}s / {currentClip.durationSec}s
              </span>
            </div>

            <div className="phone-stage">
              <ClipGraphic topicId={currentClip.topicId} />
              <div className="phone-progress-rail">
                <div
                  className="phone-progress-fill"
                  style={{ width: `${progressPct}%`, backgroundColor: clipTopic.color }}
                />
              </div>
            </div>

            <div className="phone-meta">
              <div className="phone-handle">{currentClip.handle}</div>
              <h3 className="phone-clip-title">{currentClip.title}</h3>
              <div className="phone-coords">
                Clip vector: ({currentClip.pos.x.toFixed(2)}, {currentClip.pos.y.toFixed(2)})
              </div>
            </div>

            <div className="swipe-action-stack">
              <button
                type="button"
                className="swipe-btn swipe-skip"
                onClick={() => handleSwipe("skip")}
              >
                <span>Skip fast (0.4s)</span>
                <span className="swipe-effect">Push away</span>
              </button>
              <button
                type="button"
                className="swipe-btn swipe-watch"
                onClick={() => handleSwipe("watch")}
              >
                <span>Watch full clip</span>
                <span className="swipe-effect">Pull toward</span>
              </button>
              <button
                type="button"
                className="swipe-btn swipe-rewatch"
                onClick={() => handleSwipe("rewatch")}
              >
                <span>Rewatch + Like</span>
                <span className="swipe-effect">Strong pull</span>
              </button>
            </div>
          </div>

          {swipeCount >= TARGET_SWIPES && (
            <div className="profile-verdict">
              <div className="profile-verdict-head">
                <strong>10-swipe profile locked in</strong>
                <span className="mono-inline">
                  ({userPos.x.toFixed(2)}, {userPos.y.toFixed(2)})
                </span>
              </div>
              <p>
                Top guess:{" "}
                <strong style={{ color: TOPIC_MAP[topMatch.topicId].color }}>
                  {TOPIC_MAP[topMatch.topicId].name} ({topMatch.pct}%)
                </strong>{" "}
                followed by{" "}
                <strong>
                  {TOPIC_MAP[topicMatches[1].topicId].name} ({topicMatches[1].pct}%)
                </strong>
                . Keep swiping to pivot your dot, or reset to test another persona.
              </p>
            </div>
          )}
        </div>

        <div className="map-column">
          <div className="map-header-strip">
            <span>2D Taste Vector Space</span>
            <span className="mono-coords">
              Your dot: ({userPos.x.toFixed(2)}, {userPos.y.toFixed(2)})
            </span>
          </div>

          <div className="taste-map-wrap">
            <svg
              viewBox="0 0 460 400"
              className="taste-map-svg"
              role="img"
              aria-label="Interactive 2D taste space plotting user position and video topic clusters"
            >
              <rect x="28" y="22" width="404" height="356" fill="#FAFAF9" stroke="#D6D3D1" strokeWidth="1" />

              {[-0.5, 0, 0.5].map((tick) => (
                <g key={tick}>
                  <line
                    x1={toMapX(tick)}
                    y1={22}
                    x2={toMapX(tick)}
                    y2={378}
                    stroke={tick === 0 ? "#A8A29E" : "#E7E5E4"}
                    strokeWidth={tick === 0 ? 1.2 : 1}
                    strokeDasharray={tick === 0 ? undefined : "3 3"}
                  />
                  <line
                    x1={28}
                    y1={toMapY(tick)}
                    x2={432}
                    y2={toMapY(tick)}
                    stroke={tick === 0 ? "#A8A29E" : "#E7E5E4"}
                    strokeWidth={tick === 0 ? 1.2 : 1}
                    strokeDasharray={tick === 0 ? undefined : "3 3"}
                  />
                </g>
              ))}

              <text x="230" y="14" textAnchor="middle" className="map-axis-label">
                Skill &amp; focus (+Y)
              </text>
              <text x="230" y="394" textAnchor="middle" className="map-axis-label">
                Impulse &amp; chaos (−Y)
              </text>
              <text
                x="14"
                y="200"
                textAnchor="middle"
                transform="rotate(-90 14 200)"
                className="map-axis-label"
              >
                Craft / chill (−X)
              </text>
              <text
                x="446"
                y="200"
                textAnchor="middle"
                transform="rotate(90 446 200)"
                className="map-axis-label"
              >
                Competitive / intense (+X)
              </text>

              {TOPICS.map((topic) => (
                <g key={topic.id}>
                  <circle
                    cx={toMapX(topic.center.x)}
                    cy={toMapY(topic.center.y)}
                    r="38"
                    fill={topic.color}
                    fillOpacity="0.07"
                    stroke={topic.color}
                    strokeOpacity="0.24"
                    strokeWidth="1"
                  />
                  <text
                    x={toMapX(topic.center.x)}
                    y={toMapY(topic.center.y) - 43}
                    textAnchor="middle"
                    fill={topic.color}
                    className="map-cluster-label"
                  >
                    {topic.short}
                  </text>
                </g>
              ))}

              {predictedNext.map((clip) => (
                <line
                  key={`pred-${clip.id}`}
                  x1={toMapX(userPos.x)}
                  y1={toMapY(userPos.y)}
                  x2={toMapX(clip.pos.x)}
                  y2={toMapY(clip.pos.y)}
                  stroke="#2563EB"
                  strokeOpacity="0.35"
                  strokeWidth="1.4"
                  strokeDasharray="3 3"
                />
              ))}

              {CLIPS.map((clip) => {
                const topic = TOPIC_MAP[clip.topicId];
                const isCurrent = clip.id === currentClip.id;
                const isSeen = seenIds.has(clip.id);
                const cx = toMapX(clip.pos.x);
                const cy = toMapY(clip.pos.y);

                return (
                  <g key={clip.id}>
                    {isCurrent && (
                      <circle
                        cx={cx}
                        cy={cy}
                        r="11"
                        fill="none"
                        stroke={topic.color}
                        strokeWidth="2"
                        strokeDasharray="3 2"
                      />
                    )}
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isCurrent ? 5.5 : 4}
                      fill={topic.color}
                      fillOpacity={isSeen ? 0.3 : 0.92}
                      stroke={isCurrent ? "#18181B" : "#FFFFFF"}
                      strokeWidth={isCurrent ? 1.8 : 1}
                    />
                  </g>
                );
              })}

              {path.length > 1 && (
                <polyline
                  points={polylinePoints}
                  fill="none"
                  stroke="#18181B"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeOpacity="0.7"
                />
              )}

              <circle
                cx={toMapX(userPos.x)}
                cy={toMapY(userPos.y)}
                r={uncertaintyRadius}
                fill="#2563EB"
                fillOpacity="0.06"
                stroke="#2563EB"
                strokeWidth="1.5"
                strokeDasharray="5 4"
                style={{ transition: "all 260ms ease" }}
              />

              <circle
                cx={toMapX(userPos.x)}
                cy={toMapY(userPos.y)}
                r="8"
                fill="#18181B"
                stroke="#FFFFFF"
                strokeWidth="2.5"
                style={{ transition: "all 260ms ease" }}
              />
            </svg>
          </div>

          <div className="match-bars">
            <div className="match-bars-head">
              <span>Predicted next-feed mix</span>
              <span>
                {swipeCount === 0
                  ? "Cold start (uncertain)"
                  : `Closest niche: ${TOPIC_MAP[topMatch.topicId].name}`}
              </span>
            </div>
            <div className="match-bar-list">
              {topicMatches.slice(0, 4).map(({ topicId, pct }) => {
                const topic = TOPIC_MAP[topicId];
                return (
                  <div className="match-bar-item" key={topicId}>
                    <span className="match-bar-name">{topic.short}</span>
                    <div className="match-bar-track">
                      <div
                        className="match-bar-fill"
                        style={{ width: `${pct}%`, backgroundColor: topic.color }}
                      />
                    </div>
                    <span className="match-bar-pct">{pct}%</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
