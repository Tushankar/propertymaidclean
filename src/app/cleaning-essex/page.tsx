import { notFound } from "next/navigation";
import { AreaPageTemplate } from "@/components/AreaPageTemplate";
import { areaMetadata, getCounty } from "@/lib/content/metadata";

export const generateMetadata = () => areaMetadata("county", "essex");

export default async function CleaningEssexPage() {
  const county = await getCounty("essex");
  if (!county) notFound();
  return <AreaPageTemplate type="county" county={county} />;
}
