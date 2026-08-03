"use client";

import { useEffect, useRef, useState } from "react";
import type { HotspotId, ScaleMode, VisualState } from "../lib/stomach";
import type { StomachScene } from "../lib/three/stomach-scene";

const visuallyHidden = {
  position: "absolute",
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: "hidden",
  clip: "rect(0, 0, 0, 0)",
  whiteSpace: "nowrap",
  border: 0,
} as const;

export type StomachViewerProps = {
  state: VisualState;
  mode: ScaleMode;
  autoRotate: boolean;
  reducedMotion: boolean;
  selectedHotspot: HotspotId | null;
  onSelectHotspot: (id: HotspotId | null) => void;
};

export function StomachViewer({
  state,
  mode,
  autoRotate,
  reducedMotion,
  selectedHotspot,
  onSelectHotspot,
}: StomachViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<StomachScene | null>(null);
  const callbackRef = useRef(onSelectHotspot);
  const settingsRef = useRef({ state, mode, autoRotate, reducedMotion, selectedHotspot });
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    callbackRef.current = onSelectHotspot;
  }, [onSelectHotspot]);

  useEffect(() => {
    settingsRef.current = { state, mode, autoRotate, reducedMotion, selectedHotspot };
  }, [state, mode, autoRotate, reducedMotion, selectedHotspot]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let disposed = false;
    let viewer: StomachScene | null = null;

    void import("../lib/three/stomach-scene").then(({ StomachScene }) => {
      if (disposed) return;
      try {
        viewer = new StomachScene({
          canvas,
          onHotspot: (id) => callbackRef.current(id as HotspotId | null),
          onUnavailable: () => setWebglUnavailable(true),
        });
        const settings = settingsRef.current;
        viewer.setState(settings.state.growth, settings.state.outerScale);
        viewer.setMode(settings.mode);
        viewer.setMotion(settings.autoRotate, settings.reducedMotion);
        viewer.selectHotspot(settings.selectedHotspot);
        sceneRef.current = viewer;
      } catch {
        queueMicrotask(() => setWebglUnavailable(true));
      }
    });

    return () => {
      disposed = true;
      if (viewer) {
        viewer.dispose();
        sceneRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    sceneRef.current?.setState(state.growth, state.outerScale);
  }, [state]);

  useEffect(() => sceneRef.current?.setMode(mode), [mode]);
  useEffect(
    () => sceneRef.current?.setMotion(autoRotate, reducedMotion),
    [autoRotate, reducedMotion],
  );
  useEffect(
    () => sceneRef.current?.selectHotspot(selectedHotspot),
    [selectedHotspot],
  );

  return (
    <div
      className="stomach-viewer"
      role="group"
      aria-label="Interactive three-dimensional infant stomach"
      style={{ position: "absolute", inset: 0 }}
    >
      {webglUnavailable ? (
        <div className="stomach-viewer__fallback" role="status">
          <strong>3D view unavailable</strong>
          <span>You can still explore every anatomical region with the controls below.</span>
        </div>
      ) : (
        <canvas
          ref={canvasRef}
          className="stomach-viewer__canvas"
          style={{ display: "block", width: "100%", height: "100%" }}
          aria-label="Interactive rotatable three-dimensional stomach model"
          aria-describedby="stomach-viewer-instructions"
          role="application"
          tabIndex={0}
        />
      )}

      <p id="stomach-viewer-instructions" style={visuallyHidden}>
        Drag to rotate and scroll to zoom. When the model is focused, use the arrow
        keys to rotate, plus and minus to zoom, and R to reset the camera.
      </p>
    </div>
  );
}
