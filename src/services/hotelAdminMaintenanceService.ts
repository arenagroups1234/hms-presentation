import { HousekeepingTask } from '@/types';
import { getMockDb, saveMockDb, uid } from '@/data/mockDb';

export const getMaintenanceTasks = async (): Promise<HousekeepingTask[]> => {
  const db = getMockDb();
  return [...db.housekeepingTasks];
};

export const createMaintenanceTask = async (data: Partial<HousekeepingTask>): Promise<HousekeepingTask> => {
  const db = getMockDb();
  const created: HousekeepingTask = {
    roomId: data.roomId || `room-${data.roomNumber || '101'}`,
    roomNumber: data.roomNumber || '101',
    floor: data.floor || '1st Floor',
    staffId: data.staffId,
    staffName: data.staffName || 'Unassigned',
    taskType: data.taskType || 'routine',
    description: data.description || '',
    priority: data.priority || 'medium',
    scheduledTime: data.scheduledTime || '10:00 AM',
    hotelId: data.hotelId || 'hotel-1',
    ...data,
    id: uid('hk'),
    status: data.status || 'pending',
  };
  db.housekeepingTasks.unshift(created);
  saveMockDb(db);
  return created;
};

export const updateMaintenanceTask = async (id: string, data: Partial<HousekeepingTask>): Promise<HousekeepingTask> => {
  const db = getMockDb();
  const idx = db.housekeepingTasks.findIndex((t) => t.id === id);
  if (idx !== -1) {
    db.housekeepingTasks[idx] = { ...db.housekeepingTasks[idx], ...data, id };
    saveMockDb(db);
    return db.housekeepingTasks[idx];
  }
  return { ...data, id } as HousekeepingTask;
};

export const deleteMaintenanceTask = async (id: string): Promise<void> => {
  const db = getMockDb();
  db.housekeepingTasks = db.housekeepingTasks.filter((t) => t.id !== id);
  saveMockDb(db);
};
