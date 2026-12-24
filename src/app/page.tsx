import React from "react";
import { SiteFooter, SiteNavbar } from "@/components/NavbarFooter";
import { LandingInteractive } from "@/components/LandingInteractive";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteNavbar />
      <main className="flex-1">
        <LandingInteractive />
      </main>
      <SiteFooter />
    </div>
  );
}
