import { notFound } from "next/navigation";
import { AreaPageTemplate } from "@/components/AreaPageTemplate";
import { areaMetadata, getTown } from "@/lib/content/metadata";

export const generateMetadata = () => areaMetadata("town", "luton");

export default async function CleaningLutonPage() {
  const town = await getTown("luton");
  if (!town) notFound();
  return <AreaPageTemplate type="town" town={town} />;
}
