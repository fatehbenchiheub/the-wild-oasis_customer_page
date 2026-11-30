import Spinner from '@/app/components/Spinner';
import SubmitButton from '@/app/components/SubmitButton';
import { updateBooking } from '@/app/lib/actions';
import { auth } from '@/app/lib/auth';
import { getBooking, getCabin } from '@/app/lib/data-service';
import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { Suspense } from 'react';

type BookingIdParams = {
  params: Promise<{
    bookingId: string;
  }>;
};

export async function generateMetadata({ params }: BookingIdParams): Promise<Metadata> {
  const { bookingId } = await params;
  const booking = await getBooking(Number(bookingId));

  return {
    title: booking ? `Edit Booking: ${booking.id}` : 'Edit Booking',
  };
}

async function EditReservationContent({ params }: BookingIdParams) {
  await connection();

  const session = await auth();
  if (!session?.user?.guestId) redirect('/login');

  const { bookingId } = await params;
  const booking = await getBooking(Number(bookingId));

  if (!booking || booking.guestId !== Number(session.user.guestId)) {
    return (
      <div className="max-w-4xl mx-auto my-20 px-6 text-center">
        <p className="text-xl text-primary-300">Booking not found.</p>
      </div>
    );
  }

  const { cabinId, numGuests, observations } = booking;
  const cabin = await getCabin(Number(cabinId));
  const maxCapacity = cabin?.maxCapacity ?? 1;

  return (
    <div>
      <h2 className="font-semibold text-2xl text-accent-400 mb-7">Edit Reservation #{bookingId}</h2>

      <form
        key={`${booking.id}-${numGuests}-${observations ?? ''}`}
        action={updateBooking}
        className="bg-primary-900 py-8 px-12 text-lg flex gap-6 flex-col"
      >
        <input type="hidden" value={bookingId} name="bookingId" />

        <div className="space-y-2">
          <label htmlFor="numGuests">How many guests?</label>
          <select
            name="numGuests"
            id="numGuests"
            className="px-5 py-3 bg-primary-200 text-primary-800 w-full shadow-sm rounded-sm"
            required
            defaultValue={numGuests}
          >
            <option value="">Select number of guests...</option>
            {Array.from({ length: maxCapacity }, (_, i) => i + 1).map((x) => (
              <option value={x} key={x}>
                {x} {x === 1 ? 'guest' : 'guests'}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label htmlFor="observations">Anything we should know about your stay?</label>
          <textarea
            name="observations"
            id="observations"
            className="px-5 py-3 bg-primary-200 text-primary-800 w-full shadow-sm rounded-sm"
            defaultValue={observations ?? ''}
          />
        </div>

        <div className="flex justify-end items-center gap-6">
          <SubmitButton pendingLabel="Updating...">Update Reservation</SubmitButton>
        </div>
      </form>
    </div>
  );
}

export default function Page({ params }: BookingIdParams) {
  return (
    <Suspense fallback={<Spinner />}>
      <EditReservationContent params={params} />
    </Suspense>
  );
}
