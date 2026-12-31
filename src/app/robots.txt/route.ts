import { getPublicContent } from "@/lib/content/repository";

export const dynamic = "force-static";
export const revalidate = 300;

export async function GET() {
  const { aiVisibility } = await getPublicContent();
  return new Response(aiVisibility.robotsTxt, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
