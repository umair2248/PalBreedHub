import PassivesView, { passivesMetadata } from "@/views/PassivesView";

export const metadata = passivesMetadata("en");

export default function Page() {
  return <PassivesView locale="en" />;
}
