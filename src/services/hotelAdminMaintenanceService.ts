import { HousekeepingTask } from '@/types';

export const mockHousekeepingTasks: HousekeepingTask[] = [
  {
    id: '1',
    roomId: 'room-1',
    roomNumber: '101',
    floor: '1st Floor',
    staffId: 'EMP-002',
    staffName: 'Sarah Smith',
    taskType: 'routine',
    description: 'Daily routine cleaning',
    status: 'completed',
    priority: 'medium',
    scheduledTime: '10:00 AM',
    completedAt: '2024-06-15 10:45 AM',
    lastCleaned: '2024-06-14',
    nextSchedule: '2024-06-16',
    hotelId: 'hotel-1'
  },
  {
    id: '2',
    roomId: 'room-2',
    roomNumber: '102',
    floor: '1st Floor',
    staffId: 'EMP-002',
    staffName: 'Sarah Smith',
    taskType: 'deep',
    description: 'Post-checkout deep clean',
    status: 'in_progress',
    priority: 'high',
    scheduledTime: '11:00 AM',
    startTime: '2024-06-15 11:15 AM',
    lastCleaned: '2024-06-10',
    hotelId: 'hotel-1'
  },
  {
    id: '3',
    roomId: 'room-3',
    roomNumber: '201',
    floor: '2nd Floor',
    taskType: 'maintenance',
    description: 'AC filter replacement',
    status: 'pending',
    priority: 'urgent',
    scheduledTime: '02:00 PM',
    lastCleaned: '2024-06-12',
    hotelId: 'hotel-1'
  }
];

export const getMaintenanceTasks = async (): Promise<HousekeepingTask[]> => {
  return mockHousekeepingTasks;
};

export const createMaintenanceTask = async (data: Partial<HousekeepingTask>): Promise<HousekeepingTask> => {
  return {
    ...data,
    id: Math.random().toString(36).substr(2, 9),
    status: 'pending'
  } as HousekeepingTask;
};

export const updateMaintenanceTask = async (id: string, data: Partial<HousekeepingTask>): Promise<HousekeepingTask> => {
  return { ...data, id } as HousekeepingTask;
};

export const deleteMaintenanceTask = async (id: string): Promise<void> => {
  return Promise.resolve();
};
