/**
 * Missions: Hessa's files in src/quest/data/missions/*.ts (any export shaped like a
 * Mission is picked up). Until they land, Mathematics comes from the dev fixture and
 * the other classrooms show as being written.
 */
import type { Mission, SubjectId } from './data/types';
import { MATH_FIXTURE } from './fixtures/math';
import { SUBJECTS } from './engine/save';

const isMission = (x: unknown): x is Mission => !!x && typeof x === 'object' && typeof (x as Mission).id === 'string' && Array.isArray((x as Mission).challenges);

const found: Partial<Record<SubjectId, Mission>> = {};
const modules = import.meta.glob('./data/missions/*.ts', { eager: true }) as Record<string, Record<string, unknown>>;
for (const mod of Object.values(modules)) for (const v of Object.values(mod)) if (isMission(v)) found[v.id] = v;

/** True while Mathematics comes from the dev fixture (no mission files yet). */
export const USING_FIXTURE = !found.math;
if (!found.math) found.math = MATH_FIXTURE;

export const missions = (): Mission[] => SUBJECTS.map((id) => found[id]).filter((m): m is Mission => !!m);
export const mission = (id: SubjectId): Mission | undefined => found[id];
export const isAvailable = (id: SubjectId) => !!found[id];
