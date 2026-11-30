import { Suspense, type ReactNode } from 'react';
import SideNavigation from '@/app/components/SideNavigation';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="grid grid-cols-[16rem_1fr] h-full gap-12">
      <Suspense fallback={<nav className="border-r border-primary-900" />}>
        <SideNavigation />
      </Suspense>
      <div className="py-1">{children}</div>
    </div>
  );
}
