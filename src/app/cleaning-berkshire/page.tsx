import { notFound } from "next/navigation";
import { AreaPageTemplate } from "@/components/AreaPageTemplate";
import { areaMetadata, getCounty } from "@/lib/content/metadata";

export const generateMetadata = () => areaMetadata("county", "berkshire");

export default async function CleaningBerkshirePage() {
  const county = await getCounty("berkshire");
  if (!county) notFound();
  return <AreaPageTemplate type="county" county={county} />;
}
