import { NextResponse } from "next/server";
import { redis } from "@/lib/redis";
import { nanoid } from "nanoid";

export async function POST(req) {
  try {
    const body = await req.json();
    const { content, ttl_seconds, max_views } = body;

    // Validate content
    if (!content || typeof content !== "string") {
      return NextResponse.json(
        { error: "Content is required" },
        { status: 400 }
      );
    }

    // Validate ttl_seconds
    if (ttl_seconds !== undefined) {
      if (!Number.isInteger(ttl_seconds) || ttl_seconds < 1) {
        return NextResponse.json(
          { error: "Invalid ttl_seconds" },
          { status: 400 }
        );
      }
    }

    // Validate max_views
    if (max_views !== undefined) {
      if (!Number.isInteger(max_views) || max_views < 1) {
        return NextResponse.json(
          { error: "Invalid max_views" },
          { status: 400 }
        );
      }
    }

    const id = nanoid();
    const now = Date.now();

    const expires_at = ttl_seconds
      ? now + ttl_seconds * 1000
      : null;

    const pasteData = {
      content,
      remaining_views: max_views ?? null,
      expires_at,
    };

    await redis.set(`paste:${id}`, pasteData);

    const baseUrl =
  process.env.NEXT_PUBLIC_BASE_URL ||
  new URL(req.url).origin;


    return NextResponse.json({
      id,
      url: `${baseUrl}/p/${id}`,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Invalid request" },
      { status: 400 }
    );
  }
}
