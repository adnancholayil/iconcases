'use client';

import { usePathname } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import CartDrawer from '@/components/layout/CartDrawer';
import Toast from '@/components/ui/Toast';
import AuthModal from '@/components/ui/AuthModal';
import PromoPopupModal from '@/components/ui/PromoPopupModal';

export default function StorefrontShell({ children, config }) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith('/adnangalaxy');

  if (isAdminRoute) {
    return <>{children}</>;
  }

  const showAnnouncement = Boolean(
    config?.announcementEnabled && config?.announcementText
  );

  return (
    <>
      <Navbar
        brandName={config?.brandName}
        announcementText={showAnnouncement ? config.announcementText : ''}
      />
      <main className="flex-1">{children}</main>
      <Footer config={config} />
      <CartDrawer />
      <AuthModal />
      <PromoPopupModal initialPopup={config?.promoPopup || null} />
      <Toast />
    </>
  );
}
