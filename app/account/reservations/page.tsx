import ReservationList from '@/app/components/ReservationList';
import Spinner from '@/app/components/Spinner';
import { auth } from '@/app/lib/auth';
import { getBookings } from '@/app/lib/data-service';
import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'Reservations',
};

async function ReservationsContent() {
  const session = await auth();
  if (!session?.user?.guestId) redirect('/login');

  const bookings = await getBookings(Number(session.user.guestId));

  if (bookings.length === 0) {
    return (
      <p className="text-lg">
        You have no reservations yet. Check out our{' '}
        <Link className="underline text-accent-500" href="/cabins">
          luxury cabins →
        </Link>
      </p>
    );
  }

  return <ReservationList bookings={bookings} />;
}

export default function Page() {
  return (
    <div>
      <h2 className="font-semibold text-2xl text-accent-400 mb-7">Your reservations</h2>

      <Suspense fallback={<Spinner />}>
        <ReservationsContent />
      </Suspense>
    </div>
  );
}
