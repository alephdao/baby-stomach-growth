import assert from "node:assert/strict";
import { access, readFile, readdir } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);

async function source(path) {
  return readFile(new URL(path, root), "utf8");
}

test("replaces the starter with the Infant Stomach Explorer product", async () => {
  const [page, layout, app] = await Promise.all([
    source("app/page.tsx"),
    source("app/layout.tsx"),
    source("app/components/InfantStomachApp.tsx"),
  ]);

  assert.match(page, /InfantStomachApp/);
  assert.doesNotMatch(page, /SkeletonPreview|codex-preview/);
  assert.match(layout, /Infant Stomach Explorer/);
  assert.match(layout, /Day 1 to Month 6/);
  assert.match(app, /Day 1–183/);
  assert.match(app, /Educational visualization only/);
  assert.match(app, /not medical advice or a feeding calculator/);
  assert.match(app, /Illustrative interpolation/);

  await assert.rejects(access(new URL("app/_sites-preview", root)));
});

test("ships a single procedural viewer and no daily image or model map", async () => {
  const [viewer, scene, geometry, evidence] = await Promise.all([
    source("app/components/StomachViewer.tsx"),
    source("app/lib/three/stomach-scene.ts"),
    source("app/lib/three/procedural-stomach.ts"),
    source("app/lib/stomach/evidence.ts"),
  ]);

  assert.match(viewer, /StomachScene/);
  assert.match(scene, /createStomachGeometry/);
  assert.match(geometry, /BufferGeometry/);
  assert.doesNotMatch(`${viewer}\n${scene}\n${geometry}\n${evidence}`, /day-[0-9]{3}\.(?:png|webp|glb)/i);
  assert.doesNotMatch(`${viewer}\n${scene}\n${geometry}\n${evidence}`, /models\/day-/i);
  assert.match(evidence, /length: 26/);
  assert.match(evidence, /kind: "data-checkpoint"/);
});

test("bundles only the 27 allowed weekly renderer stills", async () => {
  const files = (await readdir(new URL("public/weekly-stills", root)))
    .filter((file) => file.endsWith(".png"))
    .sort();
  const expected = [1, ...Array.from({ length: 26 }, (_, index) => (index + 1) * 7)]
    .map((day, week) => `infant-stomach-d${String(day).padStart(3, "0")}-w${String(week).padStart(2, "0")}.png`);

  assert.deepEqual(files, expected);
  assert.equal(files.length, 27);
});

test("keeps anatomy, feeding evidence, and analogy visibly distinct", async () => {
  const [data, panel, app] = await Promise.all([
    source("app/lib/stomach/evidence.ts"),
    source("app/components/EvidencePanel.tsx"),
    source("app/components/InfantStomachApp.tsx"),
  ]);

  assert.match(data, /"anatomy-research"/);
  assert.match(data, /"observed-intake"/);
  assert.match(data, /"feeding-guidance"/);
  assert.match(data, /"illustrative-analogy"/);
  assert.match(panel, /Daily modeled references/);
  assert.match(panel, /not the same thing as maximum stomach capacity/);
  assert.match(app, /Approx\. birth capacity/);
  assert.match(app, /Modeled reference/);
  assert.match(app, /Approx\. volume proxy/);
  assert.match(app, /facts\.capacity\.caveat/);
  assert.match(app, /facts\.analogy\.disclaimer/);
});
