import type { Mission, MissionId } from '../types';
import { science } from './science';
import { english } from './english';
import { math } from './math';
import { arabic } from './arabic';
import { social } from './social';
import { islamic } from './islamic';

export { science, english, math, arabic, social, islamic };

/** Campus order follows SIX_SUBJECTS.md. */
export const MISSIONS: Mission[] = [science, english, math, arabic, social, islamic];

export const MISSIONS_BY_ID: Record<MissionId, Mission> = { science, english, math, arabic, social, islamic };

/** Missions authored in Arabic (RTL source); the others are authored in English. */
export const AUTHORED_IN_ARABIC: ReadonlySet<MissionId> = new Set<MissionId>(['arabic', 'islamic']);
