import { notFound } from "next/navigation";
import { AreaPageTemplate } from "@/components/AreaPageTemplate";
import { areaMetadata, getTown } from "@/lib/content/metadata";

export const generateMetadata = () => areaMetadata("town", "ealing");

export default async function CleaningEalingPage() {
  const town = await getTown("ealing");
  if (!town) notFound();
  return <AreaPageTemplate type="town" town={town} />;
}
