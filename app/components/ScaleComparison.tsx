"use client";

import { Expand, Ruler } from "lucide-react";
import type { ScaleMode } from "../lib/stomach";

type ScaleComparisonProps = {
  mode: ScaleMode;
  onChange: (mode: ScaleMode) => void;
};

export function ScaleComparison({ mode, onChange }: ScaleComparisonProps) {
  return (
    <div className="scale-control" role="group" aria-label="Visualization scale">
      <button
        type="button"
        className={mode === "inspect" ? "scale-option is-active" : "scale-option"}
        onClick={() => onChange("inspect")}
        aria-pressed={mode === "inspect"}
      >
        <Expand size={16} aria-hidden="true" />
        <span>
          <strong>Inspect</strong>
          <small>Magnified anatomy</small>
        </span>
      </button>
      <button
        type="button"
        className={mode === "true-scale" ? "scale-option is-active" : "scale-option"}
        onClick={() => onChange("true-scale")}
        aria-pressed={mode === "true-scale"}
      >
        <Ruler size={16} aria-hidden="true" />
        <span>
          <strong>Relative scale</strong>
          <small>Relative size view</small>
        </span>
      </button>
    </div>
  );
}
