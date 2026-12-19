# How Your "For You" Page Reads Your Mind in 10 Swipes

An interactive explorable explanation about how short-form recommendation algorithms triangulate your taste in 2D vector space, weight implicit watch-time signals over Likes, balance exploration against exploitation, and create filter bubbles.

## What You Can Play With

1. **Live Cold-Start Lab** — Swipe through 10 clips on a simulated feed card while watching your User Dot drift across a live 2D taste coordinate map and predict your next clips.
2. **Hate-Watch & Signal Weight Simulator** — Adjust watch duration, comments, rewatches, and algorithm weights to see why lingering on a video you dislike outweighs tapping Like.
3. **Explore vs. Exploit Bandit Lab** — Tune the wildcard exploration rate (ε) across 60 simulated swipes and watch the enjoyment curve peak around ~20%.
4. **Rabbit Hole & Escape Challenge** — Compare Watch-Time optimization against Satisfaction + Variety, then try steering your trapped User Dot out of a filter bubble in 12 swipes.

## Run Locally

```bash
npm install
npm run dev
```

## Build for Production

```bash
npm run build
```
