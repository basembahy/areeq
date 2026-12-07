'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import Navbar from './Navbar';
import Footer from './Footer';
import CartDrawer from './CartDrawer';
import FloatingWhatsApp from './FloatingWhatsApp';

export default function StoreShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminArea = pathname.startsWith('/admin');

  if (isAdminArea) {
    return <main className="flex-1 min-h-screen bg-obsidian">{children}</main>;
  }

  return (
    <>
      <Navbar />
      <main className="flex-1 w-full overflow-x-clip">{children}</main>
      <Footer />
      <CartDrawer />
      <FloatingWhatsApp />
    </>
  );
}
