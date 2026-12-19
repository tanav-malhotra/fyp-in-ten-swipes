export type TopicId =
  | "skate"
  | "chess"
  | "coding"
  | "synth"
  | "cooking"
  | "cats"
  | "drama";

export interface Vec2 {
  x: number;
  y: number;
}

export interface Topic {
  id: TopicId;
  name: string;
  short: string;
  color: string;
  tint: string;
  center: Vec2;
  stickiness: number;
  satisfaction: number;
}

export interface Clip {
  id: string;
  topicId: TopicId;
  title: string;
  handle: string;
  durationSec: number;
  pos: Vec2;
  arousal: number;
}

export const TOPICS: Topic[] = [
  {
    id: "skate",
    name: "Skate & BMX",
    short: "Skate",
    color: "#EA580C",
    tint: "#FFEDD5",
    center: { x: -0.66, y: 0.62 },
    stickiness: 0.62,
    satisfaction: 0.84,
  },
  {
    id: "chess",
    name: "Speed Chess",
    short: "Chess",
    color: "#2563EB",
    tint: "#DBEAFE",
    center: { x: 0.64, y: 0.66 },
    stickiness: 0.68,
    satisfaction: 0.88,
  },
  {
    id: "coding",
    name: "Coding & Builds",
    short: "Coding",
    color: "#0F766E",
    tint: "#CCFBF1",
    center: { x: 0.72, y: 0.06 },
    stickiness: 0.64,
    satisfaction: 0.9,
  },
  {
    id: "synth",
    name: "Synth & Beats",
    short: "Synth",
    color: "#7C3AED",
    tint: "#EDE9FE",
    center: { x: -0.74, y: 0.04 },
    stickiness: 0.6,
    satisfaction: 0.92,
  },
  {
    id: "cooking",
    name: "Late-Night Cooking",
    short: "Cooking",
    color: "#CA8A04",
    tint: "#FEF3C7",
    center: { x: -0.58, y: -0.58 },
    stickiness: 0.66,
    satisfaction: 0.85,
  },
  {
    id: "cats",
    name: "Chaotic Cats",
    short: "Cats",
    color: "#16A34A",
    tint: "#DCFCE7",
    center: { x: 0.02, y: -0.68 },
    stickiness: 0.72,
    satisfaction: 0.78,
  },
  {
    id: "drama",
    name: "Internet Drama",
    short: "Drama",
    color: "#E11D48",
    tint: "#FFE4E6",
    center: { x: 0.72, y: -0.66 },
    stickiness: 0.95,
    satisfaction: 0.28,
  },
];

export const TOPIC_MAP: Record<TopicId, Topic> = Object.fromEntries(
  TOPICS.map((t) => [t.id, t])
) as Record<TopicId, Topic>;

export const CLIPS: Clip[] = [
  { id: "sk-1", topicId: "skate", title: "Cleanest 7-stair kickflip after 42 tries", handle: "@curbside.milo", durationSec: 8, pos: { x: -0.74, y: 0.68 }, arousal: 0.55 },
  { id: "sk-2", topicId: "skate", title: "Waxing a school ledge at golden hour", handle: "@decktape", durationSec: 6, pos: { x: -0.58, y: 0.55 }, arousal: 0.45 },
  { id: "sk-3", topicId: "skate", title: "Slow-mo tre flip physics explained in 10s", handle: "@flatground.lab", durationSec: 10, pos: { x: -0.66, y: 0.74 }, arousal: 0.5 },
  { id: "sk-4", topicId: "skate", title: "BMX barspin over a broken parking gate", handle: "@spokeline", durationSec: 7, pos: { x: -0.54, y: 0.46 }, arousal: 0.66 },
  { id: "sk-5", topicId: "skate", title: "Building a mini kicker ramp for $18", handle: "@plywood.kids", durationSec: 9, pos: { x: -0.78, y: 0.52 }, arousal: 0.48 },

  { id: "ch-1", topicId: "chess", title: "Sacrificing the queen with 0.8s left on the clock", handle: "@bullet.2100", durationSec: 9, pos: { x: 0.74, y: 0.72 }, arousal: 0.74 },
  { id: "ch-2", topicId: "chess", title: "The 5-move opening trap everyone falls for", handle: "@gambit.daily", durationSec: 11, pos: { x: 0.56, y: 0.66 }, arousal: 0.52 },
  { id: "ch-3", topicId: "chess", title: "Blindfold mate-in-3 puzzle from 1962", handle: "@endgame.notes", durationSec: 12, pos: { x: 0.66, y: 0.78 }, arousal: 0.44 },
  { id: "ch-4", topicId: "chess", title: "Grandmaster reacts to a 400-Elo stalemate", handle: "@checkmate.club", durationSec: 8, pos: { x: 0.54, y: 0.52 }, arousal: 0.62 },
  { id: "ch-5", topicId: "chess", title: "Why knight forks break human pattern vision", handle: "@boardgeometry", durationSec: 10, pos: { x: 0.72, y: 0.56 }, arousal: 0.46 },

  { id: "co-1", topicId: "coding", title: "Running Doom on a $4 microcontroller screen", handle: "@solder.loop", durationSec: 10, pos: { x: 0.78, y: 0.14 }, arousal: 0.56 },
  { id: "co-2", topicId: "coding", title: "Replacing 200 lines of CSS with one math trick", handle: "@pixel.kernel", durationSec: 8, pos: { x: 0.64, y: 0.18 }, arousal: 0.44 },
  { id: "co-3", topicId: "coding", title: "Debugging a race condition at 1:40 AM", handle: "@stacktrace.kid", durationSec: 7, pos: { x: 0.68, y: -0.06 }, arousal: 0.6 },
  { id: "co-4", topicId: "coding", title: "I built a mechanical keypad from junk switches", handle: "@pcb.bench", durationSec: 11, pos: { x: 0.82, y: 0.02 }, arousal: 0.48 },
  { id: "co-5", topicId: "coding", title: "Visualizing A* pathfinding in 30 lines of JS", handle: "@algo.sketch", durationSec: 9, pos: { x: 0.6, y: 0.04 }, arousal: 0.42 },

  { id: "sy-1", topicId: "synth", title: "Sampling a microwave beep into a lo-fi beat", handle: "@tape.patch", durationSec: 9, pos: { x: -0.78, y: 0.12 }, arousal: 0.44 },
  { id: "sy-2", topicId: "synth", title: "How Daft Punk stacked this 1997 bassline", handle: "@osc.studio", durationSec: 11, pos: { x: -0.66, y: 0.14 }, arousal: 0.48 },
  { id: "sy-3", topicId: "synth", title: "Pocket synth jam on an empty midnight train", handle: "@chord.drift", durationSec: 8, pos: { x: -0.82, y: -0.06 }, arousal: 0.36 },
  { id: "sy-4", topicId: "synth", title: "Turning rain sounds into drum percussion", handle: "@foley.beats", durationSec: 10, pos: { x: -0.68, y: -0.08 }, arousal: 0.42 },
  { id: "sy-5", topicId: "synth", title: "One chord progression that instantly sounds nostalgic", handle: "@keys.theory", durationSec: 9, pos: { x: -0.6, y: 0.04 }, arousal: 0.4 },

  { id: "ck-1", topicId: "cooking", title: "Crispy chili-garlic ramen in 6 minutes flat", handle: "@pan.midnight", durationSec: 8, pos: { x: -0.64, y: -0.54 }, arousal: 0.56 },
  { id: "ck-2", topicId: "cooking", title: "Why restaurant fried rice tastes smoky (wok hei)", handle: "@castiron.kid", durationSec: 11, pos: { x: -0.5, y: -0.46 }, arousal: 0.48 },
  { id: "ck-3", topicId: "cooking", title: "Zero-effort brown butter chocolate chip cookie", handle: "@late.whisk", durationSec: 7, pos: { x: -0.7, y: -0.66 }, arousal: 0.52 },
  { id: "ck-4", topicId: "cooking", title: "Slicing an onion like a line cook in 12 seconds", handle: "@knife.prep", durationSec: 6, pos: { x: -0.48, y: -0.62 }, arousal: 0.5 },
  { id: "ck-5", topicId: "cooking", title: "Rating $2 convenience store snacks with butter", handle: "@snack.bench", durationSec: 9, pos: { x: -0.58, y: -0.72 }, arousal: 0.6 },

  { id: "ct-1", topicId: "cats", title: "Orange cat miscalculates a 10-inch jump", handle: "@onebraincell", durationSec: 5, pos: { x: 0.08, y: -0.72 }, arousal: 0.64 },
  { id: "ct-2", topicId: "cats", title: "Cat discovers its own shadow at 3 AM", handle: "@meow.telemetry", durationSec: 6, pos: { x: -0.08, y: -0.64 }, arousal: 0.58 },
  { id: "ct-3", topicId: "cats", title: "Why cats freeze when you put tape on the floor", handle: "@whisker.science", durationSec: 9, pos: { x: -0.02, y: -0.54 }, arousal: 0.5 },
  { id: "ct-4", topicId: "cats", title: "Kitten fiercely defends an empty Amazon box", handle: "@cardboard.king", durationSec: 6, pos: { x: 0.14, y: -0.66 }, arousal: 0.62 },
  { id: "ct-5", topicId: "cats", title: "Caught knocking my water glass off in slow motion", handle: "@gravity.cat", durationSec: 5, pos: { x: 0.02, y: -0.78 }, arousal: 0.68 },

  { id: "dr-1", topicId: "drama", title: "You won't believe what this streamer deleted at 2 AM", handle: "@tea.dispatch", durationSec: 12, pos: { x: 0.78, y: -0.72 }, arousal: 0.94 },
  { id: "dr-2", topicId: "drama", title: "Wait till the end — customer refuses to leave the booth", handle: "@receipts.live", durationSec: 13, pos: { x: 0.66, y: -0.64 }, arousal: 0.92 },
  { id: "dr-3", topicId: "drama", title: "This viral apology video just got exposed in 4K", handle: "@callout.hq", durationSec: 11, pos: { x: 0.84, y: -0.58 }, arousal: 0.96 },
  { id: "dr-4", topicId: "drama", title: "Part 4 of the group chat leak everyone is arguing over", handle: "@drama.radar", durationSec: 14, pos: { x: 0.74, y: -0.8 }, arousal: 0.98 },
  { id: "dr-5", topicId: "drama", title: "Unpopular opinion that makes the comments furious", handle: "@hot.take.bot", durationSec: 10, pos: { x: 0.6, y: -0.74 }, arousal: 0.9 },
];
