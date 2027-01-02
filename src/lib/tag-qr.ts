export const labelOptions = {
  scale: 12, margin: 4, errorCorrectionLevel: "H",
  color: { dark: "#111820", light: "#ffffff" },
} as const;

export function finderPath(value: string, origin: string) {
  if (!value.startsWith(origin + "/t/")) return null;
  const path = value.slice(origin.length);
  return /^\/t\/[A-Za-z0-9_-]{32}$/.test(path) ? path : null;
}

export function scanDestination(value: string, origin: string, sampleOnly: boolean) {
  if (sampleOnly) return value === origin + "/#demo" ? "/#demo" : null;
  return finderPath(value, origin);
}
