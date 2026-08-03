import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  applyStomachShape,
  createHotspot,
  createStomachGeometry,
  getHotspotPosition,
  HOTSPOT_LABELS,
  SceneHotspot,
  setHotspotSelected,
} from "./procedural-stomach";

function createLabelTexture(label: string): THREE.CanvasTexture {
  const labelCanvas = document.createElement("canvas");
  labelCanvas.width = 512;
  labelCanvas.height = 144;
  const context = labelCanvas.getContext("2d");
  if (context) {
    context.fillStyle = "rgba(46, 28, 50, 0.94)";
    context.beginPath();
    context.roundRect(6, 6, 500, 132, 42);
    context.fill();
    context.strokeStyle = "rgba(255, 212, 184, 0.9)";
    context.lineWidth = 5;
    context.stroke();
    context.fillStyle = "#fff8f0";
    context.font = "600 54px system-ui, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(label, 256, 73);
  }
  const texture = new THREE.CanvasTexture(labelCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  return texture;
}

export type ViewerOptions = {
  canvas: HTMLCanvasElement;
  onHotspot: (id: SceneHotspot | null) => void;
  onUnavailable: () => void;
};

export class StomachScene {
  private readonly canvas: HTMLCanvasElement;
  private readonly onHotspot: ViewerOptions["onHotspot"];
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  private readonly controls: OrbitControls;
  private readonly root = new THREE.Group();
  private readonly stomach: THREE.Mesh;
  private readonly markers: THREE.Mesh[] = [];
  private readonly callout = new THREE.Group();
  private readonly calloutHalo: THREE.Mesh;
  private readonly calloutLeader: THREE.Line;
  private readonly calloutLabel: THREE.Sprite;
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2();
  private frame = 0;
  private animating = false;
  private settleFrames = 0;
  private visible = true;
  private autoRotate = false;
  private reducedMotion = false;
  private growth = 0;
  private outerScale = 0.58;
  private mode: "inspect" | "true-scale" = "inspect";
  private selectedHotspot: SceneHotspot | null = null;
  private labelHotspot: SceneHotspot | null = null;
  private labelTexture?: THREE.CanvasTexture;
  private resizeObserver?: ResizeObserver;

  constructor({ canvas, onHotspot, onUnavailable }: ViewerOptions) {
    this.canvas = canvas;
    this.onHotspot = onHotspot;

    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      onUnavailable();
      throw new Error("WebGL is unavailable");
    }

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.localClippingEnabled = true;
    this.scene.background = null;
    this.camera.position.set(0, 0.05, 6.1);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.075;
    this.controls.enablePan = false;
    this.controls.minDistance = 3.6;
    this.controls.maxDistance = 9;
    this.controls.target.set(0, 0.12, 0);
    this.controls.saveState();
    this.controls.addEventListener("change", this.requestRender);
    this.controls.addEventListener("start", this.startAnimating);
    this.controls.addEventListener("end", this.stopAnimating);

    const geometry = createStomachGeometry();
    const material = new THREE.MeshPhysicalMaterial({
      color: 0xd76c64,
      roughness: 0.55,
      metalness: 0,
      clearcoat: 0.22,
      clearcoatRoughness: 0.65,
      side: THREE.DoubleSide,
    });
    this.stomach = new THREE.Mesh(geometry, material);
    this.stomach.rotation.y = -0.12;
    this.stomach.castShadow = false;
    this.root.add(this.stomach);

    for (const id of Object.keys(HOTSPOT_LABELS) as SceneHotspot[]) {
      const marker = createHotspot(id);
      this.markers.push(marker);
      this.root.add(marker);
    }

    this.calloutHalo = new THREE.Mesh(
      new THREE.TorusGeometry(0.15, 0.018, 12, 40),
      new THREE.MeshBasicMaterial({
        color: 0xffd0b0,
        depthTest: false,
        transparent: true,
        opacity: 0.95,
      }),
    );
    this.calloutHalo.renderOrder = 10;
    this.calloutLeader = new THREE.Line(
      new THREE.BufferGeometry(),
      new THREE.LineBasicMaterial({ color: 0xffd0b0, depthTest: false }),
    );
    this.calloutLeader.renderOrder = 10;
    this.calloutLabel = new THREE.Sprite(
      new THREE.SpriteMaterial({ transparent: true, depthTest: false }),
    );
    this.calloutLabel.scale.set(1.18, 0.33, 1);
    this.calloutLabel.renderOrder = 11;
    this.callout.add(this.calloutHalo, this.calloutLeader, this.calloutLabel);
    this.callout.visible = false;
    this.root.add(this.callout);

    this.scene.add(this.root);
    this.scene.add(new THREE.HemisphereLight(0xfff3e5, 0x34253f, 2.2));
    const key = new THREE.DirectionalLight(0xffffff, 4.2);
    key.position.set(-2.8, 4.5, 4.8);
    this.scene.add(key);
    const rim = new THREE.DirectionalLight(0xd9b8ff, 2.1);
    rim.position.set(4, 0.5, -2.5);
    this.scene.add(rim);

    canvas.addEventListener("pointerup", this.handlePointer);
    canvas.addEventListener("pointerdown", this.handlePointerFocus);
    canvas.addEventListener("keydown", this.handleKeyDown);
    document.addEventListener("visibilitychange", this.handleVisibility);
    this.resizeObserver = new ResizeObserver(this.resize);
    this.resizeObserver.observe(canvas.parentElement ?? canvas);
    this.resize();
  }

  setState(growth: number, outerScale: number) {
    this.growth = THREE.MathUtils.clamp(growth, 0, 1);
    this.outerScale = THREE.MathUtils.clamp(outerScale, 0.45, 1.1);
    this.applyTransform();
  }

  setMode(mode: "inspect" | "true-scale") {
    this.mode = mode;
    this.applyTransform();
  }

  setMotion(autoRotate: boolean, reducedMotion: boolean) {
    this.autoRotate = autoRotate;
    this.reducedMotion = reducedMotion;
    this.controls.autoRotate = autoRotate && !reducedMotion;
    this.controls.autoRotateSpeed = 0.75;
    if (this.controls.autoRotate) this.startAnimating();
    else this.stopAnimating();
  }

  selectHotspot(selected: string | null) {
    this.selectedHotspot = selected && selected in HOTSPOT_LABELS
      ? selected as SceneHotspot
      : null;
    for (const marker of this.markers) {
      setHotspotSelected(marker, marker.userData.hotspotId === this.selectedHotspot);
    }
    this.updateCallout();
    this.requestRender();
  }

  dispose() {
    cancelAnimationFrame(this.frame);
    this.resizeObserver?.disconnect();
    document.removeEventListener("visibilitychange", this.handleVisibility);
    this.canvas.removeEventListener("pointerup", this.handlePointer);
    this.canvas.removeEventListener("pointerdown", this.handlePointerFocus);
    this.canvas.removeEventListener("keydown", this.handleKeyDown);
    this.controls.removeEventListener("change", this.requestRender);
    this.controls.removeEventListener("start", this.startAnimating);
    this.controls.removeEventListener("end", this.stopAnimating);
    this.controls.dispose();
    this.labelTexture?.dispose();
    this.calloutLeader.geometry.dispose();
    (this.calloutLeader.material as THREE.Material).dispose();
    (this.calloutLabel.material as THREE.Material).dispose();
    this.scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      object.geometry.dispose();
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      materials.forEach((material) => material.dispose());
    });
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }

  private applyTransform() {
    applyStomachShape(this.stomach.geometry, this.growth);
    for (const marker of this.markers) {
      marker.position.copy(getHotspotPosition(marker.userData.hotspotId as SceneHotspot, this.growth));
    }
    const anatomyGrowth = this.mode === "true-scale" ? this.outerScale : 0.86 + this.growth * 0.14;
    this.root.scale.set(
      anatomyGrowth * (0.92 + this.growth * 0.08),
      anatomyGrowth,
      anatomyGrowth * (0.94 + this.growth * 0.06),
    );
    this.updateCallout();
    this.requestRender();
  }

  private updateCallout() {
    const selected = this.selectedHotspot;
    this.callout.visible = selected !== null;
    if (!selected) return;

    const markerPosition = getHotspotPosition(selected, this.growth);
    const compactCanvas = this.canvas.clientWidth < 560;
    const labelDirection = compactCanvas
      ? 1
      : selected === "fundus" || selected === "body"
        ? -1
        : 1;
    this.calloutLabel.scale.set(compactCanvas ? 0.92 : 1.18, compactCanvas ? 0.28 : 0.33, 1);
    const labelPosition = markerPosition.clone().add(
      new THREE.Vector3(0.72 * labelDirection, selected === "antrum" ? -0.35 : 0.36, 0.08),
    );
    this.calloutHalo.position.copy(markerPosition);
    this.calloutLabel.position.copy(labelPosition);
    this.calloutLeader.geometry.dispose();
    this.calloutLeader.geometry = new THREE.BufferGeometry().setFromPoints([
      markerPosition,
      labelPosition.clone().add(new THREE.Vector3(-0.42 * labelDirection, 0, 0)),
    ]);

    if (this.labelHotspot !== selected) {
      this.labelTexture?.dispose();
      this.labelTexture = createLabelTexture(HOTSPOT_LABELS[selected]);
      const labelMaterial = this.calloutLabel.material as THREE.SpriteMaterial;
      labelMaterial.map = this.labelTexture;
      labelMaterial.needsUpdate = true;
      this.labelHotspot = selected;
    }
  }

  private handlePointer = (event: PointerEvent) => {
    const bounds = this.canvas.getBoundingClientRect();
    this.pointer.set(
      ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
      -((event.clientY - bounds.top) / bounds.height) * 2 + 1,
    );
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hit = this.raycaster.intersectObjects(this.markers, false)[0];
    this.onHotspot((hit?.object.userData.hotspotId as SceneHotspot | undefined) ?? null);
  };

  private handlePointerFocus = () => {
    this.canvas.focus({ preventScroll: true });
  };

  private handleKeyDown = (event: KeyboardEvent) => {
    const key = event.key.toLowerCase();
    if (!["arrowleft", "arrowright", "arrowup", "arrowdown", "+", "=", "-", "_", "r"].includes(key)) {
      return;
    }
    event.preventDefault();
    if (key === "r") {
      this.controls.reset();
      this.requestRender();
      return;
    }

    const offset = this.camera.position.clone().sub(this.controls.target);
    const spherical = new THREE.Spherical().setFromVector3(offset);
    const rotationStep = Math.PI / 18;
    if (key === "arrowleft") spherical.theta -= rotationStep;
    if (key === "arrowright") spherical.theta += rotationStep;
    if (key === "arrowup") spherical.phi -= rotationStep;
    if (key === "arrowdown") spherical.phi += rotationStep;
    if (key === "+" || key === "=") spherical.radius *= 0.9;
    if (key === "-" || key === "_") spherical.radius *= 1.1;
    spherical.phi = THREE.MathUtils.clamp(spherical.phi, 0.2, Math.PI - 0.2);
    spherical.radius = THREE.MathUtils.clamp(
      spherical.radius,
      this.controls.minDistance,
      this.controls.maxDistance,
    );
    offset.setFromSpherical(spherical);
    this.camera.position.copy(offset).add(this.controls.target);
    this.camera.lookAt(this.controls.target);
    this.controls.update();
    this.requestRender();
  };

  private handleVisibility = () => {
    this.visible = !document.hidden;
    if (this.visible) {
      this.requestRender();
      if (this.autoRotate && !this.reducedMotion) this.startAnimating();
    } else {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
    }
  };

  private resize = () => {
    const parent = this.canvas.parentElement;
    const width = Math.max(1, parent?.clientWidth ?? this.canvas.clientWidth);
    const height = Math.max(1, parent?.clientHeight ?? this.canvas.clientHeight);
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.updateCallout();
    this.requestRender();
  };

  private startAnimating = () => {
    this.animating = true;
    this.settleFrames = 0;
    this.requestRender();
  };

  private stopAnimating = () => {
    this.animating = this.controls.autoRotate;
    this.settleFrames = this.controls.autoRotate ? 0 : 18;
    this.requestRender();
  };

  private requestRender = () => {
    if (!this.visible || this.frame) return;
    this.frame = requestAnimationFrame(this.render);
  };

  private render = () => {
    this.frame = 0;
    const needsAnimation = this.animating || this.controls.autoRotate || this.settleFrames > 0;
    if (needsAnimation) this.controls.update();
    if (!this.animating && this.settleFrames > 0) this.settleFrames -= 1;
    this.renderer.render(this.scene, this.camera);
    if (needsAnimation && this.visible) this.requestRender();
  };
}
