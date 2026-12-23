export function esTactil(): boolean {
  return matchMedia("(pointer: coarse)").matches;
}
