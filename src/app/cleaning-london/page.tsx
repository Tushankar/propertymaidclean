import { notFound } from "next/navigation";
import { AreaPageTemplate } from "@/components/AreaPageTemplate";
import { areaMetadata, getCounty } from "@/lib/content/metadata";

export const generateMetadata = () => areaMetadata("county", "london");

export default async function CleaningLondonPage() {
  const county = await getCounty("london");
  if (!county) notFound();
  return <AreaPageTemplate type="county" county={county} />;
}
