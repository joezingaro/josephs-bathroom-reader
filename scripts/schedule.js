// Gives every unscheduled story the next free day. Days already set never move.
import { writeFile } from 'node:fs/promises';
import { loadSchedule, loadStories, SCHEDULE_FILE } from '../src/load.js';
import { extendOrder } from '../src/schedule.js';

const schedule = await loadSchedule();
const order = extendOrder(schedule.order, await loadStories());
await writeFile(SCHEDULE_FILE, `${JSON.stringify({ ...schedule, order }, null, 2)}\n`);
console.log(`Scheduled ${order.length - schedule.order.length} new stories; ${order.length} days in all.`);
