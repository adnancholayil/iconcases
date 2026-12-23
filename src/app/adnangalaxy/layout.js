export const viewport = {
  themeColor: '#0f261b',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export const metadata = {
  title: 'Icon Admin Console',
  manifest: '/admin-manifest.webmanifest',
  appleWebApp: {
    capable: true,
    title: 'Icon Admin',
    statusBarStyle: 'black-translucent',
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function AdminLayout({ children }) {
  return <>{children}</>;
}
