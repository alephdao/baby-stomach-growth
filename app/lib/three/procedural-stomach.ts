import * as THREE from "three";

export const HOTSPOT_LABELS = {
  cardia: "Cardia",
  fundus: "Fundus",
  body: "Body",
  antrum: "Antrum",
  pylorus: "Pylorus",
} as const;

export type SceneHotspot = keyof typeof HOTSPOT_LABELS;

type Ring = {
  point: THREE.Vector3;
  radiusX: number;
  radiusZ: number;
};

const BASE_RINGS: Ring[] = [
  { point: new THREE.Vector3(0.02, 1.72, 0), radiusX: 0.075, radiusZ: 0.07 },
  { point: new THREE.Vector3(-0.04, 1.5, 0), radiusX: 0.16, radiusZ: 0.14 },
  { point: new THREE.Vector3(-0.32, 1.27, 0), radiusX: 0.55, radiusZ: 0.44 },
  { point: new THREE.Vector3(-0.55, 0.9, 0), radiusX: 0.75, radiusZ: 0.57 },
  { point: new THREE.Vector3(-0.58, 0.4, 0), radiusX: 0.78, radiusZ: 0.59 },
  { point: new THREE.Vector3(-0.5, -0.13, 0), radiusX: 0.71, radiusZ: 0.55 },
  { point: new THREE.Vector3(-0.28, -0.61, 0), radiusX: 0.55, radiusZ: 0.44 },
  { point: new THREE.Vector3(0.12, -0.9, 0), radiusX: 0.39, radiusZ: 0.34 },
  { point: new THREE.Vector3(0.55, -0.83, 0), radiusX: 0.31, radiusZ: 0.28 },
  { point: new THREE.Vector3(0.86, -0.62, 0), radiusX: 0.25, radiusZ: 0.22 },
  { point: new THREE.Vector3(1.12, -0.46, 0), radiusX: 0.17, radiusZ: 0.15 },
  { point: new THREE.Vector3(1.31, -0.43, 0), radiusX: 0.075, radiusZ: 0.07 },
];

const HOTSPOT_POSITIONS: Record<SceneHotspot, THREE.Vector3> = {
  cardia: new THREE.Vector3(0.1, 1.43, 0.2),
  fundus: new THREE.Vector3(-1.02, 1.05, 0.31),
  body: new THREE.Vector3(-1.02, 0.12, 0.38),
  antrum: new THREE.Vector3(0.38, -0.96, 0.27),
  pylorus: new THREE.Vector3(1.23, -0.45, 0.13),
};

function deformPoint(target: THREE.Vector3, growth: number): THREE.Vector3 {
  const boundedGrowth = THREE.MathUtils.clamp(growth, 0, 1);
  const maturity = boundedGrowth;

  // The early stomach is rendered slightly rounder and more horizontal. As the
  // age control advances, the fundus deepens and the antrum lengthens subtly.
  target.x *= THREE.MathUtils.lerp(0.92, 1, maturity);
  target.y *= THREE.MathUtils.lerp(0.93, 1, maturity);
  target.z *= THREE.MathUtils.lerp(0.9, 1, maturity);

  const fundusWeight = THREE.MathUtils.smoothstep(-target.x, 0.25, 1.1)
    * THREE.MathUtils.smoothstep(target.y, 0.2, 1.25);
  target.x -= fundusWeight * maturity * 0.08;
  target.y += fundusWeight * maturity * 0.045;

  const curvatureWeight = THREE.MathUtils.smoothstep(-target.x, 0.35, 1.15)
    * (1 - THREE.MathUtils.smoothstep(target.y, 0.75, 1.4));
  target.x -= curvatureWeight * maturity * 0.045;

  const antrumWeight = THREE.MathUtils.smoothstep(target.x, 0.05, 1.25)
    * (1 - THREE.MathUtils.smoothstep(target.y, -0.35, 0.25));
  target.x += antrumWeight * maturity * 0.075;
  target.y += antrumWeight * maturity * 0.025;
  return target;
}

export function createStomachGeometry(): THREE.BufferGeometry {
  const radialSegments = 36;
  const tubularSegments = 48;
  const vertices: number[] = [];
  const indices: number[] = [];
  const curve = new THREE.CatmullRomCurve3(
    BASE_RINGS.map((ring) => ring.point),
    false,
    "centripetal",
  );
  const frames = curve.computeFrenetFrames(tubularSegments, false);

  for (let ringIndex = 0; ringIndex <= tubularSegments; ringIndex += 1) {
    const t = ringIndex / tubularSegments;
    const point = curve.getPoint(t);
    const sourcePosition = t * (BASE_RINGS.length - 1);
    const sourceIndex = Math.min(Math.floor(sourcePosition), BASE_RINGS.length - 2);
    const mix = sourcePosition - sourceIndex;
    const radiusX = THREE.MathUtils.lerp(
      BASE_RINGS[sourceIndex].radiusX,
      BASE_RINGS[sourceIndex + 1].radiusX,
      mix,
    );
    const radiusZ = THREE.MathUtils.lerp(
      BASE_RINGS[sourceIndex].radiusZ,
      BASE_RINGS[sourceIndex + 1].radiusZ,
      mix,
    );
    for (let segment = 0; segment < radialSegments; segment += 1) {
      const angle = (segment / radialSegments) * Math.PI * 2;
      const organic = 1 + Math.sin(angle * 3 + point.y) * 0.018;
      const vertex = point
        .clone()
        .addScaledVector(frames.normals[ringIndex], Math.cos(angle) * radiusX * organic)
        .addScaledVector(frames.binormals[ringIndex], Math.sin(angle) * radiusZ * organic);
      vertices.push(vertex.x, vertex.y, vertex.z);
    }
  }

  const startCenter = vertices.length / 3;
  vertices.push(0.04, 1.8, 0);
  const endCenter = vertices.length / 3;
  vertices.push(1.4, -0.41, 0);

  for (let segment = 0; segment < radialSegments; segment += 1) {
    const next = (segment + 1) % radialSegments;
    indices.push(startCenter, next, segment);
    const lastRing = tubularSegments * radialSegments;
    indices.push(endCenter, lastRing + segment, lastRing + next);
  }

  for (let ring = 0; ring < tubularSegments; ring += 1) {
    for (let segment = 0; segment < radialSegments; segment += 1) {
      const next = (segment + 1) % radialSegments;
      const currentRing = ring * radialSegments;
      const nextRing = (ring + 1) * radialSegments;
      indices.push(
        currentRing + segment,
        nextRing + segment,
        currentRing + next,
        currentRing + next,
        nextRing + segment,
        nextRing + next,
      );
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  geometry.userData.basePositions = Float32Array.from(vertices);
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

export function applyStomachShape(geometry: THREE.BufferGeometry, growth: number) {
  const position = geometry.getAttribute("position") as THREE.BufferAttribute;
  const base = geometry.userData.basePositions as Float32Array;
  const point = new THREE.Vector3();
  for (let index = 0; index < position.count; index += 1) {
    point.fromArray(base, index * 3);
    deformPoint(point, growth);
    position.setXYZ(index, point.x, point.y, point.z);
  }
  position.needsUpdate = true;
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
}

export function getHotspotPosition(id: SceneHotspot, growth: number): THREE.Vector3 {
  return deformPoint(HOTSPOT_POSITIONS[id].clone(), growth);
}

export function createHotspot(
  id: SceneHotspot,
): THREE.Mesh<THREE.SphereGeometry, THREE.MeshStandardMaterial> {
  const marker = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 20, 16),
    new THREE.MeshStandardMaterial({
      color: 0xfff4e5,
      emissive: 0xff8b62,
      emissiveIntensity: 0.65,
      roughness: 0.3,
      metalness: 0.05,
    }),
  );
  marker.name = `hotspot:${id}`;
  marker.position.copy(getHotspotPosition(id, 0));
  marker.userData.hotspotId = id;
  return marker;
}

export function setHotspotSelected(marker: THREE.Mesh, selected: boolean) {
  marker.scale.setScalar(selected ? 1.55 : 1);
  const material = marker.material as THREE.MeshStandardMaterial;
  material.emissiveIntensity = selected ? 1.5 : 0.65;
}
