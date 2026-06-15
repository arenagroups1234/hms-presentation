import { Staff } from '@/types';

export const mockStaff: Staff[] = [
  {
    id: '1',
    employeeId: 'EMP-001',
    name: 'John Doe',
    email: 'john.doe@hotel.com',
    phone: '+1 555-0101',
    department: 'Front Office',
    designation: 'Receptionist',
    shift: 'Morning',
    status: 'active',
    joiningDate: '2023-01-15',
    salary: 2500,
    hotelId: 'hotel-1',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John',
    gender: 'Male',
    dob: '1995-05-20',
    address: '123 Main St, New York, NY',
    emergencyContactName: 'Jane Doe',
    emergencyContactPhone: '+1 555-0102',
    bankName: 'Chase Bank',
    accountNumber: '1234567890',
    ifscCode: 'CHAS0001',
    idProofType: 'Passport',
    idProofNumber: 'A1234567'
  },
  {
    id: '2',
    employeeId: 'EMP-002',
    name: 'Sarah Smith',
    email: 'sarah.smith@hotel.com',
    phone: '+1 555-0103',
    department: 'Housekeeping',
    designation: 'Staff',
    shift: 'Evening',
    status: 'on_leave',
    joiningDate: '2023-02-10',
    salary: 2000,
    hotelId: 'hotel-1',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
    gender: 'Female',
    dob: '1998-08-15',
    address: '456 Oak Ave, Brooklyn, NY',
    emergencyContactName: 'Robert Smith',
    emergencyContactPhone: '+1 555-0104'
  },
  {
    id: '3',
    employeeId: 'EMP-003',
    name: 'Mike Johnson',
    email: 'mike.j@hotel.com',
    phone: '+1 555-0105',
    department: 'Kitchen',
    designation: 'Head Chef',
    shift: 'Night',
    status: 'active',
    joiningDate: '2023-03-05',
    salary: 4500,
    hotelId: 'hotel-1',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Mike',
    gender: 'Male',
    dob: '1988-12-10',
    address: '789 Pine St, Queens, NY'
  },
  {
    id: '4',
    employeeId: 'EMP-004',
    name: 'Emily Davis',
    email: 'emily.d@hotel.com',
    phone: '+1 555-0107',
    department: 'Management',
    designation: 'Manager',
    shift: 'General',
    status: 'active',
    joiningDate: '2024-05-20',
    salary: 5500,
    hotelId: 'hotel-1',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Emily',
    gender: 'Female'
  }
];

export const getStaff = async (): Promise<Staff[]> => {
  return mockStaff;
};

export const createStaff = async (data: Partial<Staff>): Promise<Staff> => {
  return {
    ...data,
    id: Math.random().toString(36).substr(2, 9),
    employeeId: `EMP-${Math.floor(100 + Math.random() * 900)}`,
  } as Staff;
};

export const updateStaff = async (id: string, data: Partial<Staff>): Promise<Staff> => {
  return { ...data, id } as Staff;
};

export const deleteStaff = async (id: string): Promise<void> => {
  return Promise.resolve();
};
