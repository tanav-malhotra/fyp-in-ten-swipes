import { Crosshair } from "lucide-react";
import { BanditLab } from "./components/BanditLab";
import { ColdStartLab } from "./components/ColdStartLab";
import { RabbitHoleLab } from "./components/RabbitHoleLab";
import { SignalWeightLab } from "./components/SignalWeightLab";

export function App() {
  return (
    <div className="editorial-shell">
      <header className="nav-header">
        <div className="nav-inner">
          <div className="nav-brand">
            <span className="crosshair-mark" aria-hidden="true">
              <Crosshair size={18} strokeWidth={2} color="#2563EB" />
            </span>
            <span className="nav-title">Taste Vector Lab</span>
          </div>

          <nav className="nav-links" aria-label="Sections">
            <a href="#cold-start">Cold start</a>
            <a href="#signals">Signals</a>
            <a href="#bandit">Explore vs. exploit</a>
            <a href="#bubble">Rabbit holes</a>
          </nav>
        </div>
      </header>

      <main>
        <section id="cold-start" className="hero-block">
          <div className="reading-col">
            <h1 className="article-title">
              How your &ldquo;For You&rdquo; page reads your mind in 10 swipes
            </h1>
            <p className="article-deck">
              Open a brand-new account and within two minutes your feed knows your weirdest hobbies.
              It isn&apos;t listening through your microphone—it&apos;s plotting your thumb on a map.
            </p>
            <p className="article-lead-note">
              Swipe through 10 clips on the left. Every skip, full watch, and rewatch nudges your
              black <strong>User Dot</strong> across the coordinate space on the right until the
              algorithm locks onto your corner.
            </p>
          </div>

          <div className="spread-col">
            <ColdStartLab />
          </div>
        </section>

        <section id="signals" className="chapter-block">
          <div className="reading-col">
            <h2>1. Why a 5-second pause beats a Like</h2>
            <p>
              Most people assume tapping the heart button is how you train your feed. In practice,
              fewer than one in ten viewers tap Like—so recommendation systems rely heavily on{" "}
              <strong>implicit signals</strong>: how many milliseconds you hesitate before swiping,
              whether a video loops twice, and whether you open the comment section.
            </p>
            <p>
              That creates a classic trap: <strong>hate-watching looks identical to loving a clip</strong>.
              Leave the Like button untouched below, pause for a few seconds on a bait clip, and
              watch what happens to your upcoming feed.
            </p>
          </div>

          <div className="spread-col">
            <SignalWeightLab />
          </div>
        </section>

        <section id="bandit" className="chapter-block">
          <div className="reading-col">
            <h2>2. Why your feed throws weird curveballs at 2 AM</h2>
            <p>
              Once a recommender discovers one topic you reliably watch, why doesn&apos;t it serve
              you that single topic forever? Because of a classic computer-science tradeoff called
              the <strong>multi-armed bandit problem</strong>.
            </p>
            <p>
              If the algorithm only <em>exploits</em> what already worked (0% exploration), it gets
              stuck on your first mildly decent match and never learns what you truly love. Drag the{" "}
              <strong>Explore rate (ε)</strong> slider below from 0% up to 75% to find the sweet
              spot where the system discovers your hidden favorite without turning the feed into
              random noise.
            </p>
          </div>

          <div className="spread-col">
            <BanditLab />
          </div>
        </section>

        <section id="bubble" className="chapter-block">
          <div className="reading-col">
            <h2>3. How watch time builds a rabbit hole—and why escaping is hard</h2>
            <p>
              Not every corner of taste space pulls equally hard. Calm craft clips leave you
              satisfied and ready to close the app; outrage and unresolved drama keep your thumb
              frozen for one more scroll. When a model is graded purely on{" "}
              <strong>short-term watch time</strong>, those sticky corners act like gravity wells.
            </p>
            <p>
              Flip between <strong>Watch Time</strong> and <strong>Satisfaction + Variety</strong>{" "}
              below to watch two simulated users drift through the exact same catalog—then switch to
              the second tab and try steering your own dot back out of a filter bubble in 12 swipes.
            </p>
          </div>

          <div className="spread-col">
            <RabbitHoleLab />
          </div>
        </section>
      </main>

      <footer className="article-footer">
        <div className="reading-col">
          <p>
            Real production feeds use hundreds of hidden dimensions instead of two, yet the core
            geometry is the same: every pause moves your coordinates, exploration hunts for new
            clusters, and whatever metric the platform rewards shapes where you end up.
          </p>
        </div>
      </footer>
    </div>
  );
}
