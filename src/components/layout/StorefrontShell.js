'use client';

import { usePathname } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import CartDrawer from '@/components/layout/CartDrawer';
import Toast from '@/components/ui/Toast';
import PromoPopupModal from '@/components/ui/PromoPopupModal';
import WhatsAppFloat from '@/components/ui/WhatsAppFloat';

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
      <PromoPopupModal initialPopup={config?.promoPopup || null} />
      <WhatsAppFloat
        whatsappNumber={config?.business?.whatsappNumber || ''}
        brandName={config?.brandName || 'Icon'}
      />
      <Toast />
    </>
  );
}
