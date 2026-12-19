import Navbar from "@/components/homePage/Navbar";
import HeroSection from "@/components/homePage/HeroSection";
import HowItWorksSection from "@/components/homePage/HowItWorksSection";
import FeaturedServicesSection from "@/components/homePage/FeaturedServicesSection";
import CategoriesSection from "@/components/homePage/CategoriesSection";
import ReviewsSection from "@/components/homePage/ReviewsSection";
import FaqSection from "@/components/homePage/FaqSection";
import Footer from "@/components/homePage/Footer";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-white text-neutral-950">
      <Navbar />
      <HeroSection />
      <HowItWorksSection />
      <FeaturedServicesSection />
      <CategoriesSection />
      <ReviewsSection />
      <FaqSection />
      <Footer />
    </main>
  );
}
