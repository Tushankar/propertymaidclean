import { notFound } from "next/navigation";
import { AreaPageTemplate } from "@/components/AreaPageTemplate";
import { areaMetadata, getTown } from "@/lib/content/metadata";

export const generateMetadata = () => areaMetadata("town", "stratford");

export default async function CleaningStratfordPage() {
  const town = await getTown("stratford");
  if (!town) notFound();
  return <AreaPageTemplate type="town" town={town} />;
}
