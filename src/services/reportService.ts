import { revenueChartData, occupancyChartData, roomTypeDistribution } from '@/data/mockData';

export const getRevenueReport = async () => {
  return Promise.resolve(revenueChartData);
};

export const getOccupancyReport = async () => {
  return Promise.resolve(occupancyChartData);
};

export const getRoomTypeDistributionReport = async () => {
  return Promise.resolve(roomTypeDistribution);
};

export const getMonthlyPerformance = async () => {
  return Promise.resolve({
    totalRevenue: 458200,
    totalBookings: 2840,
    avgOccupancy: 82.4,
    topRoomType: 'Deluxe'
  });
};
