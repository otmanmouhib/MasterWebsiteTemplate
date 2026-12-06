import InformationPage from "@/components/InformationPage";
import { getSiteContent } from "@/lib/db";

export default async function CertificationsPage() {
  return <InformationPage label="Certifications" content={await getSiteContent("certifications")} />;
}
