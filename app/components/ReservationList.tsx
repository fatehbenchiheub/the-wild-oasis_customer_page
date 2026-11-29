'use client';

import { useOptimistic } from 'react';
import { BookingWithCabin } from '../lib/data-service';
import ReservationCard from './ReservationCard';
import { deleteBooking } from '../lib/actions';

interface Booking {
  bookings: BookingWithCabin[];
}

function ReservationList({ bookings }: Booking) {
  const [optimisticBookings, optimisticDelete] = useOptimistic(
    bookings,
    (curBookings, bookingId) => {
      return curBookings.filter((booking) => booking.id !== bookingId);
    },
  );

  async function handleDelete(bookingId: number) {
    optimisticDelete(bookingId);
    await deleteBooking(bookingId);
  }
  return (
    <ul className="space-y-6">
      {optimisticBookings.map((booking) => (
        <ReservationCard onDelete={handleDelete} booking={booking} key={booking.id} />
      ))}
    </ul>
  );
}

export default ReservationList;
