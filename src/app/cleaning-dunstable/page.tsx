import { notFound } from "next/navigation";
import { AreaPageTemplate } from "@/components/AreaPageTemplate";
import { areaMetadata, getTown } from "@/lib/content/metadata";

export const generateMetadata = () => areaMetadata("town", "dunstable");

export default async function CleaningDunstablePage() {
  const town = await getTown("dunstable");
  if (!town) notFound();
  return <AreaPageTemplate type="town" town={town} />;
}
