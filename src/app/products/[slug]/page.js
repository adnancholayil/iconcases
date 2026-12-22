import { notFound } from 'next/navigation';
import ProductDetailClient from '@/components/product/ProductDetailClient';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

async function getProductBundle(slug) {
  try {
    const [prodRes, revRes, mediaRes] = await Promise.all([
      fetch(`${API_URL}/products/${slug}`, { next: { revalidate: 60 } }),
      fetch(`${API_URL}/products/${slug}/reviews`, { next: { revalidate: 30 } }),
      fetch(`${API_URL}/storefront/media?productSlug=${encodeURIComponent(slug)}`, {
        next: { revalidate: 60 },
      }),
    ]);

    if (!prodRes.ok) return null;
    const [productJson, reviewsJson, mediaJson] = await Promise.all([
      prodRes.json(),
      revRes.ok ? revRes.json() : Promise.resolve({ data: { reviews: [], total: 0, average: 0, breakdown: [] } }),
      mediaRes.ok ? mediaRes.json() : Promise.resolve({ data: [] }),
    ]);

    return {
      product: productJson.data,
      related: productJson.related || [],
      reviewsData: reviewsJson.data || { reviews: [], total: 0, average: 0, breakdown: [] },
      socialMedia: mediaJson.data || [],
    };
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const bundle = await getProductBundle(slug);
  if (!bundle?.product) return { title: 'Case Not Found — Icon' };
  return {
    title: `${bundle.product.name} — Icon`,
    description: bundle.product.shortDescription,
  };
}

export default async function ProductDetailPage({ params }) {
  const { slug } = await params;
  const bundle = await getProductBundle(slug);

  if (!bundle?.product) {
    notFound();
  }

  return (
    <ProductDetailClient
      product={bundle.product}
      related={bundle.related}
      initialReviewsData={bundle.reviewsData}
      socialMedia={bundle.socialMedia}
    />
  );
}
