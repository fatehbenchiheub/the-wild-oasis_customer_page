import type { Metadata } from 'next';
import CabinList from '../components/CabinList';
import { Suspense } from 'react';
import Spinner from '../components/Spinner';
import Filter from '../components/Filter';
import ReservationReminder from '../components/ReservationReminder';

export const metadata: Metadata = {
  title: 'Cabins',
};

type CabinsParams = {
  searchParams: Promise<{
    capacity?: string | string[];
  }>;
};

async function CabinsContent({ searchParams }: CabinsParams) {
  const { capacity } = await searchParams;
  const rawCapacity = Array.isArray(capacity) ? capacity[0] : capacity;
  const filter = rawCapacity ?? 'all';

  return (
    <Suspense fallback={<Spinner />} key={filter}>
      <CabinList filter={filter} />
      <ReservationReminder />
    </Suspense>
  );
}

export default function Page({ searchParams }: CabinsParams) {
  return (
    <div>
      <h1 className="text-4xl mb-5 text-accent-400 font-medium">Our Luxury Cabins</h1>
      <p className="text-primary-200 text-lg mb-10">
        Cozy yet luxurious cabins, located right in the heart of the Italian Dolomites. Imagine
        waking up to beautiful mountain views, spending your days exploring the dark forests around,
        or just relaxing in your private hot tub under the stars. Enjoy nature&apos;s beauty in your
        own little home away from home. The perfect spot for a peaceful, calm vacation. Welcome to
        paradise.
      </p>
      <div className="flex justify-end mb-8">
        <Suspense fallback={<div className="h-10" />}>
          <Filter />
        </Suspense>
      </div>
      <Suspense fallback={<Spinner />}>
        <CabinsContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
