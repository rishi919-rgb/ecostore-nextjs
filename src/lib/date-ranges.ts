export type DateRange = {
  start: Date;
  end: Date;
};

/**
 * Computes consistent local-timezone boundaries for dashboard revenue queries.
 * Week starts on Monday at 00:00:00.000.
 */
export function getRevenueDateRanges(referenceDate = new Date()) {
  const now = new Date(referenceDate);

  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    0,
    0,
    0,
    0
  );

  const startOfYesterday = new Date(startOfToday);
  startOfYesterday.setDate(startOfToday.getDate() - 1);

  // JS getDay(): 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  const dayOfWeek = now.getDay();
  const daysSinceMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;

  const startOfThisWeek = new Date(startOfToday);
  startOfThisWeek.setDate(startOfToday.getDate() - daysSinceMonday);

  const startOfLastWeek = new Date(startOfThisWeek);
  startOfLastWeek.setDate(startOfThisWeek.getDate() - 7);

  const startOfThisMonth = new Date(
    now.getFullYear(),
    now.getMonth(),
    1,
    0,
    0,
    0,
    0
  );

  return {
    today: { start: startOfToday, end: now },
    yesterday: { start: startOfYesterday, end: startOfToday },
    thisWeek: { start: startOfThisWeek, end: now },
    lastWeek: { start: startOfLastWeek, end: startOfThisWeek },
    thisMonth: { start: startOfThisMonth, end: now },
  };
}
