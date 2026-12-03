import type { Metadata } from "next";
import type { Locale } from "@/lib/i18n";
import PassivesView, { passivesMetadata } from "@/views/PassivesView";

export async function generateMetadata({ params }: PageProps<"/[locale]/passive-skills">): Promise<Metadata> {
  return passivesMetadata((await params).locale as Locale);
}

export default async function Page({ params }: PageProps<"/[locale]/passive-skills">) {
  return <PassivesView locale={(await params).locale as Locale} />;
}
