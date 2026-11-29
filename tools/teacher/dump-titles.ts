/**
 * Prints every universe scenario title as JSON [[en, ar], …] for the e2e header
 * check (Layla's headers-rc3 logic: all titles × 320/360/390/412 × EN/AR).
 *   npx vite-node tools/teacher/dump-titles.ts
 */
import { getUniverse } from '../../src/teacher/content';

const U = getUniverse();
const titles = U.scenarios.map((s) => [s.title.en, s.title.ar]);
process.stdout.write('TITLES' + JSON.stringify(titles) + '\n');
