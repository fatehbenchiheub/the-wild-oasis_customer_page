import { getBooking, getCabin } from '@/app/lib/data-service';
import { Metadata } from 'next';

type BookingIdParams = {
  params: Promise<{
    bookingId: string;
  }>;
};

export async function generateMetadata({ params }: BookingIdParams): Promise<Metadata> {
  const { bookingId } = await params;

  const { id } = await getBooking(Number(bookingId));

  return {
    title: `Edit Booking: ${id}`,
  };
}

export default async function Page({ params }: BookingIdParams) {
  const { bookingId } = await params;
  const booking = await getBooking(Number(bookingId));
  const { cabinId } = booking;
  const { maxCapacity } = await getCabin(Number(cabinId));

  if (!booking) {
    return (
      <div className="max-w-4xl mx-auto my-20 px-6 text-center">
        <p className="text-xl text-primary-300">Booking not found.</p>
      </div>
    );
  }

  const { numGuests, observations } = booking;
  // CHANGE

  return (
    <div>
      <h2 className="font-semibold text-2xl text-accent-400 mb-7">Edit Reservation #{bookingId}</h2>

      <form className="bg-primary-900 py-8 px-12 text-lg flex gap-6 flex-col">
        <div className="space-y-2">
          <label htmlFor="numGuests">How many guests?</label>
          <select
            name="numGuests"
            id="numGuests"
            className="px-5 py-3 bg-primary-200 text-primary-800 w-full shadow-sm rounded-sm"
            required
            defaultValue={numGuests}
          >
            <option value="" key="">
              Select number of guests...
            </option>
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
            className="px-5 py-3 bg-primary-200 text-primary-800 w-full shadow-sm rounded-sm"
            defaultValue={observations}
          />
        </div>

        <div className="flex justify-end items-center gap-6">
          <button className="bg-accent-500 px-8 py-4 text-primary-800 font-semibold hover:bg-accent-600 transition-all disabled:cursor-not-allowed disabled:bg-gray-500 disabled:text-gray-300">
            Update reservation
          </button>
        </div>
      </form>
    </div>
  );
}
