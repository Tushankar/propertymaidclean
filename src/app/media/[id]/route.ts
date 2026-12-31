import { db } from "@/lib/server/db";

/** Photos uploaded in the admin. The id is a hash of the file, so a URL never changes content. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [image] = await db<{ mime: string; data: string }>("SELECT mime, data FROM media WHERE id = $1", [id]);
  if (!image) return new Response("Not found", { status: 404 });
  return new Response(Buffer.from(image.data, "base64"), {
    headers: {
      "Content-Type": image.mime,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
