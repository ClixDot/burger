import { StoreProvider } from '@/lib/store';
import { Navigation } from '@/components/navigation/Navigation';
import { Experience } from '@/components/hero/Experience';
import { Ingredients } from '@/components/storytelling/Ingredients';
import { Story } from '@/components/storytelling/Story';
import { Film } from '@/components/storytelling/Film';
import { BestSellers } from '@/components/products/BestSellers';
import { OrderExperience } from '@/components/products/OrderExperience';
import { Visit } from '@/components/storytelling/Visit';
import { Footer } from '@/components/footer/Footer';
import { Loader } from '@/components/ui/Loader';
import { Cursor } from '@/components/ui/Cursor';
import { ScrollProgress } from '@/components/ui/ScrollProgress';
import { CartDrawer, ProductModal } from '@/components/ui/Overlays';
import { Reveals } from '@/components/ui/Reveals';

export default function Home() {
  return (
    <StoreProvider>
      <Loader />
      <ScrollProgress />
      <Navigation />
      <main>
        {/* 01–05: hero, approach, exploded story, assembly, signature collection — one pinned timeline */}
        <Experience />
        <Ingredients />
        <Story />
        <Film />
        <BestSellers />
        <OrderExperience />
        <Visit />
      </main>
      <Footer />
      <CartDrawer />
      <ProductModal />
      <Cursor />
      <Reveals />
    </StoreProvider>
  );
}
