import type { SceneGraph } from "../types";
import { heroCubeToOrb } from "./heroCubeToOrb";
import { breathingGrid } from "./breathingGrid";
import { hoppingSpheres } from "./hoppingSpheres";

export const builtInScenes: Record<string, SceneGraph> = {
  [heroCubeToOrb.id]: heroCubeToOrb,
  [breathingGrid.id]: breathingGrid,
  [hoppingSpheres.id]: hoppingSpheres,
};

export const builtInSceneList: SceneGraph[] = [
  heroCubeToOrb,
  breathingGrid,
  hoppingSpheres,
];

export { heroCubeToOrb, breathingGrid, hoppingSpheres };
