
import TripButton from "./TripButton"; // client component
import styles from "../../dashboard/page.module.css"; // relative import to dashboard CSS

type Props = {
    params?: { slug?: string };
};

export default function MobileTripDetailPage({ params }: Props) {
    const slug = params?.slug || "unknown-trip";

    const title = slug
        .split("-")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");

    const fakeLocation = slug.includes("cancun") ? "Cancun, Mexico" : "Banff, Alberta";
    const fakeDescription = slug.includes("cancun")
        ? "Enjoy the sun, sand, and beaches of Cancun!"
        : "Explore mountains, lakes, and wildlife in Banff National Park.";

    const buttons = [
        { label: "Members", iconSrc: "/members.png" }, // PNG path for icon
        { label: "Itinerary", iconSrc: "/itinerary.png" },
        { label: "Flights & Accommodations", iconSrc: "/flightsandhotel.png" },
        { label: "Polls", iconSrc: "/polls.png" },
    ];

    return (
        <main
            style={{
                padding: "20px",
                maxWidth: "500px",
                margin: "0 auto",
                fontFamily: "Inter, bold",
            }}
        >
            {/* Photo Card — Non-clickable */}
            <div
                className={styles.tripCard}
                style={{
                    width: "100%",
                    height: "300px",
                    borderRadius: "16px",
                    overflow: "hidden",
                    marginBottom: "20px",
                    cursor: "default",
                    pointerEvents: "none",
                }}
            >
                <img
                    src="/palmbackground.png"
                    alt={title}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
                <div
                    className={styles.cardOverlay}
                    style={{
                        bottom: 0,
                        left: 0,
                        right: 0,
                        padding: "16px",
                        background: "rgba(0,0,0,0.5)",
                        color: "white",
                        pointerEvents: "auto",
                    }}
                >
                    <h2 style={{ margin: 0 }}>{title}</h2>
                    <p>
                        <span className={styles.locationIcon}>📍</span> {fakeLocation}
                    </p>
                </div>
            </div>

            {/* Trip Description */}
            <section style={{ marginBottom: "30px" }}>
                <h3>Trip Overview</h3>
                <p>{fakeDescription}</p>
            </section>

            {/* 4 Buttons */}
            <section
                style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(2, 1fr)",
                    gap: "16px",
                }}
            >
                {buttons.map((btn) => (
                    <TripButton key={btn.label} label={btn.label} iconSrc={btn.iconSrc} />
                ))}
            </section>
        </main>
    );
}