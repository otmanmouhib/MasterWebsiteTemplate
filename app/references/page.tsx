import InformationPage from "@/components/InformationPage";
import { getSiteContent } from "@/lib/db";

export default async function ReferencesPage() {
  return <InformationPage label="Références" content={await getSiteContent("references")} />;
}
