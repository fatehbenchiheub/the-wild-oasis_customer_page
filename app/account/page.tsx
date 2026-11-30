import type { Metadata } from 'next';
import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import Spinner from '@/app/components/Spinner';
import { auth } from '../lib/auth';

export const metadata: Metadata = {
  title: 'Guest area',
};

async function WelcomeMessage() {
  const session = await auth();
  if (!session?.user) redirect('/login');

  const firstName = session.user.name?.split(' ').at(0) ?? 'Guest';

  return <h2 className="font-semibold text-2xl text-accent-400 mb-7">Welcome, {firstName}</h2>;
}

export default function Page() {
  return (
    <Suspense fallback={<Spinner />}>
      <WelcomeMessage />
    </Suspense>
  );
}
