/* Sample pictures, the same ones the prototype uses. The real product would
   show the tape's own frame at the moment's time. */
import beach from "./pictures/beach.jpg";
import dad from "./pictures/dad.jpg";
import xmas from "./pictures/xmas.jpg";

export const PICTURES: Record<"beach" | "dad" | "xmas", string> = { beach, dad, xmas };
