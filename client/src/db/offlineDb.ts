import Dexie, { type Table } from 'dexie';

export interface OfflineHousehold {
  id?: number;
  clientOfflineId: string;
  headName: string;
  nationalId?: string;
  phone: string;
  subCounty: string;
  ward: string;
  headcount: number;
  vulnerability: string;
  synced: number; // 0 = pending, 1 = synced
}

export class ChakulaOfflineDB extends Dexie {
  households!: Table<OfflineHousehold>;

  constructor() {
    super('ChakulaTrackOfflineDB');
    this.version(1).stores({
      households: '++id, clientOfflineId, synced, ward',
    });
  }
}

export const db = new ChakulaOfflineDB();
