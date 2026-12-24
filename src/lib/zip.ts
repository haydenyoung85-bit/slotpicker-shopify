export function normalizeZip(value: string): string {
  return value.trim().toUpperCase().replace(/\s+/g, "");
}

export function parseZipRules(allowedZips: string): string[] {
  return allowedZips
    .split(/[,\n]/)
    .map((rule) => normalizeZip(rule.replace(/\*$/, "")))
    .filter(Boolean);
}

export function isZipAllowed(zip: string, allowedZips: string): boolean {
  const candidate = normalizeZip(zip);
  if (!candidate) return false;
  const rules = parseZipRules(allowedZips);
  if (rules.length === 0) return false;
  return rules.some((rule) => candidate === rule || candidate.startsWith(rule));
}
