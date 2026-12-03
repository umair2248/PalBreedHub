import type { Metadata } from "next";
import type { Locale } from "@/lib/i18n";
import TierListView, { tierListMetadata } from "@/views/TierListView";

export async function generateMetadata({ params }: PageProps<"/[locale]/tier-list">): Promise<Metadata> {
  return tierListMetadata((await params).locale as Locale);
}

export default async function Page({ params }: PageProps<"/[locale]/tier-list">) {
  return <TierListView locale={(await params).locale as Locale} />;
}
