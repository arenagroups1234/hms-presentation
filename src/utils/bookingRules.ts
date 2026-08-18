import { Booking } from '@/types';

// Robust Date & Time Parser
export const parseDateTime = (dateStr: string, timeStr?: string, defaultHour: number = 0): Date => {
  if (!dateStr) return new Date();
  
  let year = new Date().getFullYear();
  let month = new Date().getMonth();
  let day = new Date().getDate();

  if (dateStr.includes('-')) {
    // YYYY-MM-DD or YYYY-MM-DDT...
    const parts = dateStr.split('T')[0].split('-');
    if (parts.length === 3) {
      year = parseInt(parts[0], 10);
      month = parseInt(parts[1], 10) - 1;
      day = parseInt(parts[2], 10);
    }
  } else if (dateStr.includes('/')) {
    // MM/DD/YYYY or M/D/YYYY
    const parts = dateStr.split('/');
    if (parts.length === 3) {
      month = parseInt(parts[0], 10) - 1;
      day = parseInt(parts[1], 10);
      year = parseInt(parts[2], 10);
    }
  } else {
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      year = d.getFullYear();
      month = d.getMonth();
      day = d.getDate();
    }
  }

  let hours = defaultHour;
  let minutes = 0;
  if (timeStr) {
    const tParts = timeStr.split(':');
    if (tParts.length >= 2) {
      hours = parseInt(tParts[0], 10);
      minutes = parseInt(tParts[1], 10);
    }
  }

  return new Date(year, month, day, hours, minutes, 0);
};

// Rule 1: Prevent Early Check-in before scheduled date
export const validateCheckInDate = (targetBooking: Booking): { valid: boolean; reason?: string } => {
  const now = new Date();
  
  // Normalize scheduled check-in date to 00:00:00
  const checkInDate = parseDateTime(targetBooking.checkIn, targetBooking.checkInTime, 0);
  const checkInDay = new Date(checkInDate.getFullYear(), checkInDate.getMonth(), checkInDate.getDate(), 0, 0, 0);
  
  // Normalize today's date to 00:00:00
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);

  // If scheduled check-in DAY is after today, block early check-in
  if (checkInDay > today) {
    const dateFormatted = checkInDate.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
    return {
      valid: false,
      reason: `Early Check-In Blocked! Booking #${targetBooking.id.toUpperCase()} is scheduled for ${dateFormatted}. You cannot check in before the scheduled date.`
    };
  }
  return { valid: true };
};

// Rule 2: Prevent multiple IN-HOUSE guests in the same room
export const validateRoomInHouseConflict = (
  targetBooking: Booking,
  allBookings: Booking[]
): { valid: boolean; conflictBooking?: Booking; reason?: string } => {
  const activeInHouse = allBookings.find(b =>
    b.id !== targetBooking.id &&
    (b.roomId === targetBooking.roomId || (b.roomNumber && b.roomNumber === targetBooking.roomNumber)) &&
    b.status === 'checked_in'
  );

  if (activeInHouse) {
    return {
      valid: false,
      conflictBooking: activeInHouse,
      reason: `Room ${targetBooking.roomNumber} already has an active In-House guest (${activeInHouse.guestName}, Booking #${activeInHouse.id.toUpperCase()}). Please check out the current guest first!`
    };
  }

  return { valid: true };
};

// Rule 3: 30-Minute Cleaning Buffer between bookings (with Early Checkout Free-Up support)
export const validate30MinCleaningBuffer = (
  roomIdOrNumber: string,
  newCheckIn: string,
  newCheckOut: string,
  newCheckInTime?: string,
  newCheckOutTime?: string,
  allBookings: Booking[] = [],
  excludeBookingId?: string
): { valid: boolean; reason?: string } => {
  const startNew = parseDateTime(newCheckIn, newCheckInTime, 12);
  const endNew = parseDateTime(newCheckOut, newCheckOutTime, 11);

  const BUFFER_MS = 30 * 60 * 1000; // 30 minutes

  for (const b of allBookings) {
    if (excludeBookingId && b.id === excludeBookingId) continue;
    if (b.status === 'cancelled') continue;
    if (b.roomId !== roomIdOrNumber && b.roomNumber !== roomIdOrNumber) continue;

    let existStart = parseDateTime(b.checkIn, b.checkInTime, 12);
    let existEnd = parseDateTime(b.checkOut, b.checkOutTime, 11);

    // Rule: Early Checkout Free-Up! If a guest has ALREADY checked out early,
    // their stay ends at their ACTUAL checkout time, freeing up the room for future bookings!
    if (b.status === 'checked_out') {
      if (b.checkedOutAt) {
        const actualOut = new Date(b.checkedOutAt);
        if (!isNaN(actualOut.getTime())) {
          existEnd = actualOut;
        }
      } else {
        // If scheduled checkOut date is in the future but status is checked_out, effective end is NOW
        const now = new Date();
        if (existEnd > now) {
          existEnd = now;
        }
      }
    }

    // Direct overlap check
    if (startNew < existEnd && endNew > existStart) {
      return {
        valid: false,
        reason: `Booking Conflict! Room ${b.roomNumber} is reserved/occupied by ${b.guestName} until ${existEnd.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`
      };
    }

    // 30-min buffer check after existing booking checkout
    if (startNew >= existEnd && (startNew.getTime() - existEnd.getTime()) < BUFFER_MS) {
      const minAvailableTime = new Date(existEnd.getTime() + BUFFER_MS).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      return {
        valid: false,
        reason: `30-Minute Cleaning Buffer Required! Room ${b.roomNumber} requires a 30-minute housekeeping cleaning gap after Guest ${b.guestName}'s checkout (${existEnd.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}). Earliest allowed check-in is ${minAvailableTime}.`
      };
    }

    // 30-min buffer check before next booking check-in
    if (endNew <= existStart && (existStart.getTime() - endNew.getTime()) < BUFFER_MS) {
      return {
        valid: false,
        reason: `30-Minute Cleaning Buffer Required! Checkout for Room ${b.roomNumber} must end at least 30 minutes before the next booking starts (${b.checkIn}).`
      };
    }
  }

  return { valid: true };
};
