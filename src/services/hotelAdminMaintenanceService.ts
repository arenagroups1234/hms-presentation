import { HousekeepingTask } from '@/types';
import { mockHousekeepingTasks } from '@/data/mockData';

export const getMaintenanceTasks = async (): Promise<HousekeepingTask[]> => {
  return Promise.resolve(mockHousekeepingTasks);
};

export const createMaintenanceTask = async (data: Partial<HousekeepingTask>): Promise<HousekeepingTask> => {
  const newTask = { ...mockHousekeepingTasks[0], ...data, id: `task-${Math.random().toString(36).substr(2, 9)}` };
  return Promise.resolve(newTask as HousekeepingTask);
};

export const updateMaintenanceTask = async (id: string, data: Partial<HousekeepingTask>): Promise<HousekeepingTask> => {
  const task = mockHousekeepingTasks.find(t => t.id === id) || mockHousekeepingTasks[0];
  return Promise.resolve({ ...task, ...data });
};

export const deleteMaintenanceTask = async (id: string): Promise<void> => {
  return Promise.resolve();
};
