import SubTierListView, { subTierListMetadata } from "@/views/SubTierListView";

export const metadata = subTierListMetadata("combat");

export default function Page() {
  return <SubTierListView listKey="combat" />;
}
