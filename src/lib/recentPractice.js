// Accuracy over the last hour, for the home screen greeting. Stored as one
// small entry per finished quiz: { t: time, n: answered, c: correct }.
const HOUR = 60 * 60 * 1000;

export function addRecentQuiz(list, answered, correct, now = Date.now()) {
  const kept = (Array.isArray(list) ? list : []).filter((q) => now - q.t < HOUR);
  if (answered > 0) kept.push({ t: now, n: answered, c: correct });
  return kept.slice(-60);
}

export function lastHour(list, now = Date.now()) {
  const recent = (Array.isArray(list) ? list : []).filter((q) => now - q.t < HOUR);
  const answered = recent.reduce((sum, q) => sum + q.n, 0);
  const correct = recent.reduce((sum, q) => sum + q.c, 0);
  return {
    answered,
    accuracy: answered ? (correct / answered) * 100 : 0,
    latest: recent.length ? recent[recent.length - 1].t : 0,
  };
}

// null = not enough practice yet, so the time-of-day greeting is used.
export function practiceTier({ answered, accuracy }) {
  if (answered < 10) return null;
  const level = accuracy >= 80 ? 'high' : accuracy >= 50 ? 'mid' : 'low';
  return answered >= 200 ? `marathon-${level}` : level;
}
