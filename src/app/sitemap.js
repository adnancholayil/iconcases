import { API_URL, SITE_URL } from '@/lib/seo';

export const revalidate = 3600; // Refresh sitemap every hour

export default async function sitemap() {
  const now = new Date();

  const staticRoutes = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: `${SITE_URL}/shop`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/accessories`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/contact`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/faq`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/shipping`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/returns`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/privacy`, lastModified: now, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${SITE_URL}/terms`, lastModified: now, changeFrequency: 'yearly', priority: 0.4 },
  ];

  let productRoutes = [];
  let collectionRoutes = [];

  try {
    const [prodRes, colRes] = await Promise.all([
      fetch(`${API_URL}/products?limit=500`, { next: { revalidate: 3600 } }),
      fetch(`${API_URL}/collections`, { next: { revalidate: 3600 } }),
    ]);

    if (prodRes.ok) {
      const json = await prodRes.json();
      productRoutes = (json.data || [])
        .filter((p) => p && p.slug)
        .map((p) => ({
          url: `${SITE_URL}/products/${p.slug}`,
          lastModified: p.updatedAt ? new Date(p.updatedAt) : now,
          changeFrequency: 'weekly',
          priority: 0.85,
        }));
    }

    if (colRes.ok) {
      const json = await colRes.json();
      collectionRoutes = (json.data || [])
        .filter((c) => c && c.slug)
        .map((c) => ({
          url: `${SITE_URL}/collections/${c.slug}`,
          lastModified: c.updatedAt ? new Date(c.updatedAt) : now,
          changeFrequency: 'weekly',
          priority: 0.75,
        }));
    }
  } catch {
    // Keep static routes available even if API is momentarily unreachable during build
  }

  return [...staticRoutes, ...collectionRoutes, ...productRoutes];
}
