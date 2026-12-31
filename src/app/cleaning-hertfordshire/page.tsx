import { notFound } from "next/navigation";
import { AreaPageTemplate } from "@/components/AreaPageTemplate";
import { areaMetadata, getCounty } from "@/lib/content/metadata";

export const generateMetadata = () => areaMetadata("county", "hertfordshire");

export default async function CleaningHertfordshirePage() {
  const county = await getCounty("hertfordshire");
  if (!county) notFound();
  return <AreaPageTemplate type="county" county={county} />;
}
