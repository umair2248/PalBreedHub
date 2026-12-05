import MutationView, { mutationMetadata } from "@/views/MutationView";

export const metadata = mutationMetadata();

export default function Page() {
  return <MutationView />;
}
