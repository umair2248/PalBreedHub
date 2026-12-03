import PassiveGuideView, { passiveGuideMetadata } from "@/views/PassiveGuideView";

export const metadata = passiveGuideMetadata("crafting");

export default function Page() {
  return <PassiveGuideView guideKey="crafting" />;
}
