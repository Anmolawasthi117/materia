import Dexie, { type Table } from 'dexie';
import type { Material, QuoteSession } from '../types';

class MateriaDatabase extends Dexie {
  materials!: Table<Material, string>;
  sessions!: Table<QuoteSession, string>;

  constructor() {
    super('studiocalc-db');
    this.version(1).stores({
      materials: 'id, sku, category, finish, updatedAt',
      sessions: 'id, materialId, updatedAt',
    });
  }
}

export const materiaDb = new MateriaDatabase();
