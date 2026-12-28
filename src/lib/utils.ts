import { Block, MVRace } from "./types/misc";

// Newest year first, then January to December within each year.
// Races without a valid date go last.
export function sortByRaceDate(data: MVRace[]) {
  const rank = (race: MVRace) => {
    const date = new Date(race.start_date);
    if (isNaN(date.getTime())) return { year: -Infinity, time: 0 };
    return { year: date.getFullYear(), time: date.getTime() };
  };

  return [...data].sort((a, b) => {
    const first = rank(a);
    const second = rank(b);
    if (first.year !== second.year) return first.year > second.year ? -1 : 1;
    return first.time - second.time;
  });
}

export function groupAndSortByDate(data: MVRace[]) {
  // Group by year and month, keeping the sorted order
  const grouped: Record<string, MVRace[]> = {};

  sortByRaceDate(data).forEach((item) => {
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

export const extractBlockInnerHTML = (blocks: Array<Block>): string => {
  return blocks.map((block) => block.innerHTML).join(" ");
}