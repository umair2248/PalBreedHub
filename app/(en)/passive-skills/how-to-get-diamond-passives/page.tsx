import PassiveGuideView, { passiveGuideMetadata } from "@/views/PassiveGuideView";

export const metadata = passiveGuideMetadata("diamond");

export default function Page() {
  return <PassiveGuideView guideKey="diamond" />;
}
