import { notFound } from "next/navigation";
import { AreaPageTemplate } from "@/components/AreaPageTemplate";
import { areaMetadata, getTown } from "@/lib/content/metadata";

export const generateMetadata = () => areaMetadata("town", "clapham");

export default async function CleaningClaphamPage() {
  const town = await getTown("clapham");
  if (!town) notFound();
  return <AreaPageTemplate type="town" town={town} />;
}
