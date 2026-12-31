import { z } from "zod";
import { DEMO } from "@/lib/demo/flag";
import { SESSION_COOKIE } from "@/lib/server/auth";
import { recordView } from "@/lib/server/analytics";
import { allow, clientIp } from "@/lib/server/rate-limit";

const body = z.object({
  path: z.string().max(200).regex(/^\/[A-Za-z0-9\-/_]*$/),
  referrer: z.string().max(200),
});

export async function POST(request: Request) {
  const done = new Response(null, { status: 204 });
  if (DEMO) return done;
  try {
    // The owner's own visits are not counted.
    if (request.headers.get("cookie")?.includes(`${SESSION_COOKIE}=`)) return done;
    const parsed = body.safeParse(await request.json());
    if (!parsed.success || parsed.data.path.startsWith("/admin")) return done;
    const ip = await clientIp();
    if (!(await allow(`track:${ip}`, 120, 60))) return done;
    await recordView({
      ...parsed.data,
      ip,
      userAgent: request.headers.get("user-agent") ?? "",
    });
  } catch (error) {
    console.error("Could not record page view:", error);
  }
  return done;
}
