import axios, { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import {
  getMockDb,
  saveMockDb,
  getActiveHotelId,
  getCurrentAuthUserFromStorage,
  parsePayload,
  uid,
  enrichRoom,
  enrichBooking,
  enrichSubscription,
  enrichAdmin,
  syncMidHotelsStorage,
} from '@/data/mockDb';
import { revenueChartData, occupancyChartData } from '@/data/mockData';

const ok = (config: InternalAxiosRequestConfig, data: any, status = 200): AxiosResponse => ({
  data,
  status,
  statusText: status === 201 ? 'Created' : status === 204 ? 'No Content' : 'OK',
  headers: {},
  config,
});

const fail = (
  config: InternalAxiosRequestConfig,
  status: number,
  data: any,
  message?: string
): Promise<never> => {
  const err = new AxiosError(
    message || data?.detail || data?.error || `Request failed with status ${status}`,
    status === 404 ? 'ERR_BAD_REQUEST' : 'ERR_BAD_RESPONSE',
    config,
    undefined,
    {
      data,
      status,
      statusText: 'Error',
      headers: {},
      config,
    }
  );
  return Promise.reject(err);
};

const normalizePath = (rawUrl?: string): string => {
  let path = (rawUrl || '/').split('?')[0];
  path = path.replace(/^https?:\/\/[^/]+/, '');
  path = path.replace(/^\/api(?=\/|$)/, '');
  if (!path.startsWith('/')) path = '/' + path;
  if (!path.endsWith('/')) path += '/';
  return path;
};

const extractQueryParams = (config: InternalAxiosRequestConfig): Record<string, any> => {
  const query: Record<string, any> = { ...(config.params || {}) };
  if (config.url && config.url.includes('?')) {
    const qs = config.url.split('?')[1];
    const search = new URLSearchParams(qs);
    search.forEach((v, k) => {
      query[k] = v;
    });
  }
  return query;
};

const computeHotelDashboard = (hotelId: string) => {
  const db = getMockDb();
  const today = new Date().toISOString().split('T')[0];

  const hotelRooms = db.rooms.filter((r) => !hotelId || r.hotel === hotelId);
  const roomsToUse = hotelRooms.length > 0 ? hotelRooms : db.rooms;

  const hotelBookings = db.bookings.filter((b) => !hotelId || b.hotel === hotelId);
  const bookingsToUse = hotelBookings.length > 0 ? hotelBookings : db.bookings;

  const hotelGuests = db.guests.filter((g) => !hotelId || g.hotel === hotelId);
  const guestsToUse = hotelGuests.length > 0 ? hotelGuests : db.guests;

  const totalRooms = roomsToUse.length;
  const occupiedCount = roomsToUse.filter((r) =>
    ['occupied', 'booked'].includes((r.status || '').toLowerCase())
  ).length;
  const availableCount = roomsToUse.filter((r) =>
    (r.status || '').toLowerCase() === 'available'
  ).length;
  const maintenanceCount = roomsToUse.filter((r) =>
    ['maintenance', 'dirty', 'cleaning', 'housekeeping'].includes((r.status || '').toLowerCase())
  ).length;

  const revenueMtd = bookingsToUse
    .filter((b) => b.status !== 'Cancelled')
    .reduce((sum, b) => sum + (parseFloat(b.total_amount) || 0), 0);

  const pendingPayments = bookingsToUse
    .filter((b) => b.status !== 'Cancelled' && b.payment_status !== 'Paid')
    .reduce(
      (sum, b) => sum + Math.max(0, (parseFloat(b.total_amount) || 0) - (parseFloat(b.paid_amount) || 0)),
      0
    );

  const todayCheckIns = bookingsToUse.filter(
    (b) => b.check_in_date === today && b.status !== 'Cancelled'
  ).length;
  const todayCheckOuts = bookingsToUse.filter(
    (b) => b.check_out_date === today && b.status !== 'Cancelled'
  ).length;

  const occupancyRate = totalRooms > 0 ? Math.round((occupiedCount / totalRooms) * 100) : 0;

  const recentBookings = bookingsToUse
    .slice()
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5)
    .map((b) => {
      const enriched = enrichBooking(b, db);
      return {
        id: b.id,
        guest_name: enriched.guest_details.name,
        room_number: enriched.room_details.room_number,
        check_in: b.check_in_date,
        status: b.status,
      };
    });

  const roomGrid = roomsToUse.map((r) => enrichRoom(r, db));

  return {
    metrics: {
      total_bookings_mtd: bookingsToUse.length,
      total_guests: guestsToUse.length,
      today_check_ins: todayCheckIns,
      today_check_outs: todayCheckOuts,
      occupancy_rate: occupancyRate,
      revenue_mtd: revenueMtd,
      today_revenue: Math.round(revenueMtd * 0.15),
      pending_payments: pendingPayments,
      available_rooms: availableCount,
      occupied_rooms: occupiedCount,
      active_maintenance: maintenanceCount,
      total_rooms: totalRooms,
      mtd_restaurant_rev: db.orders.reduce((s, o) => s + (parseFloat(o.total_amount) || 0), 0),
    },
    status_breakdown: {
      available: availableCount,
      occupied: occupiedCount,
      maintenance: maintenanceCount,
    },
    revenue_overview: revenueChartData.map((r) => ({ month: r.month, revenue: r.revenue })),
    occupancy_overview: occupancyChartData,
    recent_bookings: recentBookings,
    room_grid: roomGrid,
  };
};

async function offlineAdapter(config: InternalAxiosRequestConfig): Promise<AxiosResponse> {
  const method = (config.method || 'GET').toUpperCase();
  const path = normalizePath(config.url);
  const params = extractQueryParams(config);
  const body = parsePayload(config.data);
  const headerHotelId =
    (config.headers?.['X-Hotel-Id'] as string) ||
    (config.headers?.['x-hotel-id'] as string) ||
    params.hotel_id ||
    params.hotel;
  const hotelId = getActiveHotelId(headerHotelId);
  const db = getMockDb();

  // ── 1. Accounts & Auth ──────────────────────────────────────────────────
  if (path === '/accounts/login/' && method === 'POST') {
    const email = String(body.email || '').trim().toLowerCase();
    const user = db.admins.find((a) => a.email.toLowerCase() === email);
    if (!user) {
      return fail(config, 401, { detail: 'No account found with this email address.' });
    }
    if (user.status !== 'active') {
      return fail(config, 403, { detail: 'Account is suspended. Please contact administrator.' });
    }
    const enriched = enrichAdmin(user, db);
    return ok(config, {
      access: `mock-access-${user.id}-${Date.now()}`,
      refresh: `mock-refresh-${user.id}-${Date.now()}`,
      user: enriched,
    });
  }

  if (path === '/accounts/logout/' && method === 'POST') {
    return ok(config, { message: 'Logged out successfully.' });
  }

  if (path === '/accounts/token/refresh/' && method === 'POST') {
    return ok(config, { access: `mock-access-${Date.now()}` });
  }

  if (path === '/accounts/poll-login-status/') {
    return ok(config, { status: 'APPROVED' });
  }

  if (path === '/accounts/check-pending-login/') {
    return ok(config, { pending_request: null });
  }

  if (
    path === '/accounts/approve-device/' ||
    path === '/accounts/deny-device/' ||
    path === '/accounts/cancel-pending-login/' ||
    path === '/accounts/superadmin-approve-device/'
  ) {
    return ok(config, { status: 'ok', message: 'Device session updated.' });
  }

  if (path === '/accounts/pending-device-requests/') {
    return ok(config, []);
  }

  if (path === '/accounts/profile/' || path === '/accounts/me/') {
    const authUser = getCurrentAuthUserFromStorage();
    const record =
      db.admins.find(
        (a) =>
          (authUser?.id && a.id === authUser.id) ||
          (authUser?.email && a.email.toLowerCase() === authUser.email.toLowerCase())
      ) || db.admins[0];

    if (method === 'GET') {
      return ok(config, enrichAdmin(record, db));
    }
    if (method === 'PATCH' || method === 'PUT') {
      if (body.name !== undefined) record.name = body.name;
      if (body.email !== undefined) record.email = body.email;
      if (body.mobile !== undefined) record.mobile = body.mobile;
      saveMockDb(db);
      return ok(config, enrichAdmin(record, db));
    }
  }

  if (path === '/accounts/change-password/' && method === 'POST') {
    const authUser = getCurrentAuthUserFromStorage();
    const record = db.admins.find(
      (a) =>
        (authUser?.id && a.id === authUser.id) ||
        (authUser?.email && a.email.toLowerCase() === authUser.email.toLowerCase())
    );
    if (record && body.new_password) {
      record.password = body.new_password;
      saveMockDb(db);
    }
    return ok(config, { detail: 'Password updated successfully.' });
  }

  if (path === '/accounts/manage-admins/') {
    if (method === 'GET') {
      const list = db.admins
        .filter((a) => a.role !== 'super_admin')
        .map((a) => enrichAdmin(a, db));
      return ok(config, list);
    }
    if (method === 'POST') {
      const email = String(body.email || '').trim().toLowerCase();
      if (email && db.admins.some((a) => a.email.toLowerCase() === email)) {
        return fail(config, 400, { email: ['A user with this email already exists.'] });
      }
      const newAdmin = {
        id: uid('admin'),
        name: body.name || 'New Hotel Admin',
        email: body.email || `admin${Date.now()}@hms.com`,
        mobile: body.mobile || '',
        password: body.password || 'Hotel@123',
        role: body.role || 'hotel_admin',
        hotel: body.hotel || '',
        status: (body.status || 'active') as 'active' | 'inactive',
        created_at: new Date().toISOString(),
      };
      db.admins.unshift(newAdmin);
      saveMockDb(db);
      return ok(config, enrichAdmin(newAdmin, db), 201);
    }
  }

  const adminMatch = path.match(/^\/accounts\/manage-admins\/([^/]+)\/$/);
  if (adminMatch) {
    const targetId = adminMatch[1];
    const idx = db.admins.findIndex((a) => a.id === targetId);
    if (idx === -1) return fail(config, 404, { detail: 'Admin not found' });

    if (method === 'GET') return ok(config, enrichAdmin(db.admins[idx], db));
    if (method === 'PATCH' || method === 'PUT') {
      db.admins[idx] = { ...db.admins[idx], ...body, id: targetId };
      saveMockDb(db);
      return ok(config, enrichAdmin(db.admins[idx], db));
    }
    if (method === 'DELETE') {
      db.admins.splice(idx, 1);
      saveMockDb(db);
      return ok(config, null, 204);
    }
  }

  // ── 2. Core Hotels ──────────────────────────────────────────────────────
  const loginLogsMatch = path.match(/^\/core\/hotels\/([^/]+)\/login-logs\/$/);
  if (loginLogsMatch && method === 'GET') {
    const targetHotel = loginLogsMatch[1];
    return ok(config, db.loginLogs[targetHotel] || []);
  }

  if (path === '/core/hotels/') {
    if (method === 'GET') return ok(config, db.hotels);
    if (method === 'POST') {
      const newHotel = {
        id: uid('hotel'),
        name: body.name || 'New Hotel',
        code: body.code || `NP${Math.floor(1000 + Math.random() * 9000)}HM`,
        email: body.email || '',
        mobile: body.mobile || '',
        address: body.address || '',
        city: body.city || '',
        state: body.state || '',
        country: body.country || 'India',
        pincode: body.pincode || '',
        status: (body.status || 'active') as 'active' | 'inactive',
        joined_date: new Date().toISOString().split('T')[0],
        created_at: new Date().toISOString(),
        mid_feature: !!body.mid_feature,
        gst_number: body.gst_number || '',
        aadhar_number: body.aadhar_number || '',
        pan_number: body.pan_number || '',
        pan_card_url: body.pan_card_url || '',
        aadhar_front_url: body.aadhar_front_url || '',
        aadhar_back_url: body.aadhar_back_url || '',
        gst_cert_url: body.gst_cert_url || '',
        police_verification_url: body.police_verification_url || '',
        dra_cert_url: body.dra_cert_url || '',
        udyam_aadhar_url: body.udyam_aadhar_url || '',
      };
      db.hotels.unshift(newHotel);
      db.loginLogs[newHotel.id] = [
        {
          id: uid('log'),
          hotel: newHotel.id,
          user_name: 'Property Admin',
          user_email: newHotel.email,
          device_type: 'Desktop',
          os: 'Windows 11',
          browser: 'Chrome',
          ip_address: '192.168.1.50',
          login_time: new Date().toISOString(),
          logout_time: null,
          status: 'Active',
        },
      ];
      syncMidHotelsStorage(db);
      saveMockDb(db);
      return ok(config, newHotel, 201);
    }
  }

  const hotelMatch = path.match(/^\/core\/hotels\/([^/]+)\/$/);
  if (hotelMatch) {
    const targetId = hotelMatch[1];
    const idx = db.hotels.findIndex((h) => h.id === targetId);
    if (idx === -1) return fail(config, 404, { detail: 'Hotel not found' });

    if (method === 'GET') return ok(config, db.hotels[idx]);
    if (method === 'PATCH' || method === 'PUT') {
      db.hotels[idx] = { ...db.hotels[idx], ...body, id: targetId };
      syncMidHotelsStorage(db);
      saveMockDb(db);
      return ok(config, db.hotels[idx]);
    }
    if (method === 'DELETE') {
      db.hotels.splice(idx, 1);
      syncMidHotelsStorage(db);
      saveMockDb(db);
      return ok(config, null, 204);
    }
  }

  // ── 3. Subscriptions ────────────────────────────────────────────────────
  if (path === '/subscriptions/active/' && method === 'GET') {
    const sub =
      db.subscriptions.find(
        (s) => s.hotel === hotelId && s.is_active && ['Paid', 'Succeeded'].includes(s.status)
      ) || db.subscriptions[0];
    if (!sub) return fail(config, 404, { detail: 'No active subscription found.' });
    const daysRemaining = Math.max(
      0,
      Math.ceil((new Date(sub.end_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    );
    return ok(config, { ...enrichSubscription(sub, db), days_remaining: daysRemaining });
  }

  if (path === '/subscriptions/history/' && method === 'GET') {
    const list = db.subscriptionHistory.filter((h) => !hotelId || h.hotel === hotelId);
    return ok(config, list);
  }

  if (path === '/subscriptions/') {
    if (method === 'GET') {
      return ok(config, db.subscriptions.map((s) => enrichSubscription(s, db)));
    }
    if (method === 'POST') {
      const targetHotelId = body.hotel || hotelId;
      // Deactivate previous active subs for the same hotel
      db.subscriptions.forEach((s) => {
        if (s.hotel === targetHotelId) s.is_active = false;
      });
      const created = {
        id: uid('sub'),
        hotel: targetHotelId,
        package_name: body.package_name || 'Monthly',
        description: body.description || '',
        start_date: body.start_date || new Date().toISOString().split('T')[0],
        end_date: body.end_date || new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
        due_date: body.due_date || new Date(Date.now() + 25 * 86400000).toISOString().split('T')[0],
        amount: String(body.amount ?? 0),
        no_of_repo_agents: Number(body.no_of_repo_agents ?? 80),
        no_of_office_staff: Number(body.no_of_office_staff ?? 20),
        per_repo_agent_amount: String(body.per_repo_agent_amount ?? 120),
        status: (body.status || 'Paid') as any,
        is_active: body.is_active ?? ['Paid', 'Succeeded'].includes(body.status || 'Paid'),
        created_by_name: getCurrentAuthUserFromStorage()?.name || 'Super Admin',
        created_at: new Date().toISOString(),
      };
      db.subscriptions.unshift(created);
      db.subscriptionHistory.unshift({
        id: uid('inv'),
        hotel: targetHotelId,
        plan_name: created.package_name,
        amount: parseFloat(created.amount) || 0,
        date: created.start_date,
        created_at: created.created_at,
        status: ['Paid', 'Succeeded'].includes(created.status) ? 'paid' : 'pending',
      });
      saveMockDb(db);
      return ok(config, enrichSubscription(created, db), 201);
    }
  }

  const subMatch = path.match(/^\/subscriptions\/([^/]+)\/$/);
  if (subMatch) {
    const targetId = subMatch[1];
    const idx = db.subscriptions.findIndex((s) => s.id === targetId);
    if (idx === -1) return fail(config, 404, { detail: 'Subscription not found' });

    if (method === 'GET') return ok(config, enrichSubscription(db.subscriptions[idx], db));
    if (method === 'PATCH' || method === 'PUT') {
      db.subscriptions[idx] = {
        ...db.subscriptions[idx],
        ...body,
        amount: body.amount !== undefined ? String(body.amount) : db.subscriptions[idx].amount,
        id: targetId,
      };
      saveMockDb(db);
      return ok(config, enrichSubscription(db.subscriptions[idx], db));
    }
    if (method === 'DELETE') {
      db.subscriptions.splice(idx, 1);
      saveMockDb(db);
      return ok(config, null, 204);
    }
  }

  // ── 4. PMS: Room Types, Rooms, Amenities, Guests, Bookings ──────────────
  if (path === '/pms/room-types/') {
    if (method === 'GET') return ok(config, db.roomTypes);
    if (method === 'POST') {
      const created = {
        ...body,
        id: uid('rt'),
        name: body.name || 'New Room Type',
        code: body.code || 'NEW',
        description: body.description || '',
        base_price: String(body.base_price ?? body.basePrice ?? '5000'),
        capacity: Number(body.capacity ?? body.max_occupancy ?? body.maxOccupancy ?? 2),
        max_occupancy: Number(body.capacity ?? body.max_occupancy ?? body.maxOccupancy ?? 2),
        extra_bed_allowed: Boolean(body.extra_bed_allowed),
        extra_bed_price: String(body.extra_bed_price ?? '0'),
        room_size: body.room_size || '320 SQFT',
        total_rooms: Number(body.total_rooms ?? 10),
        available_rooms: Number(body.available_rooms ?? 10),
        is_active: body.is_active ?? true,
        amenities: body.amenities || [],
        hotel: hotelId,
      };
      db.roomTypes.unshift(created);
      saveMockDb(db);
      return ok(config, created, 201);
    }
  }

  const rtMatch = path.match(/^\/pms\/room-types\/([^/]+)\/$/);
  if (rtMatch) {
    const targetId = rtMatch[1];
    const idx = db.roomTypes.findIndex((r) => r.id === targetId);
    if (idx === -1) return fail(config, 404, { detail: 'Room type not found' });

    if (method === 'GET') return ok(config, db.roomTypes[idx]);
    if (method === 'PATCH' || method === 'PUT') {
      db.roomTypes[idx] = { ...db.roomTypes[idx], ...body, id: targetId };
      saveMockDb(db);
      return ok(config, db.roomTypes[idx]);
    }
    if (method === 'DELETE') {
      db.roomTypes.splice(idx, 1);
      saveMockDb(db);
      return ok(config, null, 204);
    }
  }

  if (path === '/pms/rooms/') {
    if (method === 'GET') {
      const filtered = db.rooms.filter((r) => !hotelId || r.hotel === hotelId);
      const list = filtered.length > 0 ? filtered : db.rooms;
      return ok(config, list.map((r) => enrichRoom(r, db)));
    }
    if (method === 'POST') {
      const created = {
        id: uid('room'),
        room_number: String(body.room_number || body.number || '105'),
        floor: Number(body.floor ?? 1),
        room_type: body.room_type || db.roomTypes[0]?.id || 'rt-std',
        price_per_night: Number(body.price_per_night ?? body.price ?? 4500),
        status: body.status || 'Available',
        is_smoking: !!body.is_smoking,
        is_active: body.is_active !== undefined ? !!body.is_active : true,
        remarks: body.remarks || '',
        amenities: body.amenities || ['amen-1', 'amen-2'],
        hotel: hotelId,
      };
      db.rooms.unshift(created);
      saveMockDb(db);
      return ok(config, enrichRoom(created, db), 201);
    }
  }

  const roomMatch = path.match(/^\/pms\/rooms\/([^/]+)\/$/);
  if (roomMatch) {
    const targetId = roomMatch[1];
    const idx = db.rooms.findIndex((r) => r.id === targetId);
    if (idx === -1) return fail(config, 404, { detail: 'Room not found' });

    if (method === 'GET') return ok(config, enrichRoom(db.rooms[idx], db));
    if (method === 'PATCH' || method === 'PUT') {
      db.rooms[idx] = { ...db.rooms[idx], ...body, id: targetId };
      saveMockDb(db);
      return ok(config, enrichRoom(db.rooms[idx], db));
    }
    if (method === 'DELETE') {
      db.rooms.splice(idx, 1);
      saveMockDb(db);
      return ok(config, null, 204);
    }
  }

  if (path === '/pms/amenities/') {
    if (method === 'GET') return ok(config, db.amenities);
    if (method === 'POST') {
      const created = {
        ...body,
        id: uid('amen'),
        status: body.status || 'active',
        createdAt: new Date().toISOString().split('T')[0],
      };
      db.amenities.unshift(created);
      saveMockDb(db);
      return ok(config, created, 201);
    }
  }

  const amenMatch = path.match(/^\/pms\/amenities\/([^/]+)\/$/);
  if (amenMatch) {
    const targetId = amenMatch[1];
    const idx = db.amenities.findIndex((a) => a.id === targetId);
    if (idx === -1) return fail(config, 404, { detail: 'Amenity not found' });

    if (method === 'GET') return ok(config, db.amenities[idx]);
    if (method === 'PATCH' || method === 'PUT') {
      db.amenities[idx] = { ...db.amenities[idx], ...body, id: targetId };
      saveMockDb(db);
      return ok(config, db.amenities[idx]);
    }
    if (method === 'DELETE') {
      db.amenities.splice(idx, 1);
      saveMockDb(db);
      return ok(config, null, 204);
    }
  }

  if (path === '/pms/guests/') {
    if (method === 'GET') {
      const filtered = db.guests.filter((g) => !hotelId || g.hotel === hotelId);
      const list = filtered.length > 0 ? filtered : db.guests;
      return ok(config, list);
    }
    if (method === 'POST') {
      const created = {
        id: uid('guest'),
        name: body.name || 'New Guest',
        email: body.email || '',
        phone: body.phone || '',
        id_type: body.id_type || 'Passport',
        id_number: body.id_number || '',
        nationality: body.nationality || 'Indian',
        address: body.address || '',
        city: body.city || '',
        vip_status: !!body.vip_status,
        vipTier: body.vip_tier || body.vipTier || 'Regular Member',
        totalBookings: Number(body.total_bookings ?? body.totalBookings ?? 0),
        totalSpent: Number(body.total_spent ?? body.totalSpent ?? 0),
        checkIn: body.check_in || body.checkIn || '',
        checkOut: body.check_out || body.checkOut || '',
        checkInTime: body.check_in_time || body.checkInTime || '',
        checkOutTime: body.check_out_time || body.checkOutTime || '',
        id_proof_photo_url: body.id_proof_photo_url || '',
        created_at: new Date().toISOString(),
        hotel: hotelId,
      };
      db.guests.unshift(created);
      saveMockDb(db);
      return ok(config, created, 201);
    }
  }

  const guestMatch = path.match(/^\/pms\/guests\/([^/]+)\/$/);
  if (guestMatch) {
    const targetId = guestMatch[1];
    const idx = db.guests.findIndex((g) => g.id === targetId);
    if (idx === -1) return fail(config, 404, { detail: 'Guest not found' });

    if (method === 'GET') return ok(config, db.guests[idx]);
    if (method === 'PATCH' || method === 'PUT') {
      const g = db.guests[idx];
      db.guests[idx] = {
        ...g,
        name: body.name ?? g.name,
        email: body.email ?? g.email,
        phone: body.phone ?? g.phone,
        id_type: body.id_type ?? g.id_type,
        id_number: body.id_number ?? g.id_number,
        nationality: body.nationality ?? g.nationality,
        address: body.address ?? g.address,
        city: body.city ?? g.city,
        vip_status: body.vip_status !== undefined ? !!body.vip_status : g.vip_status,
        vipTier: body.vip_tier ?? body.vipTier ?? g.vipTier,
        totalBookings:
          body.total_bookings !== undefined || body.totalBookings !== undefined
            ? Number(body.total_bookings ?? body.totalBookings)
            : g.totalBookings,
        totalSpent:
          body.total_spent !== undefined || body.totalSpent !== undefined
            ? Number(body.total_spent ?? body.totalSpent)
            : g.totalSpent,
        checkIn: body.check_in ?? body.checkIn ?? g.checkIn,
        checkOut: body.check_out ?? body.checkOut ?? g.checkOut,
        checkInTime: body.check_in_time ?? body.checkInTime ?? g.checkInTime,
        checkOutTime: body.check_out_time ?? body.checkOutTime ?? g.checkOutTime,
        id_proof_photo_url: body.id_proof_photo_url ?? g.id_proof_photo_url,
      };
      saveMockDb(db);
      return ok(config, db.guests[idx]);
    }
    if (method === 'DELETE') {
      db.guests.splice(idx, 1);
      saveMockDb(db);
      return ok(config, null, 204);
    }
  }

  if (path === '/pms/bookings/') {
    if (method === 'GET') {
      const filtered = db.bookings.filter((b) => !hotelId || b.hotel === hotelId);
      const list = filtered.length > 0 ? filtered : db.bookings;
      return ok(config, list.map((b) => enrichBooking(b, db)));
    }
    if (method === 'POST') {
      const created = {
        id: uid('bk'),
        guest: body.guest || db.guests[0]?.id || 'guest-1',
        room: body.room || db.rooms[0]?.id || 'room-101',
        check_in_date: body.check_in_date || new Date().toISOString().split('T')[0],
        check_out_date:
          body.check_out_date || new Date(Date.now() + 86400000).toISOString().split('T')[0],
        check_in_time: body.check_in_time || '14:00',
        check_out_time: body.check_out_time || '11:00',
        status: (body.status || 'Confirmed') as any,
        payment_status: (body.payment_status || 'Unpaid') as any,
        total_amount: String(body.total_amount ?? 0),
        paid_amount: String(body.paid_amount ?? 0),
        adults: Number(body.adults ?? 1),
        children: Number(body.children ?? 0),
        special_requests: body.special_requests || '',
        hotel: hotelId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      db.bookings.unshift(created);
      const gIdx = db.guests.findIndex((g) => g.id === created.guest);
      if (gIdx !== -1) {
        db.guests[gIdx].totalBookings += 1;
        db.guests[gIdx].totalSpent += parseFloat(created.total_amount) || 0;
      }
      saveMockDb(db);
      return ok(config, enrichBooking(created, db), 201);
    }
  }

  const bkMatch = path.match(/^\/pms\/bookings\/([^/]+)\/$/);
  if (bkMatch) {
    const targetId = bkMatch[1];
    const idx = db.bookings.findIndex((b) => b.id === targetId);
    if (idx === -1) return fail(config, 404, { detail: 'Booking not found' });

    if (method === 'GET') return ok(config, enrichBooking(db.bookings[idx], db));
    if (method === 'PATCH' || method === 'PUT') {
      const updated = {
        ...db.bookings[idx],
        ...body,
        total_amount:
          body.total_amount !== undefined ? String(body.total_amount) : db.bookings[idx].total_amount,
        paid_amount:
          body.paid_amount !== undefined ? String(body.paid_amount) : db.bookings[idx].paid_amount,
        updated_at: new Date().toISOString(),
        id: targetId,
      };
      db.bookings[idx] = updated;

      // Sync room occupancy status cleanly on booking lifecycle change
      const roomIdx = db.rooms.findIndex(
        (r) => r.id === updated.room || r.room_number === updated.room
      );
      if (roomIdx !== -1) {
        if (updated.status === 'CheckedIn') db.rooms[roomIdx].status = 'Occupied';
        else if (updated.status === 'CheckedOut' || updated.status === 'Cancelled')
          db.rooms[roomIdx].status = 'Available';
      }

      saveMockDb(db);
      return ok(config, enrichBooking(updated, db));
    }
    if (method === 'DELETE') {
      db.bookings.splice(idx, 1);
      saveMockDb(db);
      return ok(config, null, 204);
    }
  }

  // ── 5. Restaurant ───────────────────────────────────────────────────────
  if (path === '/restaurant/menu-items/') {
    if (method === 'GET') return ok(config, db.menuItems);
    if (method === 'POST') {
      const created = {
        id: uid('menu'),
        name: body.name || 'New Dish',
        category: body.category || 'main_course',
        foodType: body.foodType || body.food_type || 'veg',
        price: Number(body.price ?? 250),
        discountPrice: body.discountPrice ?? body.discount_price,
        description: body.description || '',
        available: body.available !== undefined ? !!body.available : true,
        preparationTime: Number(body.preparationTime ?? body.preparation_time ?? 15),
        image:
          body.image ||
          'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=500&q=80',
        spiceLevel: body.spiceLevel || body.spice_level || 'none',
        isFeatured: !!(body.isFeatured ?? body.is_featured),
        popularity: 0,
        hotel: hotelId,
      };
      db.menuItems.unshift(created);
      saveMockDb(db);
      return ok(config, created, 201);
    }
  }

  const menuMatch = path.match(/^\/restaurant\/menu-items\/([^/]+)\/$/);
  if (menuMatch) {
    const targetId = menuMatch[1];
    const idx = db.menuItems.findIndex((m) => m.id === targetId);
    if (idx === -1) return fail(config, 404, { detail: 'Menu item not found' });

    if (method === 'GET') return ok(config, db.menuItems[idx]);
    if (method === 'PATCH' || method === 'PUT') {
      db.menuItems[idx] = { ...db.menuItems[idx], ...body, id: targetId };
      saveMockDb(db);
      return ok(config, db.menuItems[idx]);
    }
    if (method === 'DELETE') {
      db.menuItems.splice(idx, 1);
      saveMockDb(db);
      return ok(config, null, 204);
    }
  }

  if (path === '/restaurant/orders/') {
    if (method === 'GET') return ok(config, db.orders);
    if (method === 'POST') {
      const rawItems = Array.isArray(body.items) ? body.items : [];
      const orderItems = rawItems.map((i: any) => {
        const menuItem = db.menuItems.find((m) => m.id === (i.menuItemId || i.menu_item));
        const unitPrice = menuItem ? Number(menuItem.discountPrice || menuItem.price) : Number(i.price || 250);
        return {
          menu_item: i.menuItemId || i.menu_item || '',
          menu_item_name: menuItem?.name || i.name || 'Dish Item',
          quantity: Number(i.quantity || 1),
          unit_price: unitPrice,
          notes: i.notes || '',
        };
      });
      const totalAmount = orderItems.reduce(
        (sum: number, item: any) => sum + item.unit_price * item.quantity,
        0
      );
      const created = {
        id: uid('ord'),
        kot_number: `KOT-${Math.floor(1000 + Math.random() * 9000)}`,
        customer_name: body.customer_name || body.customerName || 'Walk-in Guest',
        order_type: body.type || body.order_type || 'dine_in',
        table_number: body.inputTableNumber || body.table_number || body.tableNumber || '',
        room_number: body.inputRoomNumber || body.room_number || body.roomNumber || '',
        items: orderItems,
        total_amount: String(totalAmount),
        status: body.status || 'pending',
        payment_status: body.paymentStatus || body.payment_status || 'pending',
        payment_method: body.paymentMethod || body.payment_method || 'cash',
        estimated_time: Number(body.estimatedTime ?? 20),
        source: body.inputRoomNumber
          ? 'qr_room'
          : body.inputTableNumber
          ? 'qr_table'
          : 'direct',
        hotel: body.hotel || hotelId,
        created_at: new Date().toISOString(),
      };
      db.orders.unshift(created);
      const tax = Math.round(totalAmount * 0.05);
      db.invoices.unshift({
        id: `inv-${created.id}`,
        order: created.id,
        total_amount: totalAmount,
        tax_amount: tax,
        net_amount: totalAmount + tax,
        payment_status: created.payment_status === 'paid' ? 'PAID' : 'UNPAID',
        payment_method: String(created.payment_method || 'CASH').toUpperCase(),
        created_at: created.created_at,
        hotel: created.hotel,
      });
      saveMockDb(db);
      return ok(config, created, 201);
    }
  }

  const orderMatch = path.match(/^\/restaurant\/orders\/([^/]+)\/$/);
  if (orderMatch) {
    const targetId = orderMatch[1];
    const idx = db.orders.findIndex((o) => o.id === targetId);
    if (idx === -1) return fail(config, 404, { detail: 'Order not found' });

    if (method === 'GET') return ok(config, db.orders[idx]);
    if (method === 'PATCH' || method === 'PUT') {
      db.orders[idx] = { ...db.orders[idx], ...body, id: targetId };
      saveMockDb(db);
      return ok(config, db.orders[idx]);
    }
    if (method === 'DELETE') {
      db.orders.splice(idx, 1);
      saveMockDb(db);
      return ok(config, null, 204);
    }
  }

  if (path === '/restaurant/tables/') {
    if (method === 'GET') return ok(config, db.tables);
    if (method === 'POST') {
      const created = {
        ...body,
        id: uid('tbl'),
        hotelId,
      };
      db.tables.push(created);
      saveMockDb(db);
      return ok(config, created, 201);
    }
  }

  const tableMatch = path.match(/^\/restaurant\/tables\/([^/]+)\/$/);
  if (tableMatch) {
    const targetId = tableMatch[1];
    const idx = db.tables.findIndex((t) => t.id === targetId);
    if (idx === -1) return fail(config, 404, { detail: 'Table not found' });

    if (method === 'GET') return ok(config, db.tables[idx]);
    if (method === 'PATCH' || method === 'PUT') {
      db.tables[idx] = { ...db.tables[idx], ...body, id: targetId };
      saveMockDb(db);
      return ok(config, db.tables[idx]);
    }
    if (method === 'DELETE') {
      db.tables.splice(idx, 1);
      saveMockDb(db);
      return ok(config, null, 204);
    }
  }

  if (path === '/restaurant/reservations/') {
    if (method === 'GET') return ok(config, db.reservations);
    if (method === 'POST') {
      const created = {
        ...body,
        id: uid('res'),
        hotelId,
      };
      db.reservations.unshift(created);
      saveMockDb(db);
      return ok(config, created, 201);
    }
  }

  const resMatch = path.match(/^\/restaurant\/reservations\/([^/]+)\/$/);
  if (resMatch) {
    const targetId = resMatch[1];
    const idx = db.reservations.findIndex((r) => r.id === targetId);
    if (idx === -1) return fail(config, 404, { detail: 'Reservation not found' });

    if (method === 'GET') return ok(config, db.reservations[idx]);
    if (method === 'PATCH' || method === 'PUT') {
      db.reservations[idx] = { ...db.reservations[idx], ...body, id: targetId };
      saveMockDb(db);
      return ok(config, db.reservations[idx]);
    }
    if (method === 'DELETE') {
      db.reservations.splice(idx, 1);
      saveMockDb(db);
      return ok(config, null, 204);
    }
  }

  if (path === '/restaurant/invoices/') {
    if (method === 'GET') return ok(config, db.invoices);
  }

  const invPayMatch = path.match(/^\/restaurant\/invoices\/([^/]+)\/add-payment\/$/);
  if (invPayMatch && method === 'POST') {
    const rawId = invPayMatch[1];
    const inv = db.invoices.find((i) => i.id === rawId || i.id === `inv-${rawId}` || i.order === rawId);
    if (!inv) return fail(config, 404, { detail: 'Invoice not found' });
    inv.payment_status = 'PAID';
    inv.payment_method = (body.payment_method || inv.payment_method || 'UPI').toUpperCase();
    saveMockDb(db);
    return ok(config, inv);
  }

  const invMatch = path.match(/^\/restaurant\/invoices\/([^/]+)\/$/);
  if (invMatch && method === 'GET') {
    const rawId = invMatch[1];
    const inv = db.invoices.find((i) => i.id === rawId || i.id === `inv-${rawId}` || i.order === rawId);
    if (!inv) return fail(config, 404, { detail: 'Invoice not found' });
    return ok(config, inv);
  }

  // ── 6. Reports & Dashboards ─────────────────────────────────────────────
  if (path === '/reports/dashboard/super/' && method === 'GET') {
    const range = params.range || '30d';
    const scale = range === '7d' ? 0.35 : range === '90d' ? 2.2 : range === '1y' ? 4.8 : 1;
    const totalRevenue = db.subscriptions
      .filter((s) => ['Paid', 'Succeeded'].includes(s.status))
      .reduce((sum, s) => sum + (parseFloat(s.amount) || 0), 0);
    const totalAdmins = db.admins.filter((a) => a.role !== 'super_admin').length;
    const inactiveUsers = db.admins.filter((a) => a.status !== 'active').length;
    const rawPlans = localStorage.getItem('hms-subscription-plans');
    const plansCount = rawPlans ? JSON.parse(rawPlans).length : 3;

    const overview = revenueChartData.map((r) => ({
      month: r.month,
      revenue: Math.round(r.revenue * scale),
      bookings: Math.round(r.bookings * scale),
    }));

    return ok(config, {
      superadmin_metrics: {
        total_hotels: db.hotels.length,
        total_hotel_admins: totalAdmins,
        total_inactive_users: inactiveUsers,
        total_subscription_plans: plansCount,
        total_revenue: totalRevenue || 184988,
      },
      stats: {
        revenue: totalRevenue || 184988,
        totalBookings: db.bookings.length * 42,
        occupancyRate: 82,
      },
      revenue_overview: overview,
      recentBookings: db.bookings.slice(0, 5).map((b) => enrichBooking(b, db)),
      recentActivities: [],
    });
  }

  if (path === '/reports/dashboard/hotel/' && method === 'GET') {
    return ok(config, computeHotelDashboard(hotelId));
  }

  if (path === '/reports/revenue/' && method === 'GET') {
    return ok(config, [
      { name: 'Mon', rooms: 42000, restaurant: 12500, other: 4500 },
      { name: 'Tue', rooms: 48500, restaurant: 14200, other: 5100 },
      { name: 'Wed', rooms: 45000, restaurant: 13800, other: 4900 },
      { name: 'Thu', rooms: 53000, restaurant: 16400, other: 6200 },
      { name: 'Fri', rooms: 68000, restaurant: 21500, other: 8400 },
      { name: 'Sat', rooms: 74500, restaurant: 26800, other: 9500 },
      { name: 'Sun', rooms: 62000, restaurant: 22400, other: 7800 },
    ]);
  }

  if (path === '/reports/occupancy/' && method === 'GET') {
    return ok(config, [
      { name: 'Mon', standard: 72, deluxe: 68, suite: 55, presidential: 40 },
      { name: 'Tue', standard: 76, deluxe: 74, suite: 60, presidential: 50 },
      { name: 'Wed', standard: 74, deluxe: 70, suite: 58, presidential: 45 },
      { name: 'Thu', standard: 82, deluxe: 80, suite: 68, presidential: 60 },
      { name: 'Fri', standard: 91, deluxe: 88, suite: 82, presidential: 80 },
      { name: 'Sat', standard: 96, deluxe: 94, suite: 90, presidential: 100 },
      { name: 'Sun', standard: 85, deluxe: 82, suite: 75, presidential: 70 },
    ]);
  }

  if (path === '/reports/room-distribution/' && method === 'GET') {
    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'];
    const dist = db.roomTypes.map((rt, idx) => ({
      name: rt.name,
      value: db.rooms.filter((r) => r.room_type === rt.id).length || 2,
      color: colors[idx % colors.length],
    }));
    return ok(config, dist);
  }

  if (path === '/reports/performance/' && method === 'GET') {
    const hd = computeHotelDashboard(hotelId);
    return ok(config, {
      totalRevenue: hd.metrics.revenue_mtd,
      totalBookings: hd.metrics.total_bookings_mtd,
      avgOccupancy: hd.metrics.occupancy_rate,
      topRoomType: db.roomTypes[1]?.name || 'Deluxe Room',
      foodSales: hd.metrics.mtd_restaurant_rev,
    });
  }

  // ── 7. Notifications ────────────────────────────────────────────────────
  if (path === '/communication/notifications/') {
    if (method === 'GET') {
      const authUser = getCurrentAuthUserFromStorage();
      const sorted = db.notifications
        .slice()
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

      if (!authUser || authUser.role === 'super_admin') {
        return ok(config, sorted);
      }
      const userHotel = authUser.hotelId || hotelId;
      return ok(
        config,
        sorted.filter((n) => n.send_to === 'all' || !n.target_hotel || n.target_hotel === userHotel)
      );
    }

    if (method === 'POST') {
      const authUser = getCurrentAuthUserFromStorage();
      const targetHotelObj = body.target_hotel
        ? db.hotels.find((h) => h.id === body.target_hotel)
        : null;
      const created = {
        id: uid('notif'),
        title: body.title || 'Announcement',
        message: body.message || '',
        level: (body.level || 'info') as any,
        send_to: (body.send_to || 'all') as 'all' | 'specific',
        target_hotel: body.send_to === 'specific' ? body.target_hotel || hotelId : null,
        hotel_name: targetHotelObj?.name || (body.send_to === 'all' ? 'All Hotels' : undefined),
        is_read: false,
        created_at: new Date().toISOString(),
        created_by: authUser?.id || 'super-1',
        created_by_name: authUser?.name || 'System Admin',
      };
      db.notifications.unshift(created);
      saveMockDb(db);
      return ok(config, created, 201);
    }
  }

  if (path === '/communication/notifications/mark_all_as_read/' && method === 'POST') {
    db.notifications.forEach((n) => {
      n.is_read = true;
    });
    saveMockDb(db);
    return ok(config, { status: 'ok' });
  }

  const notifReadMatch = path.match(/^\/communication\/notifications\/([^/]+)\/read\/$/);
  if (notifReadMatch && method === 'POST') {
    const targetId = notifReadMatch[1];
    const target = db.notifications.find((n) => String(n.id) === String(targetId));
    if (target) {
      target.is_read = true;
      saveMockDb(db);
      return ok(config, target);
    }
    return fail(config, 404, { detail: 'Notification not found' });
  }

  const notifMatch = path.match(/^\/communication\/notifications\/([^/]+)\/$/);
  if (notifMatch) {
    const targetId = notifMatch[1];
    const idx = db.notifications.findIndex((n) => n.id === targetId);
    if (idx === -1) return fail(config, 404, { detail: 'Notification not found' });

    if (method === 'PATCH' || method === 'PUT') {
      db.notifications[idx] = { ...db.notifications[idx], ...body, id: targetId };
      saveMockDb(db);
      return ok(config, db.notifications[idx]);
    }
    if (method === 'DELETE') {
      db.notifications.splice(idx, 1);
      saveMockDb(db);
      return ok(config, null, 204);
    }
  }

  // ── 8. Support Tickets & Inquiries ──────────────────────────────────────
  if (path === '/support/inquiries/') {
    if (method === 'GET') return ok(config, db.inquiries);
    if (method === 'POST') {
      const created = {
        id: `INQ-${Math.floor(100 + Math.random() * 900)}`,
        fullName: body.fullName || body.name || 'Visitor',
        hotelName: body.hotelName || body.businessType || 'Hospitality',
        phone: body.phone || '',
        email: body.email || '',
        businessType: body.businessType || 'hotel',
        message: body.message || '',
        createdAt: new Date().toISOString(),
      };
      db.inquiries.unshift(created);
      saveMockDb(db);
      return ok(config, created, 201);
    }
  }

  const inqMatch = path.match(/^\/support\/inquiries\/([^/]+)\/$/);
  if (inqMatch && method === 'DELETE') {
    const targetId = inqMatch[1];
    db.inquiries = db.inquiries.filter((i) => i.id !== targetId);
    saveMockDb(db);
    return ok(config, null, 204);
  }

  if (path === '/support/') {
    if (method === 'GET') {
      return ok(
        config,
        db.supportTickets.map((t) => {
          const hotel = db.hotels.find((h) => h.id === t.hotel);
          return {
            ...t,
            hotel_details: hotel ? { id: hotel.id, name: hotel.name } : { id: t.hotel, name: 'Grand Palace Hotel' },
          };
        })
      );
    }
    if (method === 'POST') {
      const authUser = getCurrentAuthUserFromStorage();
      const created = {
        id: `TKT-${Math.floor(1000 + Math.random() * 9000)}`,
        subject: body.subject || 'Support Request',
        priority: (body.priority || 'medium') as any,
        status: 'Pending' as const,
        message: body.message || '',
        hotel: hotelId,
        created_by_name: authUser?.name || 'Hotel Admin',
        created_at: new Date().toISOString(),
      };
      db.supportTickets.unshift(created);
      saveMockDb(db);
      return ok(config, created, 201);
    }
  }

  const ticketActionMatch = path.match(/^\/support\/([^/]+)\/(accept|reject|next_status)\/$/);
  if (ticketActionMatch && method === 'POST') {
    const [, targetId, action] = ticketActionMatch;
    const t = db.supportTickets.find((item) => item.id === targetId);
    if (!t) return fail(config, 404, { detail: 'Support ticket not found' });

    if (action === 'accept') t.status = 'Accepted';
    else if (action === 'reject') {
      t.status = 'Rejected';
      t.rejection_reason = body.rejection_reason || '';
    } else if (action === 'next_status') {
      if (t.status === 'Accepted') t.status = 'In Progress';
      else if (t.status === 'In Progress') t.status = 'Solved';
      else if (t.status === 'Solved' || t.status === 'Rejected') t.status = 'Closed';
    }
    saveMockDb(db);
    return ok(config, t);
  }

  const ticketMatch = path.match(/^\/support\/([^/]+)\/$/);
  if (ticketMatch) {
    const targetId = ticketMatch[1];
    const idx = db.supportTickets.findIndex((t) => t.id === targetId);
    if (idx === -1) return fail(config, 404, { detail: 'Support ticket not found' });

    if (method === 'GET') return ok(config, db.supportTickets[idx]);
    if (method === 'PATCH' || method === 'PUT') {
      db.supportTickets[idx] = { ...db.supportTickets[idx], ...body, id: targetId };
      saveMockDb(db);
      return ok(config, db.supportTickets[idx]);
    }
    if (method === 'DELETE') {
      db.supportTickets.splice(idx, 1);
      saveMockDb(db);
      return ok(config, null, 204);
    }
  }

  // Fallback for any unhandled path: return empty list or ok object instead of making a real HTTP request
  return ok(config, method === 'GET' ? [] : body);
}

const apiClient = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
  adapter: offlineAdapter,
});

export const createApiError = (message: string, status = 400, data: any = null) => {
  return new AxiosError(message, 'ERR_BAD_REQUEST', undefined, undefined, {
    data: data ?? { detail: message },
    status,
    statusText: 'Error',
    headers: {},
    config: {} as any,
  });
};

export default apiClient;
