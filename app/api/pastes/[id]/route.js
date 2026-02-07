import { NextResponse } from "next/server";
import { redis } from "@/lib/redis";

function getNow(req) {
  if (process.env.TEST_MODE === "1") {
    const header = req.headers.get("x-test-now-ms");
    if (header) {
      return Number(header);
    }
  }
  return Date.now();
}

export async function GET(req, context) {
  const params = await context.params;
  const id = params.id;
  const key = `paste:${id}`;

  const data = await redis.get(key);

  if (!data) {
    return NextResponse.json(
      { error: "Not found" },
      { status: 404 }
    );
  }

  const now = getNow(req);

  // Check TTL
  if (data.expires_at && now > data.expires_at) {
    await redis.del(key);
    return NextResponse.json(
      { error: "Not found" },
      { status: 404 }
    );
  }

  // Check view limits safely
  if (data.remaining_views !== null) {
    if (data.remaining_views <= 0) {
      await redis.del(key);
      return NextResponse.json(
        { error: "Not found" },
        { status: 404 }
      );
    }

    const newViews = data.remaining_views - 1;

    // Prevent negative counts
    data.remaining_views = newViews < 0 ? 0 : newViews;

    await redis.set(key, data);

    // If reached zero, delete after serving
    if (data.remaining_views === 0) {
      await redis.del(key);
    }
  }

  return NextResponse.json({
    content: data.content,
    remaining_views: data.remaining_views,
    expires_at: data.expires_at,
  });
}
