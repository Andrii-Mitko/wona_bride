import Header from "@/components/Header/Header";
import Footer from "@/components/Footer/Footer";
import NewYearBanner from "@/components/NewYear/NewYearBanner/NewYearBanner";
import Snowfall from "@/components/NewYear/Snowfall/Snowfall";
import FestiveCorner from "@/components/NewYear/FestiveCorner/FestiveCorner";

export default function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Snowfall />
      <FestiveCorner />
      <NewYearBanner />

      <Header />

      <main>{children}</main>

      <Footer />
    </>
  );
}
