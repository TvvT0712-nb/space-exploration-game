// Discovery log: the running record of what was found. Kept to the last
// entries so the panel always fits; every entry carries a mission-clock
// stamp so the log reads as a flight record, not a score ticker.
export function makeLog(max = 6) {
  return { entries: [], max };
}

export function logLine(log, clock, text, kind = 'info') {
  const stamp = formatClock(clock);
  log.entries.push({ stamp, text, kind });
  while (log.entries.length > log.max) log.entries.shift();
  return log.entries[log.entries.length - 1];
}

export function formatClock(seconds) {
  const total = Math.max(0, Math.floor(seconds));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `T+${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatCountdown(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
