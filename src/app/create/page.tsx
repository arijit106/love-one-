import React, { Suspense } from "react";
import { SiteFooter, SiteNavbar } from "@/components/NavbarFooter";
import { SurpriseWizard } from "@/components/SurpriseWizard";
import { Loader2 } from "lucide-react";

export const metadata = {
  title: "Create Your Surprise",
  description:
    "Design a personalized AI-powered surprise page for someone special in minutes.",
};

export default function CreatePage() {
  return (
    <div className="min-h-screen flex flex-col bg-romantic-mesh">
      <SiteNavbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="min-h-[60vh] flex items-center justify-center text-rosewood-600 gap-2">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span className="text-sm font-medium">Loading wizard...</span>
            </div>
          }
        >
          <SurpriseWizard />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
