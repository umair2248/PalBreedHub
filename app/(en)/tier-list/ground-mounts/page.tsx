import SubTierListView, { subTierListMetadata } from "@/views/SubTierListView";

export const metadata = subTierListMetadata("groundMounts");

export default function Page() {
  return <SubTierListView listKey="groundMounts" />;
}
