import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';

const processedInMemory = new Set<string>();
const inFlight = new Set<string>();
const stateDirectory = process.env.ORDER_STATE_DIR ?? '/var/lib/ramireztrade';
const stateFile = path.join(stateDirectory, 'processed-checkouts.json');

async function readProcessedIds() {
  try {
    const value: unknown = JSON.parse(await readFile(stateFile, 'utf8'));
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : [];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw error;
  }
}

export async function claimCheckoutNotification(sessionId: string) {
  if (processedInMemory.has(sessionId) || inFlight.has(sessionId)) return false;
  const processedIds = await readProcessedIds();
  if (processedIds.includes(sessionId)) {
    processedInMemory.add(sessionId);
    return false;
  }
  inFlight.add(sessionId);
  return true;
}

export async function completeCheckoutNotification(sessionId: string) {
  await mkdir(stateDirectory, { recursive: true, mode: 0o700 });
  const processedIds = await readProcessedIds();
  const nextIds = [sessionId, ...processedIds.filter((id) => id !== sessionId)].slice(0, 500);
  const temporaryFile = `${stateFile}.${process.pid}.tmp`;
  await writeFile(temporaryFile, JSON.stringify(nextIds), { encoding: 'utf8', mode: 0o600 });
  await rename(temporaryFile, stateFile);
  processedInMemory.add(sessionId);
  inFlight.delete(sessionId);
}

export function releaseCheckoutNotification(sessionId: string) {
  inFlight.delete(sessionId);
}
