import { PublicLayout } from "@/components/layouts/PublicLayout";
import { HeroSection } from "@/components/hero-section";
import { PricingSection } from "@/components/pricing-section";

const Index = () => {
  return (
    <PublicLayout>
      <HeroSection />
      <PricingSection />
    </PublicLayout>
  );
};

export default Index;
