import SubTierListView, { subTierListMetadata } from "@/views/SubTierListView";

export const metadata = subTierListMetadata("flyingMounts");

export default function Page() {
  return <SubTierListView listKey="flyingMounts" />;
}
