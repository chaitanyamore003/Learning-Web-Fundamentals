import LandingPreloader from "../components/landing/LandingPreloader";
import HeroSection from "../components/landing/HeroSection";
import FloatingBanner from "../components/landing/FloatingBanner";
import FeatureTabs from "../components/landing/FeatureTabs";
import StatsBanner from "../components/landing/StatsBanner";
import FeaturesSection from "../components/landing/FeaturesSection";
import CategoryGrid from "../components/landing/CategoryGrid";
import FAQSection from "../components/landing/FAQSection";

export default function LandingPage() {
  return (
    <div className="overflow-hidden bg-cream">
      <LandingPreloader />
      <HeroSection />
      <FloatingBanner />
      <FeatureTabs />
      <StatsBanner />
      <FeaturesSection />
      <CategoryGrid />
      <FAQSection />
    </div>
  );
}
