import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import CollectionProductsClient from '@/components/shop/CollectionProductsClient';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

async function getCollection(slug) {
  try {
    const res = await fetch(`${API_URL}/collections/${slug}`, { cache: 'no-store' });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const payload = await getCollection(slug);
  if (!payload?.data?.collection) return { title: 'Collection — Icon' };
  return {
    title: `${payload.data.collection.name} — Icon`,
    description: payload.data.collection.description,
  };
}

export default async function CollectionPage({ params }) {
  const { slug } = await params;
  const payload = await getCollection(slug);

  if (!payload?.data?.collection) {
    notFound();
  }

  const { collection, products } = payload.data;

  return (
    <div className="pt-20 md:pt-24">
      {/* Collection Hero Banner */}
      <section className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 mt-4">
        <div className="relative rounded-[24px] overflow-hidden min-h-[280px] md:min-h-[360px] flex items-end bg-forest">
          <img
            src={collection.image}
            alt={collection.name}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-black/15" />

          <div className="relative z-10 p-8 sm:p-12 md:p-14 text-white max-w-2xl">
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-xs text-white/80 hover:text-limepill mb-4 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to all cases
            </Link>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-limepill mb-2">
              {collection.eyebrow}
            </p>
            <h1 className="font-serif text-[46px] sm:text-[60px] leading-none tracking-[-0.015em]">
              {collection.name}
            </h1>
            <p className="mt-3 text-sm sm:text-[15px] text-white/85 max-w-lg leading-relaxed">
              {collection.description}
            </p>
          </div>
        </div>
      </section>

      {/* Collection Products with 3-row Pagination */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 py-10 sm:py-12 md:py-16">
        <CollectionProductsClient
          products={products}
          collectionName={collection.name}
        />
      </section>
    </div>
  );
}
