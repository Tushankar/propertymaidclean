import { notFound } from "next/navigation";
import { AreaPageTemplate } from "@/components/AreaPageTemplate";
import { areaMetadata, getCounty } from "@/lib/content/metadata";

export const generateMetadata = () => areaMetadata("county", "northamptonshire");

export default async function CleaningNorthamptonshirePage() {
  const county = await getCounty("northamptonshire");
  if (!county) notFound();
  return <AreaPageTemplate type="county" county={county} />;
}
