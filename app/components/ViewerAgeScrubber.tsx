"use client";

import { Pause, Play } from "lucide-react";
import { useId } from "react";
import { clampDay, formatAge } from "../lib/stomach";

export type ViewerAgeScrubberProps = {
  day: number;
  playing: boolean;
  reducedMotion: boolean;
  onDayChange: (day: number) => void;
  onPlayingChange: (playing: boolean) => void;
  className?: string;
};

export function ViewerAgeScrubber({
  day,
  playing,
  reducedMotion,
  onDayChange,
  onPlayingChange,
  className,
}: ViewerAgeScrubberProps) {
  const inputId = useId();
  const boundedDay = clampDay(day);
  const age = formatAge(boundedDay);

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "PageUp" && event.key !== "PageDown") return;

    event.preventDefault();
    onDayChange(clampDay(boundedDay + (event.key === "PageUp" ? 7 : -7)));
  }

  return (
    <div className={["viewer-age-scrubber", className].filter(Boolean).join(" ")}>
      <div className="viewer-age-scrubber__panel">
        <div className="viewer-age-scrubber__heading">
          <label htmlFor={inputId}>Age</label>
          <output htmlFor={inputId} aria-live="polite">
            {age}
          </output>
        </div>

        <input
          id={inputId}
          className="viewer-age-scrubber__range"
          type="range"
          min={1}
          max={183}
          step={1}
          value={boundedDay}
          onChange={(event) => onDayChange(Number(event.currentTarget.value))}
          onKeyDown={onKeyDown}
          aria-label="Age shown in the 3D viewer"
          aria-valuetext={`${age}, Day ${boundedDay} of 183`}
        />

        <div className="viewer-age-scrubber__endpoints" aria-hidden="true">
          <span>Day 1</span>
          <span>6 months</span>
        </div>
      </div>

      <button
        className="viewer-age-scrubber__play"
        type="button"
        onClick={() => onPlayingChange(!playing)}
        disabled={reducedMotion}
        aria-label={
          reducedMotion
            ? "Timeline playback disabled because reduced motion is enabled"
            : playing
              ? "Pause timeline"
              : "Play timeline"
        }
        aria-pressed={playing}
      >
        {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
      </button>

      <style>{`
        .viewer-age-scrubber {
          box-sizing: border-box;
          width: min(560px, 100%);
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .viewer-age-scrubber__panel {
          min-width: 0;
          flex: 1;
          padding: 10px 14px 9px;
          border: 1px solid rgba(123, 40, 59, 0.12);
          border-radius: 14px;
          color: #59494b;
          background: rgba(255, 250, 244, 0.88);
          box-shadow: 0 5px 18px rgba(64, 24, 31, 0.09);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
        }

        .viewer-age-scrubber__play {
          width: 48px;
          height: 48px;
          flex: 0 0 48px;
          display: grid;
          place-items: center;
          padding: 0;
          border: 1px solid rgba(123, 40, 59, 0.2);
          border-radius: 14px;
          color: #fffaf4;
          background: #7b283b;
          box-shadow: 0 5px 18px rgba(64, 24, 31, 0.16);
          cursor: pointer;
        }

        .viewer-age-scrubber__play:disabled {
          color: #6d5e60;
          background: #e2d7cf;
          cursor: not-allowed;
        }

        .viewer-age-scrubber__play:focus-visible {
          outline: 2px solid #7b283b;
          outline-offset: 3px;
        }

        .viewer-age-scrubber__heading,
        .viewer-age-scrubber__endpoints {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
        }

        .viewer-age-scrubber__heading {
          margin-bottom: 4px;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        .viewer-age-scrubber__heading output {
          color: #7b283b;
          font-size: 12px;
          letter-spacing: 0;
          text-transform: none;
        }

        .viewer-age-scrubber__range {
          display: block;
          width: 100%;
          height: 24px;
          margin: 0;
          appearance: none;
          -webkit-appearance: none;
          cursor: pointer;
          background: transparent;
        }

        .viewer-age-scrubber__range::-webkit-slider-runnable-track {
          height: 3px;
          border-radius: 99px;
          background: rgba(123, 40, 59, 0.22);
        }

        .viewer-age-scrubber__range::-webkit-slider-thumb {
          width: 18px;
          height: 18px;
          margin-top: -7.5px;
          border: 3px solid #fffaf4;
          border-radius: 50%;
          appearance: none;
          -webkit-appearance: none;
          background: #7b283b;
          box-shadow: 0 2px 7px rgba(64, 24, 31, 0.3);
        }

        .viewer-age-scrubber__range::-moz-range-track {
          height: 3px;
          border: 0;
          border-radius: 99px;
          background: rgba(123, 40, 59, 0.22);
        }

        .viewer-age-scrubber__range::-moz-range-thumb {
          width: 10px;
          height: 10px;
          border: 3px solid #fffaf4;
          border-radius: 50%;
          background: #7b283b;
          box-shadow: 0 2px 7px rgba(64, 24, 31, 0.3);
        }

        .viewer-age-scrubber__range:focus-visible {
          outline: 2px solid #7b283b;
          outline-offset: 3px;
          border-radius: 4px;
        }

        .viewer-age-scrubber__endpoints {
          margin-top: 1px;
          color: #766767;
          font-size: 9px;
          font-weight: 600;
        }

        @media (max-width: 540px) {
          .viewer-age-scrubber {
            width: 100%;
          }

          .viewer-age-scrubber__play {
            width: 44px;
            height: 44px;
            flex-basis: 44px;
          }
        }
      `}</style>
    </div>
  );
}
