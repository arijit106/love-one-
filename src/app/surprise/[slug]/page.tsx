import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSurpriseBySlug, toPublicSurprise } from "@/lib/db";
import { RecipientSurpriseClient } from "@/components/RecipientSurpriseClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const record = await getSurpriseBySlug(slug);
  if (!record || !record.is_active) {
    return {
      title: "Surprise Not Found",
      description: "This LOVEONE surprise link could not be found.",
    };
  }

  const displayName = record.recipient_nickname?.trim() || record.recipient_name;
  const title = `A Special Surprise for ${displayName} ❤️`;
  const description = `Someone special created a personalized ${record.occasion} surprise just for ${displayName} on LOVEONE.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      siteName: "LOVEONE",
      ...(record.recipient_image_url
        ? { images: [{ url: record.recipient_image_url, alt: displayName }] }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function SurprisePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const record = await getSurpriseBySlug(slug);
  if (!record || !record.is_active) {
    notFound();
  }

  const publicSurprise = toPublicSurprise(record);
  return <RecipientSurpriseClient surprise={publicSurprise} />;
}
