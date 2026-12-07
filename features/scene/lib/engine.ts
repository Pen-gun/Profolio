import {
  Box3,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  EdgesGeometry,
  Fog,
  LineBasicMaterial,
  LineDashedMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  PointsMaterial,
  Raycaster,
  SRGBColorSpace,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Material,
  type Object3D,
} from "three";

import { layers } from "@/features/story/data/layers";
import { getStory } from "@/features/story/lib/story-store";
import { DESKTOP_QUERY, FINE_POINTER_QUERY, REDUCED_QUERY } from "@/features/motion/tokens";
import { drawLabel, LABEL_H, LABEL_W } from "./labels";
import { monoFamily, readPalette, type ScenePalette } from "./theme";

/*
 * The shaft: the strata diagram (features/story/components/strata.tsx) as a place.
 * One slab per layer, stacked top to bottom in story order, and a camera that sinks
 * through them as the story's `depth` goes from -1 (prologue) to the last layer.
 *
 * World units: slabs are W wide, D deep, T thick, SPACING apart. Layer i sits at y = -i * SPACING.
 */
const SPACING = 1.1;
const W = 6.4;
const D = 3;
const T = 0.06;
const FOV = 34;
const TAN = 2 * Math.tan((FOV * Math.PI) / 360);
const LABEL_PLANE_W = W * 0.96;
const LABEL_PLANE_H = (LABEL_PLANE_W * LABEL_H) / LABEL_W;
/** Labels lie on the slabs, foreshortened by the camera's ~20° elevation; this undoes some of it. */
const LABEL_STRETCH = 1.9;
const LAST = layers.length - 1;
const slabY = (i: number) => -i * SPACING;
const UP = new Vector3(0, 1, 0);

/** The packets' path: from above the first slab to below the last. */
const TOP = SPACING * 0.9;
const BOTTOM = slabY(LAST) - SPACING * 1.4;

type SlabState = "neutral" | "visited" | "current" | "ahead";

type Slab = {
  reached: boolean;
  y: number;
  fill: Mesh<PlaneGeometry, MeshBasicMaterial> | null;
  edges: LineSegments<EdgesGeometry, LineBasicMaterial | LineDashedMaterial>;
  label: Mesh<PlaneGeometry, MeshBasicMaterial>;
  texture: CanvasTexture | null;
  /** Name-only label for when the stack is small on screen */
  compact: CanvasTexture | null;
};

type Look = { color: Color; opacity: number };
type SlabLook = { edge: Look; fill: Look; label: Look };

type Pose = { pos: Vector3; target: Vector3; shiftX: number; shiftY: number };

export type StrataSceneHandle = {
  /** Re-read the colour tokens (call after the theme class changes). */
  setTheme: () => void;
  /** Tell a still (reduced-motion) scene that the whole-number layer changed. */
  setLayer: (layer: number) => void;
  /** The layer index under a viewport point, or -1. Each slab owns the space halfway to its neighbours. */
  pick: (clientX: number, clientY: number) => number;
  /** Highlight one slab as the pointer's target (-1 for none). */
  setHover: (layer: number) => void;
  dispose: () => void;
};

export type StrataSceneOptions = {
  /** Called once the first complete frame (labels included) is on screen. */
  onReady?: () => void;
};

/** A point on a sphere around `target`. Elevation and azimuth in radians; azimuth 0 looks straight down -z. */
function orbit(target: Vector3, dist: number, elevation: number, azimuth: number) {
  return new Vector3(
    target.x + Math.sin(azimuth) * Math.cos(elevation) * dist,
    target.y + Math.sin(elevation) * dist,
    target.z + Math.cos(azimuth) * Math.cos(elevation) * dist
  );
}

/** Distance at which a box of `w` x `h` (world units) fills `fw` x `fh` of the viewport. */
function fitDistance(w: number, h: number, fw: number, fh: number, aspect: number) {
  return Math.max(h / (fh * TAN), w / (fw * TAN * aspect));
}

const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i;

/**
 * True for CPU rasterisers (SwiftShader, llvmpipe, Microsoft Basic Render). Chrome falls
 * back to SwiftShader on blocklisted GPUs without flagging a performance caveat, and
 * a full-screen scene there costs more than it gives.
 * Chrome and Safari hide the real name behind WEBGL_debug_renderer_info; Firefox reports it
 * in RENDERER and warns when that extension is requested, so the extension is asked only
 * when RENDERER is the generic "WebKit WebGL".
 */
function isSoftwareRenderer(gl: WebGL2RenderingContext) {
  try {
    let name = String(gl.getParameter(gl.RENDERER) ?? "");
    if (/^webkit webgl$/i.test(name)) {
      const info = gl.getExtension("WEBGL_debug_renderer_info");
      if (info) name = String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL) ?? "");
    }
    return SOFTWARE.test(name);
  } catch {
    return false;
  }
}

/**
 * Returns null when WebGL is unavailable (or software-rendered), so the page simply has no scene.
 * Creates its own canvas inside `container` and removes it on dispose.
 */
export function createStrataScene(container: HTMLElement, options: StrataSceneOptions = {}): StrataSceneHandle | null {
  const canvas = document.createElement("canvas");
  canvas.className = "block h-full w-full opacity-0 transition-opacity duration-700";

  // Ask for the context ourselves: a failed request returns null quietly, whereas
  // three.js logs an error. Software rendering (a blocklisted GPU) counts as failure:
  // a full-screen scene on the CPU would cost more than it gives.
  let gl: WebGL2RenderingContext | null = null;
  try {
    gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
      powerPreference: "default",
      failIfMajorPerformanceCaveat: true,
    });
  } catch {
    gl = null;
  }
  if (!gl) return null;
  if (isSoftwareRenderer(gl)) {
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return null;
  }

  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true });
  } catch {
    return null;
  }
  container.appendChild(canvas);
  renderer.setClearColor(0x000000, 0);

  const media = {
    reduced: window.matchMedia(REDUCED_QUERY),
    desktop: window.matchMedia(DESKTOP_QUERY),
    fine: window.matchMedia(FINE_POINTER_QUERY),
  };
  let reduced = media.reduced.matches;
  let desktop = media.desktop.matches;

  let palette: ScenePalette = readPalette();
  const colors = {
    fg: new Color(palette.foreground),
    accent: new Color(palette.accent),
    border: new Color(palette.border),
    muted: new Color(palette.muted),
    bg: new Color(palette.background),
  };
  function loadPalette() {
    palette = readPalette();
    colors.fg.set(palette.foreground);
    colors.accent.set(palette.accent);
    colors.border.set(palette.border);
    colors.muted.set(palette.muted);
    colors.bg.set(palette.background);
  }

  const scene = new Scene();
  scene.background = null;
  // Fog fades far slabs into the page colour, so the shaft has depth without a dark box
  const fog = new Fog(colors.bg.clone(), 10, 40);
  scene.fog = fog;

  const camera = new PerspectiveCamera(FOV, 1, 0.1, 120);

  /* ---------- slabs ---------- */

  const slabBox = new BoxGeometry(W, T, D);
  const slabEdges = new EdgesGeometry(slabBox);
  slabBox.dispose();
  const fillPlane = new PlaneGeometry(W, D);
  const labelPlane = new PlaneGeometry(LABEL_PLANE_W, LABEL_PLANE_H);
  const geometries: BufferGeometry[] = [slabEdges, fillPlane, labelPlane];

  const slabs: Slab[] = layers.map((layer, i) => {
    const y = slabY(i);

    let fill: Slab["fill"] = null;
    if (layer.reached) {
      fill = new Mesh(
        fillPlane,
        new MeshBasicMaterial({ color: colors.fg.clone(), transparent: true, opacity: 0, depthWrite: false, side: DoubleSide })
      );
      fill.rotation.x = -Math.PI / 2;
      fill.position.y = y + T / 2;
      fill.renderOrder = 1;
      scene.add(fill);
    }

    // The unbuilt layer is a wireframe, dashed like its band in the 2D strata
    const edgeMaterial = layer.reached
      ? new LineBasicMaterial({ color: colors.fg.clone(), transparent: true, opacity: 0 })
      : new LineDashedMaterial({ color: colors.muted.clone(), transparent: true, opacity: 0, dashSize: 0.16, gapSize: 0.11 });
    const edges = new LineSegments(slabEdges, edgeMaterial);
    if (!layer.reached) edges.computeLineDistances();
    edges.position.y = y;
    edges.renderOrder = 3;
    scene.add(edges);

    // The label is printed on the slab's top face, along its front edge. Hung under the edge it
    // filled most of the gap to the next slab and read as that slab's name. Stretched in depth
    // so it still reads at the camera's low angle.
    const label = new Mesh(
      labelPlane,
      new MeshBasicMaterial({ color: colors.fg.clone(), transparent: true, opacity: 0, depthWrite: false, visible: false })
    );
    label.rotation.x = -Math.PI / 2;
    label.scale.y = LABEL_STRETCH;
    label.position.set(0, y + T / 2 + 0.004, D / 2 - 0.12 - (LABEL_PLANE_H * LABEL_STRETCH) / 2);
    label.renderOrder = 2;
    scene.add(label);

    return { reached: layer.reached, y, fill, edges, label, texture: null, compact: null };
  });

  /* ---------- shaft rails: four corner lines the slabs hang between ---------- */

  const railPoints: number[] = [];
  for (const [x, z] of [
    [-W / 2, -D / 2],
    [W / 2, -D / 2],
    [-W / 2, D / 2],
    [W / 2, D / 2],
  ]) {
    railPoints.push(x, TOP, z, x, BOTTOM - 1, z);
  }
  const railGeometry = new BufferGeometry();
  railGeometry.setAttribute("position", new BufferAttribute(new Float32Array(railPoints), 3));
  geometries.push(railGeometry);
  const railMaterial = new LineBasicMaterial({ color: colors.border.clone(), transparent: true, opacity: 0.9 });
  const rails = new LineSegments(railGeometry, railMaterial);
  scene.add(rails);

  /* ---------- packets: requests travelling down the stack, in a few fixed lanes ---------- */

  const count = desktop ? 150 : 70;
  const laneCount = 7;
  // A small seeded generator, so the lanes land in the same places on every visit
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const lanes = Array.from({ length: laneCount }, () => [
    (rand() - 0.5) * W * 0.86,
    // Keep to the back of the slab, away from the labels on the front edge
    -D / 2 + 0.25 + rand() * (D - 0.9),
  ]);
  const positions = new Float32Array(count * 3);
  const tints = new Float32Array(count * 3);
  const speeds = new Float32Array(count);
  for (let p = 0; p < count; p++) {
    const [lx, lz] = lanes[p % laneCount];
    positions[p * 3] = lx + (rand() - 0.5) * 0.05;
    positions[p * 3 + 1] = BOTTOM + rand() * (TOP - BOTTOM);
    positions[p * 3 + 2] = lz + (rand() - 0.5) * 0.05;
    speeds[p] = 0.75 + rand() * 0.5;
  }
  const packetGeometry = new BufferGeometry();
  const positionAttr = new BufferAttribute(positions, 3);
  const tintAttr = new BufferAttribute(tints, 3);
  packetGeometry.setAttribute("position", positionAttr);
  packetGeometry.setAttribute("color", tintAttr);
  geometries.push(packetGeometry);
  const packetMaterial = new PointsMaterial({
    size: 3,
    sizeAttenuation: false,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  });
  const packets = new Points(packetGeometry, packetMaterial);
  packets.renderOrder = 4;
  scene.add(packets);

  /* ---------- looks per state (same rules as the 2D strata) ---------- */

  function targetLook(i: number, state: SlabState, t: number): SlabLook {
    const reached = layers[i].reached;
    const c = colors;
    if (!reached) {
      // Dashed wireframe always; it only takes the accent when the story arrives
      return state === "current"
        ? { edge: { color: c.accent, opacity: 1 }, fill: { color: c.accent, opacity: 0 }, label: { color: c.accent, opacity: 1 } }
        : { edge: { color: c.muted, opacity: 0.75 }, fill: { color: c.fg, opacity: 0 }, label: { color: c.muted, opacity: 0.8 } };
    }
    switch (state) {
      case "current": {
        const pulse = reduced ? 0 : (Math.sin(t * 2.2) + 1) / 2;
        return {
          edge: { color: c.accent, opacity: 1 },
          fill: { color: c.accent, opacity: (palette.dark ? 0.1 : 0.075) + pulse * 0.04 },
          label: { color: c.accent, opacity: 1 },
        };
      }
      case "visited":
        return {
          edge: { color: c.fg, opacity: 0.8 },
          fill: { color: c.fg, opacity: palette.dark ? 0.05 : 0.04 },
          label: { color: c.fg, opacity: 0.8 },
        };
      case "ahead":
        return {
          edge: { color: c.muted, opacity: 0.4 },
          fill: { color: c.fg, opacity: 0.012 },
          label: { color: c.muted, opacity: 0.6 },
        };
      default:
        return {
          edge: { color: c.fg, opacity: 0.85 },
          fill: { color: c.fg, opacity: palette.dark ? 0.045 : 0.035 },
          label: { color: c.fg, opacity: 0.92 },
        };
    }
  }

  /** The slab under the pointer in the prologue: it takes the accent, like a link under the cursor. */
  let hovered = -1;
  function lookOf(i: number, layer: number, t: number): SlabLook {
    const look = targetLook(i, stateOf(i, layer), t);
    if (i !== hovered) return look;
    const c = colors;
    return {
      edge: { color: c.accent, opacity: 1 },
      fill: { color: c.accent, opacity: layers[i].reached ? (palette.dark ? 0.12 : 0.09) : 0 },
      label: { color: c.accent, opacity: 1 },
    };
  }

  function stateOf(i: number, layer: number): SlabState {
    if (layer < 0) return "neutral";
    if (i < layer) return "visited";
    if (i === layer) return "current";
    return "ahead";
  }

  function applyLook(material: { color: Color; opacity: number }, look: Look, k: number) {
    material.color.lerp(look.color, k);
    material.opacity += (look.opacity - material.opacity) * k;
  }

  /* ---------- camera path ---------- */

  let aspect = 1;
  // Middle of the stack, nudged down by half a label so the frame includes the last one
  const prologueTarget = new Vector3(0, slabY(LAST / 2) - 0.35, 0);

  /**
   * Where the stack stands in the prologue, as fractions of the viewport. On desktop it
   * takes the place of the hero's 2D map (`[data-scene-standin]`), measured at scroll 0,
   * and may run on down to the bottom of the screen. Phones: centred and low, faint.
   */
  let box = { cx: 0.5, top: 0.48, fw: 0.82, fh: 0.46 };
  /** Phones: whether the hero has a box for the stack (not in short landscape, where it is hidden). */
  let phoneBox = false;
  function measureFrame() {
    phoneBox = false;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const standin = document.querySelector<HTMLElement>("[data-scene-standin]");
    const rect = standin?.getBoundingClientRect();
    if (!desktop && rect && rect.width > 0 && rect.height > 120) {
      // Phones and tablets: the stack has its own box under the hero's text, and scrolls with it
      box = { cx: (rect.left + rect.width / 2) / vw, top: (rect.top + window.scrollY) / vh, fw: rect.width / vw, fh: rect.height / vh };
      phoneBox = true;
      return;
    }
    if (desktop && rect && rect.width > 0) {
      const top = rect.top + window.scrollY;
      // Down to the screen's bottom edge, or to the hero's solid band if that comes first
      const band = document.querySelector<HTMLElement>("#top .scene-solid")?.getBoundingClientRect();
      const bottom = Math.min(vh - 32, band ? band.top + window.scrollY - 28 : Infinity);
      if (bottom - top > 160) {
        box = { cx: (rect.left + rect.width / 2) / vw, top: top / vh, fw: rect.width / vw, fh: (bottom - top) / vh };
        return;
      }
    }
    box = desktop ? { cx: 0.72, top: 0.5, fw: 0.36, fh: 0.46 } : { cx: 0.5, top: 0.48, fw: 0.82, fh: 0.46 };
  }

  function prologuePose(): Pose {
    const elevation = 0.3;
    const azimuth = -0.38;
    // The stack seen from this angle: its height (plus the last label) and the foreshortened depth
    const h = LAST * SPACING * Math.cos(elevation) + D * Math.sin(elevation) + 0.7;
    const w = W * Math.cos(azimuth) + D * Math.abs(Math.sin(azimuth));
    const dist = fitDistance(w, h, box.fw, box.fh, aspect);
    // Hang it from the top of the frame rather than centring it in a tall box
    const heightOnScreen = h / (dist * TAN);
    const cy = box.top + heightOnScreen / 2;
    return {
      pos: orbit(prologueTarget, dist, elevation, azimuth),
      target: prologueTarget,
      shiftX: box.cx * 2 - 1,
      shiftY: 1 - cy * 2,
    };
  }

  const layerPoses: Pose[] = [];
  function buildPoses() {
    layerPoses.length = 0;
    for (let i = 0; i <= LAST; i++) {
      // Aim at the slab's front edge, label included
      const target = new Vector3(0, slabY(i) - 0.3, 0.7);
      // The current slab fills most of the width. Desktop caps the distance so wide screens
      // stay close; narrower screens back off until the whole slab, labels included, fits,
      // otherwise portrait phones only see giant cropped fragments of the labels.
      const dist = desktop
        ? Math.min(12, Math.max(5.2, fitDistance(W * 1.02, D, 0.78, 0.7, aspect)))
        : Math.min(30, Math.max(5.2, fitDistance(W * 1.06, D, 0.9, 0.7, aspect)));
      // A slight sway between layers so the descent reads as movement, not a lift
      const azimuth = -0.2 + 0.07 * Math.sin(i * 1.3);
      layerPoses.push({ pos: orbit(target, dist, 0.34, azimuth), target, shiftX: 0, shiftY: 0 });
    }
  }

  /**
   * 0 while the stack stands in the hero, 1 once the camera has reached the first layer.
   * Desktop holds while the hero's text is on screen; phones hold longer, because their
   * stack sits under the text and is only scrolled into view a screen later.
   */
  function prologueDive(d: number) {
    const hold = desktop ? 0.3 : 0.55;
    return d >= 0 ? 1 : Math.min(1, Math.max(0, (d + 1 - hold) / (1 - hold)));
  }

  /**
   * Phones: in the prologue the stack is part of the page (in its box under the hero text),
   * so it scrolls with the page. Eased through `follow` (see there), not set every frame.
   */
  function scrollFollow() {
    if (desktop || !phoneBox) return 0;
    return (1 - prologueDive(cameraDepth())) * ((2 * window.scrollY) / window.innerHeight);
  }

  /**
   * Phones and tablets: a chapter card isn't pinned there, so its window onto the shaft
   * slides up the screen while the camera holds its layer mid-screen. The window then showed
   * the slabs above its own (the Network card showing Screen, API, Container). Instead, frame
   * the current slab in the middle of what is visible of that window, between the nav and the
   * card's solid floor, so the slab travels with the card (eased through `follow`, like
   * `scrollFollow`). Desktop pins its cards and keeps the window still: no change there.
   */
  function windowFollow() {
    if (desktop) return 0;
    const dive = prologueDive(cameraDepth());
    if (dive <= 0) return 0;
    const vh = window.innerHeight;
    const navBottom = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
    let widest = 0;
    let centre = vh / 2;
    for (const el of seen) {
      if (el.id === "top") continue;
      const r = el.getBoundingClientRect();
      const floor = el.querySelector(".scene-solid")?.getBoundingClientRect().top ?? r.bottom;
      const top = Math.max(navBottom, r.top);
      const bottom = Math.min(vh, floor);
      if (bottom - top > widest) {
        widest = bottom - top;
        centre = (top + bottom) / 2;
      }
    }
    return widest > 0 ? dive * (1 - (2 * centre) / vh) : 0;
  }

  function poseAt(depth: number, out: Pose) {
    const d = Math.min(LAST, Math.max(-1, depth));
    let a: Pose;
    let b: Pose;
    let f: number;
    if (d < 0) {
      a = prologuePose();
      b = layerPoses[0];
      f = prologueDive(d);
    } else {
      const i = Math.min(LAST - 1, Math.floor(d));
      a = layerPoses[i];
      b = layerPoses[i + 1];
      f = d - i;
    }
    out.pos.lerpVectors(a.pos, b.pos, f);
    out.target.lerpVectors(a.target, b.target, f);
    out.shiftX = a.shiftX + (b.shiftX - a.shiftX) * f;
    out.shiftY = a.shiftY + (b.shiftY - a.shiftY) * f;
  }

  const desired: Pose = { pos: new Vector3(), target: new Vector3(), shiftX: 0, shiftY: 0 };
  const current: Pose = { pos: new Vector3(), target: new Vector3(), shiftX: 0, shiftY: 0 };
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const offset = new Vector3();

  /**
   * Phones: the lens shift that keeps the stack with the page (`scrollFollow` + `windowFollow`),
   * eased rather than set from scrollY every frame. A phone scrolls on the compositor thread,
   * a frame or two ahead of this render loop; matched exactly, the stack landed late and then
   * snapped back into place, which read as position skips under the hero text. Eased, it trails
   * the text by a hair and never jumps. Always 0 on desktop.
   */
  let follow = 0;
  const FOLLOW_RATE = 16;
  const followTarget = () => scrollFollow() + windowFollow();

  function snapCamera() {
    poseAt(cameraDepth(), desired);
    current.pos.copy(desired.pos);
    current.target.copy(desired.target);
    current.shiftX = desired.shiftX;
    current.shiftY = desired.shiftY;
    follow = followTarget();
  }

  /** Reduced motion jumps between whole layers; otherwise the camera follows the continuous depth. */
  function cameraDepth() {
    const story = getStory();
    return reduced ? story.layer : story.depth;
  }

  function placeCamera() {
    offset.subVectors(current.pos, current.target);
    if (pointer.x || pointer.y) {
      // A few degrees of parallax around the target
      offset.applyAxisAngle(UP, -pointer.x * 0.06);
      offset.y += pointer.y * 0.04 * offset.length();
    }
    camera.position.addVectors(current.target, offset);
    camera.lookAt(current.target);
    // Lens shift: moves the picture without turning the camera, so verticals stay vertical
    const e = camera.projectionMatrix.elements;
    e[8] = -current.shiftX;
    e[9] = -(current.shiftY + follow);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();

    const dist = offset.length();
    fog.near = dist * 0.8;
    fog.far = dist * 2.4;
  }

  /* ---------- per frame ---------- */

  let packetBoost = 0;
  let lastOpacity = "";
  let labelsReady = false;

  /** `instant` skips every glide: still frames and reduced motion land on the final state. */
  function update(dt: number, t: number, instant = reduced) {
    const story = getStory();
    const k = instant ? 1 : 1 - Math.exp(-dt * 4.5);
    const kLook = instant ? 1 : 1 - Math.exp(-dt * 6);

    poseAt(cameraDepth(), desired);
    current.pos.lerp(desired.pos, k);
    current.target.lerp(desired.target, k);
    current.shiftX += (desired.shiftX - current.shiftX) * k;
    current.shiftY += (desired.shiftY - current.shiftY) * k;
    follow += (followTarget() - follow) * (instant ? 1 : 1 - Math.exp(-dt * FOLLOW_RATE));

    const kp = instant ? 1 : 1 - Math.exp(-dt * 3);
    pointer.x += (pointer.tx - pointer.x) * kp;
    pointer.y += (pointer.ty - pointer.y) * kp;
    placeCamera();

    fog.color.lerp(colors.bg, kLook);
    railMaterial.color.lerp(colors.border, kLook);

    const layer = story.layer;
    // Narrow desktops see the whole stack small in the prologue: names only until the dive
    const compact = compactLabels(story.depth);
    const labelVis = labelsReady ? 1 : 0;
    for (let i = 0; i < slabs.length; i++) {
      const slab = slabs[i];
      const look = lookOf(i, layer, t);
      applyLook(slab.edges.material, look.edge, kLook);
      if (slab.fill) applyLook(slab.fill.material, look.fill, kLook);
      look.label.opacity *= labelVis;
      const map = compact ? slab.compact : slab.texture;
      if (map && slab.label.material.map !== map) slab.label.material.map = map;
      applyLook(slab.label.material, look.label, kLook);
    }

    // Packets: steady fall, a little faster while the reader scrolls
    if (!reduced) {
      const boost = Math.min(2.5, Math.abs(story.velocity) * 0.08);
      packetBoost += (boost - packetBoost) * (1 - Math.exp(-dt * 4));
    }
    const speed = 0.5 + packetBoost;
    const span = TOP - BOTTOM;
    const curY = layer >= 0 ? slabY(layer) : Infinity;
    for (let p = 0; p < count; p++) {
      let y = positions[p * 3 + 1];
      if (!reduced) {
        y -= speeds[p] * speed * dt;
        if (y < BOTTOM) y += span;
        positions[p * 3 + 1] = y;
      }
      // Brighten for a moment while crossing the current layer
      const near = Math.max(0, 1 - Math.abs(y - curY) / 0.45);
      tints[p * 3] = colors.muted.r + (colors.accent.r - colors.muted.r) * near;
      tints[p * 3 + 1] = colors.muted.g + (colors.accent.g - colors.muted.g) * near;
      tints[p * 3 + 2] = colors.muted.b + (colors.accent.b - colors.muted.b) * near;
    }
    positionAttr.needsUpdate = true;
    tintAttr.needsUpdate = true;

    // Phones keep the stack in its own box under the hero text, at full strength. Without
    // that box (landscape) the text spans the screen, so the scene waits for the first chapter.
    if (labelsReady) {
      const opacity = desktop || phoneBox ? 1 : Math.min(1, Math.max(0, (story.depth + 0.6) / 0.5));
      const value = opacity.toFixed(2);
      if (value !== lastOpacity) {
        canvas.style.opacity = value;
        lastOpacity = value;
      }
    }
  }

  function render() {
    renderer.render(scene, camera);
  }

  /* ---------- sizing ---------- */

  /** Below this width the prologue's stack is too small for the tool lists to be read. */
  const COMPACT_BELOW = 1280;
  function compactLabels(depth: number) {
    return depth < -0.5 && window.innerWidth < COMPACT_BELOW;
  }

  function resize() {
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    desktop = media.desktop.matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, desktop ? 1.75 : 1.25));
    renderer.setSize(width, height, false);
    aspect = width / Math.max(1, height);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    packetMaterial.size = 2.5 * renderer.getPixelRatio();
    measureFrame();
    buildPoses();
  }

  /* ---------- loop: runs only when motion is allowed, the tab is visible and the shaft is on screen ---------- */

  let raf = 0;
  let last = 0;
  let pausedAt = 0;
  let windowOnScreen = true;
  let disposed = false;

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt, now / 1000);
    render();
  };

  function canRun() {
    return !disposed && !reduced && !document.hidden && windowOnScreen;
  }

  function start() {
    if (raf || !canRun()) return;
    // Back after a pause: start where the story is now, not with a long glide
    if (pausedAt && performance.now() - pausedAt > 250) snapCamera();
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    if (!raf) return;
    cancelAnimationFrame(raf);
    raf = 0;
    pausedAt = performance.now();
  }

  /** One finished frame, on demand: reduced motion, and any redraw while the loop is paused. */
  function still() {
    if (disposed) return;
    update(0, performance.now() / 1000, true);
    render();
  }

  function refresh() {
    if (canRun()) start();
    else {
      stop();
      if (reduced) still();
    }
  }

  /* ---------- listeners ---------- */

  const onResize = () => {
    resize();
    scanWindows();
    if (!raf) still();
  };
  const onVisibility = () => refresh();
  const onReducedChange = () => {
    reduced = media.reduced.matches;
    if (reduced) {
      pointer.tx = pointer.ty = pointer.x = pointer.y = 0;
      snapCamera();
    }
    refresh();
  };
  const onPointer = (e: PointerEvent) => {
    if (reduced || e.pointerType !== "mouse") return;
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
  };

  window.addEventListener("resize", onResize);
  document.addEventListener("visibilitychange", onVisibility);
  media.reduced.addEventListener("change", onReducedChange);
  media.desktop.addEventListener("change", onResize);
  if (media.fine.matches) window.addEventListener("pointermove", onPointer, { passive: true });

  // The shaft is only seen through the hero and `.scene-window` sections; everything
  // else paints a solid surface over it. When none of those is on screen, stop drawing.
  const seen = new Set<Element>();
  const watched = new Set<Element>();
  const observer =
    "IntersectionObserver" in window
      ? new IntersectionObserver((entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) seen.add(entry.target);
            else seen.delete(entry.target);
          }
          windowOnScreen = seen.size > 0;
          refresh();
        })
      : null;
  /** Picks up windows added after load too (called on resize and on every layer change). */
  function scanWindows() {
    if (!observer) return;
    document.querySelectorAll("#top, .scene-window").forEach((el) => {
      if (watched.has(el)) return;
      watched.add(el);
      observer.observe(el);
    });
  }
  scanWindows();

  /* ---------- labels: drawn once the mono face has loaded ---------- */

  const family = monoFamily();
  const fontsReady = document.fonts
    ? Promise.all([
        document.fonts.ready,
        document.fonts.load(`500 126px ${family}`).catch(() => []),
        document.fonts.load(`400 78px ${family}`).catch(() => []),
      ])
    : Promise.resolve();

  fontsReady
    .catch(() => undefined)
    .then(() => {
      if (disposed) return;
      const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      const makeTexture = (i: number, compact: boolean) => {
        const texture = new CanvasTexture(drawLabel(layers[i], i, family, compact));
        texture.colorSpace = SRGBColorSpace;
        texture.anisotropy = anisotropy;
        return texture;
      };
      slabs.forEach((slab, i) => {
        slab.texture = makeTexture(i, false);
        slab.compact = makeTexture(i, true);
        slab.label.material.map = compactLabels(getStory().depth) ? slab.compact : slab.texture;
        slab.label.material.visible = true;
        slab.label.material.needsUpdate = true;
      });
      labelsReady = true;
      // Web fonts have settled the hero's layout by now
      measureFrame();
      snapCamera();
      // The still frame also sets the canvas opacity, which fades the scene in
      still();
      options.onReady?.();
      refresh();
    });

  /* ---------- first frame ---------- */

  resize();
  snapCamera();
  // Start transparent so the labels fade in with everything else
  slabs.forEach((slab, i) => {
    const look = targetLook(i, stateOf(i, getStory().layer), 0);
    slab.edges.material.color.copy(look.edge.color);
    slab.edges.material.opacity = look.edge.opacity;
    if (slab.fill) {
      slab.fill.material.color.copy(look.fill.color);
      slab.fill.material.opacity = look.fill.opacity;
    }
    slab.label.material.color.copy(look.label.color);
  });

  /* ---------- picking ---------- */

  const raycaster = new Raycaster();
  const ndc = new Vector2();
  const hit = new Vector3();
  const slabBounds = slabs.map(
    (s) => new Box3(new Vector3(-W / 2, s.y - SPACING / 2, -D / 2), new Vector3(W / 2, s.y + SPACING / 2, D / 2))
  );

  return {
    pick(clientX, clientY) {
      if (disposed || !labelsReady) return -1;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return -1;
      // The projection follows the page's scroll on phones: bring it up to date first
      placeCamera();
      camera.updateMatrixWorld();
      ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      let best = -1;
      let bestDist = Infinity;
      slabBounds.forEach((b, i) => {
        if (!raycaster.ray.intersectBox(b, hit)) return;
        const d = hit.distanceToSquared(raycaster.ray.origin);
        if (d < bestDist) {
          bestDist = d;
          best = i;
        }
      });
      return best;
    },
    setHover(layer) {
      if (layer === hovered) return;
      hovered = layer;
      if (!raf) still();
    },
    setTheme() {
      loadPalette();
      if (!raf) {
        // Still scene: jump straight to the new colours
        fog.color.copy(colors.bg);
        still();
      }
    },
    setLayer() {
      scanWindows();
      if (!raf) still();
    },
    dispose() {
      disposed = true;
      stop();
      observer?.disconnect();
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      media.reduced.removeEventListener("change", onReducedChange);
      media.desktop.removeEventListener("change", onResize);
      window.removeEventListener("pointermove", onPointer);

      const materials = new Set<Material>();
      scene.traverse((obj: Object3D) => {
        const m = (obj as Mesh).material;
        if (Array.isArray(m)) m.forEach((x) => materials.add(x));
        else if (m) materials.add(m);
      });
      materials.forEach((m) => m.dispose());
      slabs.forEach((s) => {
        s.texture?.dispose();
        s.compact?.dispose();
      });
      geometries.forEach((g) => g.dispose());
      renderer.dispose();
      // Free the GPU context now rather than at garbage collection
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    },
  };
}
