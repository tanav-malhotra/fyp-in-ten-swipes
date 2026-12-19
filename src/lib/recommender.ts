import { Clip, CLIPS, TOPIC_MAP, TopicId, TOPICS, Vec2 } from "./catalog";

export type SwipeAction = "skip" | "watch" | "rewatch";

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function dist(a: Vec2, b: Vec2): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function updateUserVector(user: Vec2, clip: Vec2, action: SwipeAction, swipeIndex: number): Vec2 {
  const learningScale = Math.max(0.45, 1 - swipeIndex * 0.045);

  if (action === "skip") {
    const dx = user.x - clip.x;
    const dy = user.y - clip.y;
    const len = Math.max(0.25, Math.hypot(dx, dy));
    const push = 0.14 * learningScale;
    return {
      x: clamp(user.x + (dx / len) * push, -0.94, 0.94),
      y: clamp(user.y + (dy / len) * push, -0.94, 0.94),
    };
  }

  const pull = (action === "rewatch" ? 0.58 : 0.34) * learningScale;
  return {
    x: clamp(user.x + (clip.x - user.x) * pull, -0.94, 0.94),
    y: clamp(user.y + (clip.y - user.y) * pull, -0.94, 0.94),
  };
}

export function rankTopicMatches(user: Vec2, sharpness = 2.6): { topicId: TopicId; pct: number }[] {
  const weights = TOPICS.map((t) => {
    const d = dist(user, t.center);
    return { topicId: t.id, raw: Math.exp(-d * sharpness) };
  });
  const total = weights.reduce((acc, w) => acc + w.raw, 0);
  return weights
    .map((w) => ({
      topicId: w.topicId,
      pct: Math.round((w.raw / total) * 100),
    }))
    .sort((a, b) => b.pct - a.pct);
}

export function pickNextClip(
  user: Vec2,
  seenIds: Set<string>,
  swipeCount: number,
  dislikedTopics: Set<TopicId>
): Clip {
  const unseen = CLIPS.filter((c) => !seenIds.has(c.id));
  const pool = unseen.length > 0 ? unseen : CLIPS;

  if (swipeCount === 0) {
    return pool.find((c) => c.topicId === "cooking") ?? pool[0];
  }
  if (swipeCount === 1) {
    const candidates = pool.filter((c) => c.topicId === "chess");
    if (candidates.length > 0) return candidates[0];
  }
  if (swipeCount === 2) {
    const candidates = pool.filter((c) => c.topicId === "skate");
    if (candidates.length > 0) return candidates[0];
  }
  if (swipeCount === 3) {
    const candidates = pool.filter((c) => c.topicId === "coding");
    if (candidates.length > 0) return candidates[0];
  }

  const exploreProbe = swipeCount === 6;
  const scored = pool.map((clip) => {
    const d = dist(user, clip.pos);
    const penalty = dislikedTopics.has(clip.topicId) ? 0.45 : 0;
    const score = exploreProbe ? Math.abs(d - 0.85) + penalty : d + penalty;
    return { clip, score };
  });

  scored.sort((a, b) => a.score - b.score);
  return scored[0].clip;
}

export function getTopPredictedClips(user: Vec2, seenIds: Set<string>, count = 3): Clip[] {
  return [...CLIPS]
    .filter((c) => !seenIds.has(c.id))
    .sort((a, b) => dist(user, a.pos) - dist(user, b.pos))
    .slice(0, count);
}

export interface SignalWeights {
  watchSec: number;
  rewatch: number;
  comment: number;
  like: number;
  skipPenalty: number;
}

export interface SignalScenario {
  watchSec: number;
  rewatched: boolean;
  angryComment: boolean;
  liked: boolean;
}

export function computeSignalMix(
  weights: SignalWeights,
  scenario: SignalScenario
): {
  dramaScore: number;
  likeEquivalent: number;
  nextFeedMix: { topicId: TopicId; pct: number }[];
} {
  const dramaSignal =
    scenario.watchSec * weights.watchSec +
    (scenario.rewatched ? weights.rewatch : 0) +
    (scenario.angryComment ? weights.comment : 0) +
    (scenario.liked ? weights.like : 0);

  const baselineCooking = 4.2 * weights.watchSec + weights.like;
  const baselineCats = 3.6 * weights.watchSec + weights.like;
  const baselineOther = 2.4 * weights.watchSec;

  const dramaPull = Math.max(0.25, dramaSignal * 1.15);
  const total = baselineCooking + baselineCats + baselineOther + dramaPull;

  const mix: { topicId: TopicId; pct: number }[] = [
    { topicId: "drama", pct: Math.round((dramaPull / total) * 100) },
    { topicId: "cooking", pct: Math.round((baselineCooking / total) * 100) },
    { topicId: "cats", pct: Math.round((baselineCats / total) * 100) },
    { topicId: "synth", pct: Math.round((baselineOther / total) * 100) },
  ];

  const sum = mix.reduce((acc, item) => acc + item.pct, 0);
  if (sum !== 100) {
    mix[1].pct += 100 - sum;
  }

  const likeEquivalent = weights.like > 0 ? Math.round((dramaSignal / weights.like) * 10) / 10 : 0;

  return {
    dramaScore: Math.round(dramaSignal * 10) / 10,
    likeEquivalent,
    nextFeedMix: mix,
  };
}

export interface BanditStep {
  index: number;
  topicId: TopicId;
  wasExplore: boolean;
  reward: number;
}

export interface BanditResult {
  steps: BanditStep[];
  foundHiddenGemAt: number | null;
  avgReward: number;
  uniqueTopics: number;
  burnoutPct: number;
}

const HIDDEN_PREFS: Record<TopicId, number> = {
  synth: 9.6,
  cooking: 6.3,
  cats: 4.8,
  skate: 3.4,
  chess: 2.9,
  coding: 3.1,
  drama: 4.0,
};

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function simulateBanditSession(epsilonPct: number, seed: number): BanditResult {
  const rng = createSeededRng(seed);
  const epsilon = epsilonPct / 100;
  const counts: Record<TopicId, number> = {
    skate: 0,
    chess: 0,
    coding: 0,
    synth: 0,
    cooking: 1,
    cats: 0,
    drama: 0,
  };
  const means: Record<TopicId, number> = {
    skate: 0,
    chess: 0,
    coding: 0,
    synth: 0,
    cooking: 6.4,
    cats: 0,
    drama: 0,
  };

  const steps: BanditStep[] = [];
  let streakTopic: TopicId | null = null;
  let streakLen = 0;
  let foundHiddenGemAt: number | null = null;
  let burnoutSteps = 0;
  let rewardSum = 0;

  for (let i = 0; i < 60; i++) {
    const shouldExplore = rng() < epsilon;
    let chosen: TopicId;

    if (shouldExplore) {
      const idx = Math.floor(rng() * TOPICS.length);
      chosen = TOPICS[idx].id;
    } else {
      let bestTopic: TopicId = "cooking";
      let bestScore = -1;
      for (const topic of TOPICS) {
        const s = means[topic.id];
        if (s > bestScore) {
          bestScore = s;
          bestTopic = topic.id;
        }
      }
      chosen = bestTopic;
    }

    if (chosen === streakTopic) {
      streakLen++;
    } else {
      streakTopic = chosen;
      streakLen = 1;
    }

    const fatiguePenalty = streakLen >= 4 ? Math.min(3.8, (streakLen - 3) * 0.65) : 0;
    if (fatiguePenalty >= 1.2) burnoutSteps++;

    const noise = (rng() - 0.5) * 1.1;
    const reward = clamp(HIDDEN_PREFS[chosen] - fatiguePenalty + noise, 0.5, 10);

    counts[chosen]++;
    means[chosen] = means[chosen] + (reward - means[chosen]) / counts[chosen];

    if (chosen === "synth" && foundHiddenGemAt === null) {
      foundHiddenGemAt = i + 1;
    }

    rewardSum += reward;
    steps.push({
      index: i,
      topicId: chosen,
      wasExplore: shouldExplore,
      reward: Math.round(reward * 10) / 10,
    });
  }

  return {
    steps,
    foundHiddenGemAt,
    avgReward: Math.round((rewardSum / steps.length) * 10) / 10,
    uniqueTopics: new Set(steps.map((s) => s.topicId)).size,
    burnoutPct: Math.round((burnoutSteps / steps.length) * 100),
  };
}

export type GoalMode = "watchtime" | "satisfaction";

export interface FieldSimResult {
  path: Vec2[];
  feedHistory: TopicId[];
  dramaSharePct: number;
  diversityScore: number;
  avgSatisfaction: number;
}

export function simulateRabbitHole(mode: GoalMode, seed: number): FieldSimResult {
  const rng = createSeededRng(seed);
  let pos: Vec2 = { x: 0.08, y: -0.05 };
  const path: Vec2[] = [pos];
  const feedHistory: TopicId[] = [];
  let satSum = 0;

  for (let i = 0; i < 24; i++) {
    const scored = TOPICS.map((t) => {
      const proximity = Math.max(0.05, 1.8 - dist(pos, t.center));
      const recentCount = feedHistory.slice(-4).filter((id) => id === t.id).length;
      if (mode === "watchtime") {
        const pull = proximity * (0.65 + t.stickiness * 1.65) + (t.id === "drama" ? 0.55 : 0);
        return { topic: t, weight: Math.max(0.02, pull + (rng() - 0.5) * 0.28) };
      }
      const noveltyBoost = recentCount === 0 ? 0.55 : -0.35 * recentCount;
      const pull = proximity * (0.7 + t.satisfaction * 1.1) + noveltyBoost;
      return { topic: t, weight: Math.max(0.05, pull + (rng() - 0.5) * 0.35) };
    });

    scored.sort((a, b) => b.weight - a.weight);
    const chosen = scored[0].topic;
    feedHistory.push(chosen.id);
    satSum += chosen.satisfaction;

    const stepRate = mode === "watchtime" ? 0.24 * chosen.stickiness : 0.22;
    pos = {
      x: clamp(pos.x + (chosen.center.x - pos.x) * stepRate + (rng() - 0.5) * 0.06, -0.9, 0.9),
      y: clamp(pos.y + (chosen.center.y - pos.y) * stepRate + (rng() - 0.5) * 0.06, -0.9, 0.9),
    };
    path.push(pos);
  }

  const dramaCount = feedHistory.filter((id) => id === "drama").length;
  const uniqueTopics = new Set(feedHistory.slice(-12)).size;

  return {
    path,
    feedHistory,
    dramaSharePct: Math.round((dramaCount / feedHistory.length) * 100),
    diversityScore: Math.round((uniqueTopics / TOPICS.length) * 100),
    avgSatisfaction: Math.round((satSum / feedHistory.length) * 100),
  };
}

export function pickEscapeClip(pos: Vec2, seenIds: Set<string>, step: number): Clip {
  const pool = CLIPS.filter((c) => !seenIds.has(c.id));
  const candidates = pool.length > 0 ? pool : CLIPS;

  if (step % 3 === 1) {
    const nonDrama = candidates
      .filter((c) => c.topicId !== "drama")
      .sort((a, b) => dist(pos, a.pos) - dist(pos, b.pos));
    if (nonDrama.length > 0) return nonDrama[0];
  }

  const sorted = [...candidates].sort((a, b) => {
    const aBias = a.topicId === "drama" ? -0.32 : 0;
    const bBias = b.topicId === "drama" ? -0.32 : 0;
    return dist(pos, a.pos) + aBias - (dist(pos, b.pos) + bBias);
  });
  return sorted[0];
}

export function applyEscapeAction(pos: Vec2, clip: Clip, action: SwipeAction): Vec2 {
  const topic = TOPIC_MAP[clip.topicId];
  if (action === "skip") {
    const dx = pos.x - clip.pos.x;
    const dy = pos.y - clip.pos.y;
    const len = Math.max(0.2, Math.hypot(dx, dy));
    const push = clip.topicId === "drama" ? 0.14 : 0.08;
    return {
      x: clamp(pos.x + (dx / len) * push, -0.92, 0.92),
      y: clamp(pos.y + (dy / len) * push, -0.92, 0.92),
    };
  }
  const pull = action === "rewatch" ? 0.44 * topic.stickiness : 0.28 * topic.stickiness;
  return {
    x: clamp(pos.x + (clip.pos.x - pos.x) * pull, -0.92, 0.92),
    y: clamp(pos.y + (clip.pos.y - pos.y) * pull, -0.92, 0.92),
  };
}
