import HeroCarousel from '@/components/home/HeroCarousel';
import SupplementCarousel from '@/components/home/SupplementCarousel';
import FormulationsSection from '@/components/home/FormulationsSection';
import BenefitsStrip from '@/components/home/BenefitsStrip';
import RitualSplit from '@/components/home/RitualSplit';
import TestimonialsSection from '@/components/home/TestimonialsSection';
import RecentlyViewed from '@/components/product/RecentlyViewed';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

async function getHomeData() {
  try {
    const [productsRes, collectionsRes, configRes] = await Promise.all([
      fetch(`${API_URL}/products?productType=case`, { next: { revalidate: 60 } }),
      fetch(`${API_URL}/collections?featured=true`, { next: { revalidate: 60 } }),
      fetch(`${API_URL}/storefront/config`, { next: { revalidate: 60 } }),
    ]);

    const productsJson = productsRes.ok ? await productsRes.json() : { data: [] };
    const collectionsJson = collectionsRes.ok ? await collectionsRes.json() : { data: [] };
    const configJson = configRes.ok ? await configRes.json() : { data: null };

    return {
      products: productsJson.data || [],
      collections: collectionsJson.data || [],
      heroSlides: configJson.data?.heroSlides || [],
    };
  } catch {
    return { products: [], collections: [], heroSlides: [] };
  }
}

export default async function HomePage() {
  const { products, collections, heroSlides } = await getHomeData();

  return (
    <>
      <HeroCarousel slides={heroSlides} />
      <SupplementCarousel initialProducts={products} />
      <FormulationsSection collections={collections} />
      <BenefitsStrip />
      <RitualSplit />
      <TestimonialsSection />
      <RecentlyViewed />
    </>
  );
}
