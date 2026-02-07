import { redis } from "@/lib/redis";

function getNow(headers) {
  if (process.env.TEST_MODE === "1") {
    const header = headers.get("x-test-now-ms");
    if (header) {
      return Number(header);
    }
  }
  return Date.now();
}

function ErrorView({ message }) {
  return (
    <div style={{ padding: "40px", textAlign: "center" }}>
      <h1>Paste unavailable</h1>
      <p>{message}</p>
    </div>
  );
}

export default async function Page({ params, headers }) {
  const { id } = await params;
  const key = `paste:${id}`;

  const data = await redis.get(key);

  if (!data) {
    return <ErrorView message="This paste does not exist." />;
  }

  const now = getNow(headers);

  // Check TTL
  if (data.expires_at && now > data.expires_at) {
    await redis.del(key);
    return <ErrorView message="This paste has expired." />;
  }

  // Check views
  if (data.remaining_views !== null) {
    if (data.remaining_views <= 0) {
      await redis.del(key);
      return (
        <ErrorView message="This paste has reached its view limit." />
      );
    }

    const newViews = data.remaining_views - 1;
    data.remaining_views = newViews < 0 ? 0 : newViews;

    await redis.set(key, data);

    if (data.remaining_views === 0) {
      await redis.del(key);
    }
  }

  return (
    <pre style={{ padding: "20px", whiteSpace: "pre-wrap" }}>
      {data.content}
    </pre>
  );
}
