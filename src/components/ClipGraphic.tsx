import {
  AudioWaveform,
  Cat,
  ChefHat,
  Crown,
  Flame,
  MessageSquareWarning,
  Terminal,
} from "lucide-react";
import { TopicId, TOPIC_MAP } from "../lib/catalog";

interface ClipGraphicProps {
  topicId: TopicId;
}

const TOPIC_META: Record<
  TopicId,
  {
    tag: string;
    metricLabel: string;
    bars: number[];
  }
> = {
  skate: { tag: "Action / Craft", metricLabel: "Skill axis +0.62", bars: [42, 68, 86, 60, 74, 48] },
  chess: { tag: "Blitz / Strategy", metricLabel: "Focus axis +0.66", bars: [55, 84, 72, 94, 66, 80] },
  coding: { tag: "Build / Systems", metricLabel: "Intensity +0.72", bars: [64, 52, 88, 76, 92, 62] },
  synth: { tag: "Audio / Flow", metricLabel: "Craft axis −0.74", bars: [38, 72, 96, 62, 84, 50] },
  cooking: { tag: "Food / Comfort", metricLabel: "Chill axis −0.58", bars: [48, 64, 58, 78, 52, 70] },
  cats: { tag: "Impulse / Comedy", metricLabel: "Chaos axis −0.68", bars: [78, 44, 92, 56, 86, 64] },
  drama: { tag: "High-Arousal Bait", metricLabel: "Stickiness 95%", bars: [88, 94, 76, 98, 90, 96] },
};

function TopicIcon({ topicId, color }: { topicId: TopicId; color: string }) {
  const props = { size: 42, strokeWidth: 1.75, color };
  switch (topicId) {
    case "skate":
      return <Flame {...props} />;
    case "chess":
      return <Crown {...props} />;
    case "coding":
      return <Terminal {...props} />;
    case "synth":
      return <AudioWaveform {...props} />;
    case "cooking":
      return <ChefHat {...props} />;
    case "cats":
      return <Cat {...props} />;
    case "drama":
      return <MessageSquareWarning {...props} />;
  }
}

export function ClipGraphic({ topicId }: ClipGraphicProps) {
  const topic = TOPIC_MAP[topicId];
  const meta = TOPIC_META[topicId];

  return (
    <div
      className="clip-stage-card"
      style={{
        backgroundImage: `radial-gradient(circle at 78% 22%, ${topic.color}2e, transparent 58%)`,
      }}
    >
      <div className="clip-stage-grid" aria-hidden="true" />
      <div className="clip-stage-top">
        <span className="clip-stage-pill">{meta.tag}</span>
        <span className="clip-stage-metric">{meta.metricLabel}</span>
      </div>

      <div className="clip-stage-center">
        <div
          className="clip-icon-ring"
          style={{
            borderColor: `${topic.color}66`,
            backgroundColor: `${topic.color}1c`,
          }}
        >
          <TopicIcon topicId={topicId} color={topic.color} />
        </div>
      </div>

      <div className="clip-stage-bars" aria-hidden="true">
        {meta.bars.map((height, idx) => (
          <span
            key={idx}
            className="clip-bar"
            style={{
              height: `${height}%`,
              backgroundColor: idx % 2 === 0 ? topic.color : "#71717a",
              animationDelay: `${idx * 110}ms`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
