import { notFound } from "next/navigation";
import { AreaPageTemplate } from "@/components/AreaPageTemplate";
import { areaMetadata, getTown } from "@/lib/content/metadata";

export const generateMetadata = () => areaMetadata("town", "islington");

export default async function CleaningIslingtonPage() {
  const town = await getTown("islington");
  if (!town) notFound();
  return <AreaPageTemplate type="town" town={town} />;
}
