export async function readCalendar(year = '') {
  const query = year ? `?from=${year}-01-01&to=${year}-12-31` : '';
  const upstream = await fetch('https://github.com/users/chaitanya-bhardwaj/contributions' + query, {
    headers: { 'Accept-Language': 'en-US' },
    signal: AbortSignal.timeout(8000)
  });
  if (!upstream.ok) throw new Error('GitHub returned ' + upstream.status);
  const html = await upstream.text();
  const counts = new Map();
  for (const [, id, count] of html.matchAll(/<tool-tip\b[^>]*\bfor="(contribution-day-component-[\d-]+)"[^>]*>\s*(No|[\d,]+) contributions?\b/g)) {
    counts.set(id, count === 'No' ? 0 : Number(count.replaceAll(',', '')));
  }
  const days = new Map();
  for (const [cell] of html.matchAll(/<td\b[^>]*\bdata-date="\d{4}-\d{2}-\d{2}"[^>]*>/g)) {
    const date = /\bdata-date="([^"]+)"/.exec(cell)?.[1];
    const level = /\bdata-level="([0-4])"/.exec(cell)?.[1];
    const id = /\bid="([^"]+)"/.exec(cell)?.[1];
    if (level !== undefined) days.set(date, { date, level: Number(level), count: counts.get(id) ?? null });
  }
  if (days.size < 300) throw new Error('Incomplete GitHub calendar');
  return [...days.values()].sort((a, b) => a.date.localeCompare(b.date));
}
