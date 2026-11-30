'use server';

import { differenceInDays } from 'date-fns';
import { auth, signIn, signOut } from './auth';
import { revalidatePath } from 'next/cache';
import supabase from './supabase';
import { getBookings, getCabinPrice } from './data-service';
import { redirect } from 'next/navigation';
import { BookingData } from '../components/ReservationForm';

export async function updateGuest(formData: FormData) {
  // 1. Authenticate the user
  const session = await auth();
  if (!session?.user?.guestId) throw new Error('You MUST be logged in');

  // 2. Get the data directly from formData and cast it as a string
  const nationalID = String(formData.get('nationalID') ?? '');
  const nationalityData = String(formData.get('nationality') ?? '');

  // 3. Safety check: Ensure the user actually selected a country
  if (!nationalityData || !nationalityData.includes('%')) {
    throw new Error('Invalid nationality selection');
  }

  // 4. Split the string. Now TypeScript knows it's a string, so no red squiggles!
  const [nationality, countryFlag] = nationalityData.split('%');

  if (!/^[a-zA-Z0-9]{6,12}$/.test(nationalID))
    throw new Error('Please provide a valid National ID');
  // 5. Create the object with ONLY the fields you want to update in the database
  const updateData = {
    nationality,
    countryFlag,
    nationalID,
  };

  // 6. Update guest in Supabase
  const { error } = await supabase
    .from('guests')
    .update(updateData)
    .eq('id', Number(session.user.guestId));

  if (error) {
    console.error(error);
    throw new Error('Guest could not be updated');
  }

  // 7. Revalidate the cache so the new data shows up immediately
  revalidatePath('/account/profile');
}

export async function createBooking(bookingData: BookingData, formData: FormData) {
  const session = await auth();
  if (!session?.user?.guestId) throw new Error('You MUST be logged in');

  if (!bookingData.startDate || !bookingData.endDate) {
    throw new Error('Please select valid reservation dates');
  }

  const startDate = new Date(bookingData.startDate);
  const endDate = new Date(bookingData.endDate);
  const numNights = differenceInDays(endDate, startDate);

  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime()) || numNights <= 0) {
    throw new Error('Please select valid reservation dates');
  }

  const cabinPriceData = await getCabinPrice(bookingData.cabinId);
  if (!cabinPriceData) throw new Error('Cabin not found');

  const cabinPrice = numNights * (cabinPriceData.regularPrice - cabinPriceData.discount);

  const newBooking = {
    cabinId: bookingData.cabinId,
    startDate,
    endDate,
    numNights,
    cabinPrice,
    guestId: Number(session.user.guestId),
    numGuests: Number(formData.get('numGuests')),
    observations: String(formData.get('observations') ?? '').slice(0, 1000),
    extrasPrice: 0,
    totalPrice: cabinPrice,
    isPaid: false,
    hasBreakfast: false,
    status: 'unconfirmed',
  };

  const { error } = await supabase.from('bookings').insert([newBooking]);

  if (error) {
    console.error(error);
    throw new Error('Booking could not be created');
  }

  revalidatePath(`/cabins/${bookingData.cabinId}`, 'page');
  revalidatePath('/cabins');
  revalidatePath('/account/reservations');

  redirect('/cabins/thankyou');
}

export async function deleteBooking(bookingId: number) {
  const session = await auth();
  if (!session?.user?.guestId) throw new Error('You MUST be logged in');

  const guestBookings = await getBookings(Number(session.user.guestId));
  const guestBookingIds = guestBookings.map((booking) => booking.id);

  if (!guestBookingIds.includes(bookingId))
    throw new Error('You are not allowed to delete this booking!');

  const { error } = await supabase.from('bookings').delete().eq('id', bookingId);

  if (error) {
    console.error(error);
    throw new Error('Booking could not be deleted');
  }

  revalidatePath('/account/reservations');
}

export async function updateBooking(formData: FormData) {
  const session = await auth();
  if (!session?.user?.guestId) throw new Error('You MUST be logged in');

  const guestBookings = await getBookings(Number(session.user.guestId));
  const guestBookingIds = guestBookings.map((booking) => booking.id);

  const bookingId = Number(formData.get('bookingId'));

  if (!guestBookingIds.includes(bookingId))
    throw new Error('You are not allowed to update this booking!');

  const updateData = {
    numGuests: Number(formData.get('numGuests')),
    observations: String(formData.get('observations') ?? '').slice(0, 1000),
  };
  const { error } = await supabase
    .from('bookings')
    .update(updateData)
    .eq('id', bookingId)
    .select()
    .single();

  if (error) {
    console.error(error);
    throw new Error('Booking could not be updated');
  }

  revalidatePath('/account/reservations/edit/[bookingId]', 'page');
  revalidatePath(`/account/reservations/edit/${bookingId}`, 'page');
  revalidatePath('/account/reservations', 'page');
  redirect('/account/reservations');
}

export async function signInAction() {
  await signIn('google', { redirectTo: '/account' });
}

export async function signOutAction() {
  await signOut({ redirectTo: '/' });
}
