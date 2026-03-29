export const metadata = {
    title: "TripTribe",
    description: "Plan all trip activities, accommodations, and more all in one place together.",
};

export default function LandingPage() {
    return (
        <>
            <main className="hero">
                {/* Left side: Logo */}
                <div className="logoContainer">
                    <img src="/triptribelogo.png" alt="TripTribe Logo" className="logo" />
                </div>

                {/* Right side: Text content */}
                <div className="textContainer">

                    <h1>TripTribe</h1>
                    <p>Plan all trip activities, accommodations, and more all in one place together.</p>
                    <a href="/signup" className="ctaButton">Start Planning Now</a>
                </div>
            </main>
        </>
    );
}