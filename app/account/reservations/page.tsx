import ReservationList from '@/app/components/ReservationList';
import { auth } from '@/app/lib/auth';
import { getBookings } from '@/app/lib/data-service';
import Link from 'next/link';

/*export interface ReservationItem extends Booking {
  cabins: Pick<Cabin, 'name' | 'image'>;
}*/

export default async function Page() {
  // const bookings: ReservationItem[] = [];
  const session = await auth();
  const bookings = await getBookings(Number(session?.user?.guestId));

  return (
    <div>
      <h2 className="font-semibold text-2xl text-accent-400 mb-7">Your reservations</h2>

      {bookings.length === 0 ? (
        <p className="text-lg">
          You have no reservations yet. Check out our{' '}
          <Link className="underline text-accent-500" href="/cabins">
            luxury cabins →
          </Link>
        </p>
      ) : (
        <ReservationList bookings={bookings} />
      )}
    </div>
  );
}
