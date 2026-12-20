import { SiteHeader } from "@/components/marketing/header";
import { SiteFooter } from "@/components/marketing/footer";
import { RevealOnScroll } from "@/components/marketing/reveal";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <RevealOnScroll />
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
    </>
  );
}
