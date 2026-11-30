/** Missions: Hessa's data files (src/quest/data/missions), campus order from SIX_SUBJECTS.md. */
import type { Mission, MissionId } from './data/types';
import { MISSIONS, MISSIONS_BY_ID } from './data/missions';

export const missions = (): Mission[] => MISSIONS;
export const mission = (id: MissionId): Mission | undefined => MISSIONS_BY_ID[id];
export const isAvailable = (id: MissionId) => !!MISSIONS_BY_ID[id];
