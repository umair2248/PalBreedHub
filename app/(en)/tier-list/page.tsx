import TierListView, { tierListMetadata } from "@/views/TierListView";

export const metadata = tierListMetadata("en");

export default function Page() {
  return <TierListView locale="en" />;
}
