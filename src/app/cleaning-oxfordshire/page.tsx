import { notFound } from "next/navigation";
import { AreaPageTemplate } from "@/components/AreaPageTemplate";
import { areaMetadata, getCounty } from "@/lib/content/metadata";

export const generateMetadata = () => areaMetadata("county", "oxfordshire");

export default async function CleaningOxfordshirePage() {
  const county = await getCounty("oxfordshire");
  if (!county) notFound();
  return <AreaPageTemplate type="county" county={county} />;
}
