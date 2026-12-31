import { notFound } from "next/navigation";
import { AreaPageTemplate } from "@/components/AreaPageTemplate";
import { areaMetadata, getCounty } from "@/lib/content/metadata";

export const generateMetadata = () => areaMetadata("county", "bedfordshire");

export default async function CleaningBedfordshirePage() {
  const county = await getCounty("bedfordshire");
  if (!county) notFound();
  return <AreaPageTemplate type="county" county={county} />;
}
