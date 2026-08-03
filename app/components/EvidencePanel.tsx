"use client";

import { BookOpen, ExternalLink, Info, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { EVIDENCE_SOURCES, getDailyStomachFacts, getEvidencePoint, type VisualState } from "../lib/stomach";

type EvidencePanelProps = {
  open: boolean;
  state: VisualState;
  onClose: () => void;
};

export function EvidencePanel({ open, state, onClose }: EvidencePanelProps) {
  const panelRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const returnFocusTo = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const panel = panelRef.current;
    const focusableSelector = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab" || !panel) return;

      const focusable = Array.from(panel.querySelectorAll<HTMLElement>(focusableSelector));
      if (focusable.length === 0) {
        event.preventDefault();
        panel.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!panel.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      returnFocusTo?.focus();
    };
  }, [open]);

  if (!open) return null;

  const evidencePoint = state.evidencePointId ? getEvidencePoint(state.evidencePointId) : undefined;
  const currentSource = EVIDENCE_SOURCES.find(({ id }) => id === state.sourceId);
  const facts = getDailyStomachFacts(state.day);
  const capacitySource = EVIDENCE_SOURCES.find(({ id }) => id === facts.capacity.provenance.sourceId);
  const tissueWeightSource = EVIDENCE_SOURCES.find(({ id }) => id === facts.tissueWeight.provenance.sourceId);

  return (
    <div className="evidence-backdrop" role="presentation" onMouseDown={onClose}>
      <aside
        ref={panelRef}
        className="evidence-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="evidence-title"
        aria-describedby="evidence-summary"
        tabIndex={-1}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="evidence-panel__header">
          <div>
            <p className="eyebrow">How to read this</p>
            <h2 id="evidence-title">Evidence, kept in context</h2>
          </div>
          <button ref={closeButtonRef} className="icon-button" type="button" onClick={onClose} aria-label="Close evidence panel">
            <X size={19} aria-hidden="true" />
          </button>
        </div>

        <div className="evidence-alert" id="evidence-summary">
          <Info size={18} aria-hidden="true" />
          <p>
            <strong>Day {state.day} is {state.derived ? "an illustrative interpolation" : "a reference milestone"}.</strong>{" "}
            Daily states help show a gradual journey; they are not individually measured clinical facts.
          </p>
        </div>

        {(capacitySource || tissueWeightSource) && (
          <div className="evidence-review-note">
            <strong>Modeled daily references:</strong> {capacitySource?.organization ?? "Source-linked feeding-volume evidence"} informs the capacity proxy; {tissueWeightSource?.organization ?? "a source-linked reference model"} informs stomach-wall tissue mass. These are daily approximations, not measurements of an individual baby.
          </div>
        )}

        {currentSource && (
          <div className="evidence-review-note">
            <strong>{evidencePoint?.measureType === "observed-intake-per-feed" ? "Reported intake context:" : "Age-matched research context:"}</strong>{" "}
            {currentSource.organization}. {evidencePoint?.measureType.replaceAll("-", " ")}. This source does not validate the displayed external shape for Day {state.day}.
          </div>
        )}

        <div className="evidence-definitions">
          <article>
            <span>01</span>
            <div><h3>Representative anatomy</h3><p>The shape and relative growth shown in the 3D scene are educational approximations.</p></div>
          </article>
          <article>
            <span>02</span>
            <div><h3>Daily modeled references</h3><p>After birth, the volume row is a formula-feeding proxy—not measured anatomical capacity or a feeding target. Stomach-wall mass is a comparison between reference models, excluding contents and individual variation.</p></div>
          </article>
          <article>
            <span>03</span>
            <div><h3>Volume per feed</h3><p>A reported or guided feeding amount is not the same thing as maximum stomach capacity.</p></div>
          </article>
          <article>
            <span>04</span>
            <div><h3>Everyday analogy</h3><p>Fruit comparisons make scale memorable. A stomach does not literally have a fruit&apos;s shape.</p></div>
          </article>
        </div>

        <div className="evidence-sources">
          <div className="evidence-sources__title"><BookOpen size={17} aria-hidden="true" /><h3>Reading list</h3></div>
          {EVIDENCE_SOURCES.map((source) => (
            <a href={source.url} target="_blank" rel="noreferrer" key={source.id}>
              <span><small>{source.kind.replaceAll("-", " ")}</small><strong>{source.organization}</strong><p>{source.note}</p></span>
              <ExternalLink size={16} aria-hidden="true" />
            </a>
          ))}
        </div>

        <p className="evidence-review-note">
          This prototype has not received formal clinician signoff. Public clinical use requires review by a pediatrician or neonatologist and an infant-feeding specialist.
        </p>
      </aside>
    </div>
  );
}
