export type EaseName =
  | "linear"
  | "power1.in"
  | "power1.out"
  | "power1.inOut"
  | "power2.in"
  | "power2.out"
  | "power2.inOut"
  | "power3.in"
  | "power3.out"
  | "power3.inOut"
  | "expo.in"
  | "expo.out"
  | "expo.inOut"
  | "back.in"
  | "back.out"
  | "back.inOut"
  | "elastic.in"
  | "elastic.out"
  | "elastic.inOut"
  | "sine.in"
  | "sine.out"
  | "sine.inOut";

const c1 = 1.70158;
const c3 = c1 + 1;

const easings: Record<EaseName, (t: number) => number> = {
  linear: (t) => t,
  "power1.in": (t) => t,
  "power1.out": (t) => t,
  "power1.inOut": (t) => t,
  "power2.in": (t) => t * t,
  "power2.out": (t) => 1 - (1 - t) * (1 - t),
  "power2.inOut": (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  "power3.in": (t) => t * t * t,
  "power3.out": (t) => 1 - Math.pow(1 - t, 3),
  "power3.inOut": (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  "expo.in": (t) => (t === 0 ? 0 : Math.pow(2, 10 * t - 10)),
  "expo.out": (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  "expo.inOut": (t) =>
    t === 0
      ? 0
      : t === 1
      ? 1
      : t < 0.5
      ? Math.pow(2, 20 * t - 10) / 2
      : (2 - Math.pow(2, -20 * t + 10)) / 2,
  "back.in": (t) => c3 * t * t * t - c1 * t * t,
  "back.out": (t) => 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2),
  "back.inOut": (t) => {
    const c2 = c1 * 1.525;
    return t < 0.5
      ? (Math.pow(2 * t, 2) * ((c2 + 1) * 2 * t - c2)) / 2
      : (Math.pow(2 * t - 2, 2) * ((c2 + 1) * (t * 2 - 2) + c2) + 2) / 2;
  },
  "elastic.in": (t) => {
    if (t === 0 || t === 1) return t;
    const c4 = (2 * Math.PI) / 3;
    return -Math.pow(2, 10 * t - 10) * Math.sin((t * 10 - 10.75) * c4);
  },
  "elastic.out": (t) => {
    if (t === 0 || t === 1) return t;
    const c4 = (2 * Math.PI) / 3;
    return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
  },
  "elastic.inOut": (t) => {
    if (t === 0 || t === 1) return t;
    const c5 = (2 * Math.PI) / 4.5;
    return t < 0.5
      ? -(Math.pow(2, 20 * t - 10) * Math.sin((20 * t - 11.125) * c5)) / 2
      : (Math.pow(2, -20 * t + 10) * Math.sin((20 * t - 11.125) * c5)) / 2 + 1;
  },
  "sine.in": (t) => 1 - Math.cos((t * Math.PI) / 2),
  "sine.out": (t) => Math.sin((t * Math.PI) / 2),
  "sine.inOut": (t) => -(Math.cos(Math.PI * t) - 1) / 2,
};

export function ease(name: EaseName | undefined, t: number) {
  if (!name) return easings["power2.inOut"](t);
  const fn = easings[name];
  return fn ? fn(t) : t;
}

export function clamp01(t: number) {
  return Math.max(0, Math.min(1, t));
}
