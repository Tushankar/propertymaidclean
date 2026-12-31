import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AreaPageTemplate } from "@/components/AreaPageTemplate";
import { areaMetadata, getCounty, getTown } from "@/lib/content/metadata";

/** Every /cleaning-<slug> page, including towns added in the admin. */
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return areaMetadata((await getCounty(slug)) ? "county" : "town", slug);
}

export default async function AreaPage({ params }: Props) {
  const { slug } = await params;
  const county = await getCounty(slug);
  if (county) return <AreaPageTemplate type="county" county={county} />;
  const town = await getTown(slug);
  if (town) return <AreaPageTemplate type="town" town={town} />;
  notFound();
}
