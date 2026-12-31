import { notFound } from "next/navigation";
import { AreaPageTemplate } from "@/components/AreaPageTemplate";
import { areaMetadata, getCounty } from "@/lib/content/metadata";

export const generateMetadata = () => areaMetadata("county", "buckinghamshire");

export default async function CleaningBuckinghamshirePage() {
  const county = await getCounty("buckinghamshire");
  if (!county) notFound();
  return <AreaPageTemplate type="county" county={county} />;
}
