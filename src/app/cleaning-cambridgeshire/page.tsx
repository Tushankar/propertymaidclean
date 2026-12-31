import { notFound } from "next/navigation";
import { AreaPageTemplate } from "@/components/AreaPageTemplate";
import { areaMetadata, getCounty } from "@/lib/content/metadata";

export const generateMetadata = () => areaMetadata("county", "cambridgeshire");

export default async function CleaningCambridgeshirePage() {
  const county = await getCounty("cambridgeshire");
  if (!county) notFound();
  return <AreaPageTemplate type="county" county={county} />;
}
