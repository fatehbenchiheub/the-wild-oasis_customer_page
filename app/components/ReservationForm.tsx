'use client';

import { User } from 'next-auth';
import Image from 'next/image';
import { useReservation } from './ReservationContext';
import { differenceInDays } from 'date-fns';
import { createBooking } from '../lib/actions';
import SubmitButton from './SubmitButton';
interface Cabin {
  id: number;
  name: string;
  maxCapacity: number;
  regularPrice: number;
  discount: number;
  image: string;
  description?: string;
}

type ReservationFormProps = {
  cabin: Cabin;
  user: User;
};

export interface BookingData {
  startDate: Date | undefined;
  endDate: Date | undefined;
  numNights: number | undefined;
  cabinPrice: number;
  cabinId: number;
}

function ReservationForm({ cabin, user }: ReservationFormProps) {
  const { range, resetRange } = useReservation();
  const { maxCapacity, regularPrice, discount, id } = cabin;

  const startDate = range?.from;
  const endDate = range?.to;

  const numNights = startDate && endDate ? differenceInDays(endDate, startDate) : 0;

  const cabinPrice = numNights * (regularPrice - discount);

  const bookingData: BookingData = {
    startDate,
    endDate,
    numNights,
    cabinPrice,
    cabinId: id,
  };

  const createBookingWithData = createBooking.bind(null, bookingData);

  return (
    <div className="scale-[1.01] h-full flex flex-col">
      <div className="bg-primary-800 text-primary-300 px-16 py-2 flex justify-between items-center">
        <p>Logged in as</p>
        <div className="flex gap-4 items-center">
          {user.image && (
            <Image
              referrerPolicy="no-referrer"
              className="h-8 w-8 rounded-full object-cover"
              src={user.image}
              alt={user.name ?? 'User avatar'}
              width={32}
              height={32}
            />
          )}
          <p>{user.name ?? user.email ?? 'Guest'}</p>
        </div>
      </div>

      <form
        action={async (formData) => {
          if (!startDate || !endDate || numNights <= 0) return;
          await createBookingWithData(formData);
          resetRange();
        }}
        className="bg-primary-900 py-10 px-10 text-lg flex gap-5 flex-col flex-1"
      >
        <div className="space-y-2">
          <label htmlFor="numGuests">How many guests?</label>
          <select
            name="numGuests"
            id="numGuests"
            className="px-5 py-3 bg-primary-200 text-primary-800 w-full shadow-sm rounded-sm"
            required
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
            id="observations"
            className="px-5 py-3 bg-primary-200 text-primary-800 w-full shadow-sm rounded-sm"
            placeholder="Any pets, allergies, special requirements, etc.?"
          />
        </div>

        <div className="flex justify-end items-center gap-6">
          {!(startDate && endDate && numNights > 0) ? (
            <p className="text-primary-300 text-base whitespace-nowrap">Start by selecting dates</p>
          ) : (
            <SubmitButton pendingLabel="Reserving...">Reserve now</SubmitButton>
          )}
        </div>
      </form>
    </div>
  );
}

export default ReservationForm;
