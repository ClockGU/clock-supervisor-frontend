const HH_MM_PATTERN = /^(-)?(\d+):([0-5]\d)$/;

export function parseHHmmToMinutes(string) {
  const match = HH_MM_PATTERN.exec(String(string ?? "").trim());
  if (!match) return null;
  const [, sign, hours, minutes] = match;
  const totalMinutes = parseInt(hours, 10) * 60 + parseInt(minutes, 10);
  return sign ? -totalMinutes : totalMinutes;
}
