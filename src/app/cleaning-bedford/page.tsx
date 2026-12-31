import { notFound } from "next/navigation";
import { AreaPageTemplate } from "@/components/AreaPageTemplate";
import { areaMetadata, getTown } from "@/lib/content/metadata";

export const generateMetadata = () => areaMetadata("town", "bedford");

export default async function CleaningBedfordPage() {
  const town = await getTown("bedford");
  if (!town) notFound();
  return <AreaPageTemplate type="town" town={town} />;
}
