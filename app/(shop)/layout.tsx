import Header from "@/components/Header/Header";
import Footer from "@/components/Footer/Footer";
import NewYearBanner from "@/components/NewYear/NewYearBanner/NewYearBanner";
import Snowfall from "@/components/NewYear/Snowfall/Snowfall";
import { isNewYear } from "@/lib/utils/season";
import FestiveCorner from "@/components/NewYear/FestiveCorner/FestiveCorner";

export default function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {isNewYear && <Snowfall />}
      {isNewYear && <FestiveCorner />}
      {isNewYear && <NewYearBanner />}

      <Header />

      <main>{children}</main>

      <Footer />
    </>
  );
}
