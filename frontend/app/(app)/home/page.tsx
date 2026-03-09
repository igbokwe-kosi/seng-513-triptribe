/* Login page */

export const metadata = {
    title: "Login | TripTribe",
};

export default function HomePage() {
    return (
        <main className="pageContainer">
            <h1>Welcome home, name</h1>
            <div className="dashboardContainer">
                <h3>Featured Trip</h3>
                <div className="nextTripSummary"></div>
                <h3>Unanswered Polls</h3>
                <div className="pollSummary"></div>
                <h3>Friend Requests</h3>
                <div className="friendRequestSummary"></div>
            </div>
        </main>
    )
}
