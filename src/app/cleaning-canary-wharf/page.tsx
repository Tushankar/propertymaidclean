import { notFound } from "next/navigation";
import { AreaPageTemplate } from "@/components/AreaPageTemplate";
import { areaMetadata, getTown } from "@/lib/content/metadata";

export const generateMetadata = () => areaMetadata("town", "canary-wharf");

export default async function CleaningCanaryWharfPage() {
  const town = await getTown("canary-wharf");
  if (!town) notFound();
  return <AreaPageTemplate type="town" town={town} />;
}
