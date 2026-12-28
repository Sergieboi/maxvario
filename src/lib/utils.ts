import { Block, MVRace } from "./types/misc";

// A race is past once its last day is before today.
export function splitByRaceDate(data: MVRace[], today = new Date()) {
  const pad = (n: number) => String(n).padStart(2, "0");
  const todayKey = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
  const lastDay = (race: MVRace) =>
    (race.end_date || race.start_date || "").substring(0, 10);
  const isPast = (race: MVRace) => !!lastDay(race) && lastDay(race) < todayKey;
  const byStart = (a: MVRace, b: MVRace) =>
    (a.start_date || "9999").localeCompare(b.start_date || "9999");

  return {
    // soonest first
    upcoming: data.filter((race) => !isPast(race)).sort(byStart),
    // most recent first
    past: data.filter(isPast).sort((a, b) => byStart(b, a)),
  };
}

// Group by year and month, keeping the order of the input
export function groupByMonth(data: MVRace[]) {
  const grouped: Record<string, MVRace[]> = {};

  data.forEach((item) => {
    const date = new Date(item.start_date);
    if (isNaN(date.getTime())) return;
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
      2,
      "0"
    )}`;

    if (!grouped[key]) {
      grouped[key] = [];
    }
    grouped[key].push(item);
  });

  return Object.entries(grouped).map(([key, items]) => ({ key, items }));
}

export function capitalize(s: string) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : "";
}

export function formatDateRange(start: string | undefined, end: string | undefined): Array<string> {
  const startDate = start ? start.substring(0, 10) : '';
  const endDate = end ? end.substring(0, 10)  :'';
  const result = [startDate];
  if (startDate !== endDate) {
    result.push(endDate);
  }
  return result;
}

// "YYYY-MM-DD" is parsed as UTC midnight, so it has to be formatted in UTC
// too. Otherwise visitors west of UTC see the day before.
export function formatDay(day: string) {
  return new Date(day).toLocaleDateString(undefined, { timeZone: "UTC" });
}

export const extractBlockInnerHTML = (blocks: Array<Block>): string => {
  return blocks.map((block) => block.innerHTML).join(" ");
}