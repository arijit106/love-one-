import React, { Suspense } from "react";
import { SiteFooter, SiteNavbar } from "@/components/NavbarFooter";
import { DashboardClient } from "@/components/DashboardClient";
import { Loader2 } from "lucide-react";

export const metadata = {
  title: "My Surprises",
  description: "Manage, preview, share, edit, and delete your LOVEONE surprise pages.",
};

export default function DashboardPage() {
  return (
    <div className="min-h-screen flex flex-col bg-romantic-mesh">
      <SiteNavbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="py-24 flex items-center justify-center text-rosewood-600 gap-2">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span className="text-sm">Loading dashboard...</span>
            </div>
          }
        >
          <DashboardClient />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
