import { materiaDb } from '../db';
import type { WorkspacePayload } from '../types';

/** Read all Dexie records and package them with settings for portable export. */
export async function buildWorkspacePayload(settings: WorkspacePayload['settings'] = {}): Promise<WorkspacePayload> {
  const [materials, sessions] = await Promise.all([materiaDb.materials.toArray(), materiaDb.sessions.toArray()]);
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    materials,
    sessions,
    settings,
  };
}

/** Trigger a browser download for a serialized Materia workspace. */
export function downloadWorkspace(payload: WorkspacePayload): void {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `materia-workspace-${new Date().toISOString().slice(0, 10)}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
}

/** Validate an imported JSON file and replace the local Dexie workspace atomically. */
export async function importWorkspace(file: File): Promise<WorkspacePayload> {
  const payload = JSON.parse(await file.text()) as WorkspacePayload;
  if (payload.version !== 1 || !Array.isArray(payload.materials) || !Array.isArray(payload.sessions)) {
    throw new Error('This is not a Materia workspace file.');
  }

  await materiaDb.transaction('rw', materiaDb.materials, materiaDb.sessions, async () => {
    await materiaDb.materials.clear();
    await materiaDb.sessions.clear();
    await materiaDb.materials.bulkPut(payload.materials);
    await materiaDb.sessions.bulkPut(payload.sessions);
  });

  return payload;
}
