import type { ScheduleEvent } from "./sportsbite/types.ts";

export function groupBySport<T extends Pick<ScheduleEvent, "sport" | "timestamp">>(fixtures: T[]) {
  const groups = new Map<string, T[]>();
  for (const fixture of [...fixtures].sort((a, b) => a.timestamp - b.timestamp)) {
    const group = groups.get(fixture.sport);
    if (group) group.push(fixture);
    else groups.set(fixture.sport, [fixture]);
  }
  return Array.from(groups, ([sport, events]) => ({ sport, events }));
}
