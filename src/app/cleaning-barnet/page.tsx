import { notFound } from "next/navigation";
import { AreaPageTemplate } from "@/components/AreaPageTemplate";
import { areaMetadata, getTown } from "@/lib/content/metadata";

export const generateMetadata = () => areaMetadata("town", "barnet");

export default async function CleaningBarnetPage() {
  const town = await getTown("barnet");
  if (!town) notFound();
  return <AreaPageTemplate type="town" town={town} />;
}
