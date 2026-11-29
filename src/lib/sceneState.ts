/**
 * Mutable, non-React state shared between GSAP (writes) and the
 * React Three Fiber render loop (reads). Never put this in React state:
 * it changes every frame.
 */
export const sceneState = {
  // ---- intro (time-based, plays once after the loader) ----
  reveal: 0, // light beam + key light 0..1
  emerge: 0, // burger rising out of darkness 0..1
  dolly: 1, // 1 = camera far away, 0 = hero framing

  // ---- master scroll timeline ----
  cam: { x: 0, y: 0.45, z: 5.9 },
  look: { x: 0, y: -0.05, z: 0 },
  scrollRot: 0,
  heroTilt: 0,
  explode: 0,
  labels: 0,
  atmos: 1, // beam/particles/shadow visibility
  c0: 0, // hero burger -> collection slot 01
  c1: 0,
  c2: 0,
  c3: 0,

  // ---- interaction ----
  hovered: -1,
  pointerX: 0,
  pointerY: 0,
};

export type SceneState = typeof sceneState;

/** DOM slots the four 3D burgers settle into (product cards). */
export const slotEls: (HTMLElement | null)[] = [null, null, null, null];

/** DOM labels for the exploded hero burger (one per layer). */
export const labelEls: (HTMLElement | null)[] = [];

export const EVENTS = {
  sceneReady: 'ember:scene-ready',
  intro: 'ember:intro',
} as const;

export const runtime = {
  sceneReady: false,
  introStarted: false,
  /** Scroll position where the collection is fully settled. */
  collectionScroll: 0,
};
