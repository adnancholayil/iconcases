import { notFound } from 'next/navigation';
import ProductDetailClient from '@/components/product/ProductDetailClient';
import {
  API_URL,
  BRAND_NAME,
  SITE_URL,
  absoluteUrl,
  stripTags,
} from '@/lib/seo';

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
      revRes.ok
        ? revRes.json()
        : Promise.resolve({ data: { reviews: [], total: 0, average: 0, breakdown: [] } }),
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
  if (!bundle?.product) {
    return {
      title: 'Product Not Found',
      robots: { index: false, follow: false },
    };
  }

  const p = bundle.product;
  const isAccessory = p.productType === 'accessory';
  const baseDesc = stripTags(p.shortDescription || p.description || '');
  const compatSnippet =
    !isAccessory && Array.isArray(p.compatibility) && p.compatibility.length > 0
      ? ` Compatible with ${p.compatibility.slice(0, 3).join(', ')}.`
      : '';
  const description = `${baseDesc}${compatSnippet} Price: ₹${Number(p.price || 0).toLocaleString('en-IN')}. Shop genuine ${p.category || (isAccessory ? 'tech accessories' : 'mobile cases')} at ${BRAND_NAME}.`.slice(
    0,
    160
  );

  const productImages = Array.from(
    new Set(
      [
        p.image,
        ...(Array.isArray(p.gallery) ? p.gallery : []),
        ...(Array.isArray(p.variants) ? p.variants.map((v) => v?.image) : []),
      ].filter(Boolean)
    )
  ).map(absoluteUrl);

  const keywords = Array.from(
    new Set(
      [
        p.name,
        `${p.name} India`,
        p.category,
        p.collectionSlug,
        isAccessory ? 'tech accessory' : 'mobile case',
        isAccessory ? 'everyday carry gadget' : 'MagSafe case',
        ...(Array.isArray(p.compatibility) ? p.compatibility.slice(0, 5) : []),
        ...(Array.isArray(p.variants) ? p.variants.map((v) => v?.name).filter(Boolean) : []),
        BRAND_NAME,
      ].filter(Boolean)
    )
  );

  const canonicalPath = `/products/${p.slug}`;
  const title = isAccessory
    ? `${p.name} — Buy Online`
    : `${p.name} — Luxury Mobile Case`;

  return {
    title,
    description,
    keywords,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: 'website',
      locale: 'en_IN',
      url: absoluteUrl(canonicalPath),
      siteName: BRAND_NAME,
      title: `${title} | ${BRAND_NAME}`,
      description,
      images: productImages.slice(0, 4).map((url) => ({
        url,
        width: 1000,
        height: 1000,
        alt: p.name,
      })),
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | ${BRAND_NAME}`,
      description,
      images: productImages.length > 0 ? [productImages[0]] : undefined,
    },
  };
}

export default async function ProductDetailPage({ params }) {
  const { slug } = await params;
  const bundle = await getProductBundle(slug);

  if (!bundle?.product) {
    notFound();
  }

  const p = bundle.product;
  const reviews = bundle.reviewsData?.reviews || [];
  const totalReviews = Number(bundle.reviewsData?.total || p.reviewCount || 0);
  const avgRating = Number(bundle.reviewsData?.average || p.rating || 0);
  const isAccessory = p.productType === 'accessory';
  const productUrl = absoluteUrl(`/products/${p.slug}`);

  const allImages = Array.from(
    new Set(
      [
        p.image,
        ...(Array.isArray(p.gallery) ? p.gallery : []),
        ...(Array.isArray(p.variants) ? p.variants.map((v) => v?.image) : []),
      ].filter(Boolean)
    )
  ).map(absoluteUrl);

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    description: stripTags(p.description || p.shortDescription || p.name),
    image: allImages,
    sku: p.sku || p.slug,
    category: p.category || (isAccessory ? 'Tech Accessories' : 'Mobile Cases'),
    brand: {
      '@type': 'Brand',
      name: BRAND_NAME,
    },
    ...(Array.isArray(p.variants) && p.variants.length > 0
      ? { color: p.variants.map((v) => v.name).filter(Boolean).join(', ') }
      : {}),
    offers: {
      '@type': 'Offer',
      url: productUrl,
      priceCurrency: 'INR',
      price: Number(p.price || 0),
      itemCondition: 'https://schema.org/NewCondition',
      availability:
        Number(p.countInStock ?? 10) > 0
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
      seller: {
        '@type': 'Organization',
        name: BRAND_NAME,
      },
      shippingDetails: {
        '@type': 'OfferShippingDetails',
        shippingDestination: {
          '@type': 'DefinedRegion',
          addressCountry: 'IN',
        },
      },
    },
    ...(totalReviews > 0 && avgRating > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: Number(avgRating.toFixed(1)),
            reviewCount: totalReviews,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
    ...(reviews.length > 0
      ? {
          review: reviews.slice(0, 5).map((r) => ({
            '@type': 'Review',
            author: { '@type': 'Person', name: r.authorName || 'Verified Owner' },
            datePublished: r.createdAt
              ? new Date(r.createdAt).toISOString().split('T')[0]
              : undefined,
            reviewBody: stripTags(r.comment || ''),
            name: r.title || undefined,
            reviewRating: {
              '@type': 'Rating',
              ratingValue: Number(r.rating || 5),
              bestRating: 5,
              worstRating: 1,
            },
          })),
        }
      : {}),
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      {
        '@type': 'ListItem',
        position: 2,
        name: isAccessory ? 'Accessories' : 'Mobile Cases',
        item: absoluteUrl(isAccessory ? '/accessories' : '/shop'),
      },
      ...(p.collectionSlug
        ? [
            {
              '@type': 'ListItem',
              position: 3,
              name: p.category || p.collectionSlug,
              item: absoluteUrl(`/collections/${p.collectionSlug}`),
            },
            {
              '@type': 'ListItem',
              position: 4,
              name: p.name,
              item: productUrl,
            },
          ]
        : [
            {
              '@type': 'ListItem',
              position: 3,
              name: p.name,
              item: productUrl,
            },
          ]),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <ProductDetailClient
        product={p}
        related={bundle.related}
        initialReviewsData={bundle.reviewsData}
        socialMedia={bundle.socialMedia}
      />
    </>
  );
}
