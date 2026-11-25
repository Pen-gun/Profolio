import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { PersonJsonLd } from "@/components/person-json-ld";

export default function PortfolioLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-accent focus:px-3 focus:py-2 focus:text-accent-foreground">
        Skip to content
      </a>
      <Navbar />
      <main id="main">{children}</main>
      <Footer />
      <PersonJsonLd />
    </>
  );
}
