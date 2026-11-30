import SelectCountry from '@/app/components/SelectCountry';
import Spinner from '@/app/components/Spinner';
import UpdateProfileForm from '@/app/components/UpdateProfileForm';
import { auth } from '@/app/lib/auth';
import { getGuest } from '@/app/lib/data-service';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'Update profile',
};

async function ProfileFormContent() {
  const session = await auth();
  if (!session?.user) redirect('/login');

  const guest = await getGuest(session.user.email);

  return (
    <UpdateProfileForm guest={guest}>
      <SelectCountry
        name="nationality"
        id="nationality"
        className="px-5 py-3 bg-primary-200 text-primary-800 w-full shadow-sm rounded-sm"
        defaultCountry={guest?.nationality}
      />
    </UpdateProfileForm>
  );
}

export default function Page() {
  return (
    <div>
      <h2 className="font-semibold text-2xl text-accent-400 mb-4">Update your guest profile</h2>

      <p className="text-lg mb-8 text-primary-200">
        Providing the following information will make your check-in process faster and smoother. See
        you soon!
      </p>

      <Suspense fallback={<Spinner />}>
        <ProfileFormContent />
      </Suspense>
    </div>
  );
}
