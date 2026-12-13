// What a report shows, not only where it came from. Counts follow the desk's view (causes.ts, by
// tenant and channel). The desk's one-day moves (desk-notes.json) show a date shifted by a day, not a
// month flipped: a problem of their own, still counted where the desk files them.
import notes from '#lib/data/desk-notes.json';
import { groupByCause, type Report, type Tenant } from '#lib/kb/causes';

export type Problem = 'parser' | 'hint' | 'day-shift' | 'unplaced';

export type ProblemGroup = {
  problem: Problem;
  reports: Report[];
  // What intake tagged these reports as: tag → count.
  taggedAs: Record<string, number>;
  tenants: number;
  firstSeen: string;
  lastSeen: string;
  // The cause group these reports are also counted in, if any.
  alsoIn: Problem | null;
};

export function groupByProblem(reports: Report[], tenantOf: (r: Report) => Tenant | undefined): ProblemGroup[] {
  const groups: ProblemGroup[] = groupByCause(reports, tenantOf).map((g) => ({ ...g, problem: g.cause, alsoIn: null }));
  const moved = reports.filter((r) => notes.oneDayMove.includes(r.id));
  if (!moved.length) return groups;
  const [shift] = groupByCause(moved, () => undefined);
  const filedIn = groups.filter((g) => g.reports.some((r) => notes.oneDayMove.includes(r.id))).map((g) => g.problem);
  return [...groups, { ...shift, problem: 'day-shift', alsoIn: filedIn.length === 1 ? filedIn[0] : null }];
}
