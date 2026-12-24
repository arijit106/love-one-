import React from "react";
import { SiteFooter, SiteNavbar } from "@/components/NavbarFooter";
import { AdminClient } from "@/components/AdminClient";

export const metadata = {
  title: "Admin Panel",
  description: "LOVEONE administration, moderation, and platform configuration.",
};

export default function AdminPage() {
  return (
    <div className="min-h-screen flex flex-col bg-romantic-mesh">
      <SiteNavbar />
      <main className="flex-1">
        <AdminClient />
      </main>
      <SiteFooter />
    </div>
  );
}
