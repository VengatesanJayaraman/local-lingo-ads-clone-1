import { Navigation } from "@/components/ui/navigation";
import { HeroSection } from "@/components/hero-section";
import { AdGeneratorForm } from "@/components/ad-generator-form";
import { PricingSection } from "@/components/pricing-section";
import { Footer } from "@/components/footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <HeroSection />
      <AdGeneratorForm />
      <PricingSection />
      <Footer />
    </div>
  );
};

export default Index;
