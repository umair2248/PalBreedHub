import SubTierListView, { subTierListMetadata } from "@/views/SubTierListView";

export const metadata = subTierListMetadata("baseWork");

export default function Page() {
  return <SubTierListView listKey="baseWork" />;
}
