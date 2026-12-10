import HeroSection from "@/components/Landing/Hero";
import ProductSectionSupplier from "@/components/shared/ProductSectionSupplier";
import ProductSectionWanted from "@/components/shared/ProductSectionWanted";
import LatestListings from "@/components/shared/LatestListings";
import Reviews from "@/components/shared/Reviews";
import RegionSupplySection from "@/components/shared/RegionSupplySection";
import RegionDemandSection from "@/components/shared/RegionDemandSection";
import TrustedBy from "@/components/shared/TrustedBy";

export const dynamic = "force-dynamic";

const Home = () => {
  return (
    <div>
      <HeroSection />
      <ProductSectionSupplier />
      <LatestListings />
      <RegionSupplySection />
      <ProductSectionWanted />
      <RegionDemandSection />
      <TrustedBy />
      <Reviews />
    </div>
  );
};

export default Home;
