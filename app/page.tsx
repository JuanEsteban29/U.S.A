import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import WhyChooseUs from "./components/WhyChooseUs";
import BannerIntermedio from "./components/BannerIntermedio";
import FeaturedProducts from "./components/FeaturedProducts";
import Categories from "./components/Categories";
import AboutPreview from "./components/AboutPreview";
import FaqPreview from "./components/FaqPreview";

export default function Home() {
  return (
    <>
      <Navbar />
      <Hero />
      <WhyChooseUs />
      <BannerIntermedio />
      <FeaturedProducts />
      <Categories />
      <AboutPreview />
      <FaqPreview />
    </>
  );
}