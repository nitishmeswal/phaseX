import type { SceneGraph } from "../types";
import { heroCubeToOrb } from "./heroCubeToOrb";
import { breathingGrid } from "./breathingGrid";
import { hoppingSpheres } from "./hoppingSpheres";
import { canToBottleStory } from "./canToBottleStory";

export const builtInScenes: Record<string, SceneGraph> = {
  [heroCubeToOrb.id]: heroCubeToOrb,
  [breathingGrid.id]: breathingGrid,
  [hoppingSpheres.id]: hoppingSpheres,
  [canToBottleStory.id]: canToBottleStory,
};

export const builtInSceneList: SceneGraph[] = [
  heroCubeToOrb,
  canToBottleStory,
  breathingGrid,
  hoppingSpheres,
];

export { heroCubeToOrb, breathingGrid, hoppingSpheres, canToBottleStory };
