export default async function Home() {
  const base = process.env.NEXT_PUBLIC_API_BASE_URL || "http://backend:8000";
  let health: any = null;

  try {
    const res = await fetch(`${base}/api/health/`, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    health = await res.json();
  } catch (e) {
    health = { status: "error", message: "Backend not reachable" };
  }

  return (
    <main style={{ padding: 24, fontFamily: "sans-serif" }}>
      <h1>TripTribe</h1>
      <p>Skeleton is running.</p>
      <pre>{JSON.stringify(health, null, 2)}</pre>
    </main>
  );
}