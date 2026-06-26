import { Attendance } from '@/types';

export const mockAttendance: Attendance[] = [
  {
    id: '1',
    staffId: 'EMP-001',
    staffName: 'John Doe',
    date: new Date().toISOString().split('T')[0],
    checkIn: '09:00 AM',
    checkOut: '05:00 PM',
    workingHours: 8,
    overtime: 0,
    status: 'present',
    department: 'Front Office',
    shift: 'Morning',
    hotelId: 'hotel-1'
  },
  {
    id: '2',
    staffId: 'EMP-002',
    staffName: 'Sarah Smith',
    date: new Date().toISOString().split('T')[0],
    checkIn: '10:15 AM',
    checkOut: '06:15 PM',
    workingHours: 8,
    overtime: 0,
    status: 'late',
    department: 'Housekeeping',
    shift: 'Evening',
    hotelId: 'hotel-1'
  },
  {
    id: '3',
    staffId: 'EMP-003',
    staffName: 'Mike Johnson',
    date: new Date().toISOString().split('T')[0],
    status: 'absent',
    department: 'Kitchen',
    shift: 'Night',
    hotelId: 'hotel-1'
  },
  {
    id: '4',
    staffId: 'EMP-004',
    staffName: 'Emily Davis',
    date: new Date().toISOString().split('T')[0],
    checkIn: '08:45 AM',
    checkOut: '01:45 PM',
    workingHours: 5,
    overtime: 0,
    status: 'half_day',
    department: 'Management',
    shift: 'General',
    hotelId: 'hotel-1'
  }
];

export const getAttendance = async (): Promise<Attendance[]> => {
  return mockAttendance;
};

export const markAttendance = async (data: Partial<Attendance>): Promise<Attendance> => {
  return {
    ...data,
    id: Math.random().toString(36).substr(2, 9),
  } as Attendance;
};

export const updateAttendance = async (id: string, data: Partial<Attendance>): Promise<Attendance> => {
  return { ...data, id } as Attendance;
};
