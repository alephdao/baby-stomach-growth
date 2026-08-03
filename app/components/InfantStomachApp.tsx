"use client";

import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  BookOpen,
  CircleDot,
  Droplets,
  HeartPulse,
  Layers3,
  ShieldCheck,
  Sparkles,
  Weight,
} from "lucide-react";
import { clampDay, getDailyStomachFacts, getVisualState, HOTSPOTS } from "../lib/stomach";
import type { HotspotId, ScaleMode } from "../lib/stomach";
import { EvidencePanel } from "./EvidencePanel";
import { ScaleComparison } from "./ScaleComparison";
import { ViewerAgeScrubber } from "./ViewerAgeScrubber";

const StomachViewer = lazy(() =>
  import("./StomachViewer").then((module) => ({ default: module.StomachViewer })),
);

export function InfantStomachApp() {
  const [day, setDay] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [mode, setMode] = useState<ScaleMode>("inspect");
  const [selectedHotspot, setSelectedHotspot] = useState<HotspotId | null>("body");
  const [evidenceOpen, setEvidenceOpen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const state = useMemo(() => getVisualState(day), [day]);
  const facts = useMemo(() => getDailyStomachFacts(day), [day]);
  const activeHotspot = HOTSPOTS.find((hotspot) => hotspot.id === selectedHotspot) ?? null;

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedMotion(media.matches);
      if (media.matches) setPlaying(false);
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const interval = window.setInterval(() => {
      setDay((current) => {
        if (current >= 183) {
          setPlaying(false);
          return 183;
        }
        return clampDay(current + 1);
      });
    }, 140);
    return () => window.clearInterval(interval);
  }, [playing]);

  function changeDay(nextDay: number) {
    setPlaying(false);
    setDay(clampDay(nextDay));
  }

  return (
    <main className="app-shell">
      <header className="site-header">
        <a className="brand" href="#explorer" aria-label="Infant Stomach Explorer home">
          <span className="brand__mark"><HeartPulse size={18} aria-hidden="true" /></span>
          <span><strong>Little Atlas</strong><small>Infant Stomach Explorer</small></span>
        </a>
        <nav aria-label="Page navigation">
          <a href="#explorer">Explore</a>
          <button type="button" className="header-source" onClick={() => setEvidenceOpen(true)}>
            <BookOpen size={15} aria-hidden="true" /> Sources
          </button>
        </nav>
      </header>

      <section className="intro" id="explorer">
        <div className="intro__copy">
          <div className="intro__kicker"><Sparkles size={14} aria-hidden="true" /> An interactive growth atlas</div>
          <h1>A tiny stomach,<br /><em>changing every day.</em></h1>
          <p>
            Explore a representative infant stomach from the first feed through six months—and see why anatomy, intake, and feeding guidance are not the same thing.
          </p>
          <span className="derived-tag">Illustrative daily view · not individually measured</span>
          <a className="intro__jump" href="#viewer-age">
            Begin at Day 1 <ArrowDown size={16} aria-hidden="true" />
          </a>
        </div>
        <div className="intro__note" role="note" aria-label="Scope note">
          <span>01–183</span>
          <p>One procedural model follows milestone keyframes, with weekly data checkpoints for review.</p>
        </div>
      </section>

      <section className="explorer-grid" aria-label="Interactive infant stomach visualization">
        <div className="viewer-column">
          <div className="viewer-toolbar">
            <div className="viewer-status">
              <span className="status-dot" />
              <span>{mode === "inspect" ? "Magnified for inspection" : "Relative size view"}</span>
            </div>
            <ScaleComparison mode={mode} onChange={setMode} />
          </div>

          <div className="viewer-stage">
            <Suspense
              fallback={(
                <div className="stomach-viewer__fallback" role="status">
                  <strong>Preparing the interactive model</strong>
                  <span>The age controls and evidence remain available while it loads.</span>
                </div>
              )}
            >
              <StomachViewer
                state={state}
                mode={mode}
                autoRotate={!reducedMotion && !selectedHotspot}
                reducedMotion={reducedMotion}
                selectedHotspot={selectedHotspot}
                onSelectHotspot={setSelectedHotspot}
              />
            </Suspense>
            <div className="viewer-stage__age" aria-hidden="true">
              <span>{String(day).padStart(3, "0")}</span>
              <small>day</small>
            </div>
            <div className="viewer-stage__controls" id="viewer-age">
              <div className="viewer-stage__instruction">Drag to rotate · Scroll to zoom</div>
              <ViewerAgeScrubber
                day={day}
                playing={playing}
                reducedMotion={reducedMotion}
                onDayChange={changeDay}
                onPlayingChange={(nextPlaying) => setPlaying(reducedMotion ? false : nextPlaying)}
              />
            </div>
          </div>
        </div>

        <aside className="facts-column" aria-label={`Details for ${state.ageLabel}`}>
          <div className="age-heading">
            <p className="eyebrow">Now exploring</p>
            <h2>{state.ageLabel}</h2>
            <span className={state.derived ? "derived-tag" : "derived-tag is-anchor"}>
              {state.derived ? "Illustrative interpolation" : "Reference milestone"}
            </span>
          </div>

          <section className="key-facts" aria-labelledby="key-facts-title">
            <h3 id="key-facts-title">Key facts</h3>
            <p className="visually-hidden" aria-live="polite" aria-atomic="true">
              {playing
                ? ""
                : `${state.ageLabel}: ${day === 1 ? "approximate birth capacity" : "approximate volume proxy"} ${facts.capacity.displayValue}; stomach-wall mass ${facts.tissueWeight.displayValue}; closest fruit ${facts.analogy.displayValue}.`}
            </p>
            <dl className="key-facts__list">
              <div className="key-fact-row">
                <dt><span className="key-fact-row__icon"><Droplets size={17} aria-hidden="true" /></span><span>{day === 1 ? "Approx. birth capacity" : "Approx. volume proxy"}<sup>*</sup></span></dt>
                <dd>
                  <strong>{facts.capacity.displayValue}</strong>
                  <span className="modeled-reference">Modeled reference</span>
                  <small>{facts.capacity.caveat}</small>
                </dd>
              </div>
              <div className="key-fact-row">
                <dt><span className="key-fact-row__icon"><Weight size={17} aria-hidden="true" /></span><span>Stomach-wall mass</span></dt>
                <dd>
                  <strong>{facts.tissueWeight.displayValue}</strong>
                  <span className="modeled-reference">Modeled reference</span>
                  <small>{facts.tissueWeight.caveat}</small>
                </dd>
              </div>
              <div className="key-fact-row">
                <dt><span className="key-fact-row__icon"><CircleDot size={17} aria-hidden="true" /></span><span>Closest fruit</span></dt>
                <dd>
                  <strong>{facts.analogy.displayValue}</strong>
                  <small>{facts.analogy.disclaimer}</small>
                </dd>
              </div>
            </dl>
          </section>

          <div className="anatomy-card">
            <div className="anatomy-card__head">
              <div><p className="eyebrow">Anatomy</p><h3>Explore the landmarks</h3></div>
              <Layers3 size={19} aria-hidden="true" />
            </div>
            <div className="hotspot-list" role="group" aria-label="Stomach anatomy hotspots">
              {HOTSPOTS.map((hotspot, index) => (
                <button
                  type="button"
                  key={hotspot.id}
                  className={selectedHotspot === hotspot.id ? "hotspot-button is-active" : "hotspot-button"}
                  onClick={() => setSelectedHotspot(selectedHotspot === hotspot.id ? null : hotspot.id)}
                  aria-pressed={selectedHotspot === hotspot.id}
                >
                  <span>{String(index + 1).padStart(2, "0")}</span>{hotspot.label}
                </button>
              ))}
            </div>
            {activeHotspot && (
              <div className="hotspot-callout" role="status">
                <strong>{activeHotspot.label}</strong>
                <p>{activeHotspot.description}</p>
              </div>
            )}
          </div>

          <button type="button" className="evidence-button" onClick={() => setEvidenceOpen(true)}>
            <BookOpen size={18} aria-hidden="true" />
            <span><strong>Open the evidence guide</strong><small>See what is measured, guided, or illustrative</small></span>
            <span aria-hidden="true">↗</span>
          </button>
          <p className="evidence-review-note">Educational illustration—not personalized feeding advice.</p>
        </aside>
      </section>

      <footer className="site-footer">
        <div className="footer-disclaimer">
          <ShieldCheck size={19} aria-hidden="true" />
          <p><strong>Educational visualization only.</strong> It does not tell you how much a particular baby should eat and is not medical advice or a feeding calculator.</p>
        </div>
        <p className="footer-meta">Representative healthy-term infant · Day 1–183 · No personalized guidance</p>
      </footer>

      <EvidencePanel open={evidenceOpen} state={state} onClose={() => setEvidenceOpen(false)} />
    </main>
  );
}
