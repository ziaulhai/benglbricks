import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Hero } from "@/components/site/Hero";
import { WhatIs } from "@/components/site/WhatIs";
import { BuildSteps } from "@/components/site/BuildSteps";
import { ChooseType } from "@/components/site/ChooseType";
import { DesignsSection } from "@/components/site/DesignsSection";
import { CustomSection } from "@/components/site/CustomSection";
import { GallerySection } from "@/components/site/GallerySection";
import { BeforeAfterSection } from "@/components/site/BeforeAfterSection";
import { HowItWorks } from "@/components/site/HowItWorks";
import { LimitedDrop } from "@/components/site/LimitedDrop";
import { PaymentInstruction } from "@/components/site/PaymentInstruction";
import { PreOrderForm } from "@/components/site/PreOrderForm";
import { FAQSection } from "@/components/site/FAQSection";
import { Footer } from "@/components/site/Footer";
import { Toaster } from "@/components/ui/sonner";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Bengal Bricks — Build What You're Obsessed With" },
      { name: "description", content: "Pre-order your buildable mosaic brick art kit. Limited first drop — only 50 sets. Custom and pre-designed kits from Bengal Bricks." },
      { property: "og:title", content: "Bengal Bricks — First Drop Pre-Order" },
      { property: "og:description", content: "Turn your favorite memories, fandoms, album covers and posters into buildable brick art." },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <Hero />
        <WhatIs />
        <BuildSteps />
        <ChooseType />
        <DesignsSection />
        <CustomSection />
        <GallerySection />
        <BeforeAfterSection />
        <HowItWorks />
        <LimitedDrop />
        <PaymentInstruction />
        <PreOrderForm />
        <FAQSection />
      </main>
      <Footer />
      <Toaster richColors position="top-center" />
    </div>
  );
}
