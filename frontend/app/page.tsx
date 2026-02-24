import Link from "next/link";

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
      {/* Includes a top bar, 2 buttons and a buttom bar*/}
      <div className="topBar">
        <img src="FIX"/>
        <h1>TripTribe</h1>
      </div>
      <div className="entry">
        <div className="loginButton">
          <Link href="FIX">
            <img src="FIX"/>
            <h2>Login Here</h2>
          </Link>
        </div>
        <div className="signUpButton">
        <Link href="FIX">
            <img src="FIX"/>
            <h2>Sign Up Now</h2>
          </Link>
        </div>
      </div>
      <div className="bottomBar">
        <h3>Plan trips democratically with your crew</h3>
      </div>
    </main>
  );
}