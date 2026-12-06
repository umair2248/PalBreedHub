import EggsView, { eggsMetadata } from "@/views/EggsView";

export const metadata = eggsMetadata();

export default function Page() {
  return <EggsView />;
}
