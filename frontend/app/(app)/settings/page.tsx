/* Settings page */
import BottomBar from "../../../components/BottomBar";
import NavBar from "../../../components/NavBar";

export const metadata = {
    title: "Settings | TripTribe",
};

export default function SettingsPage() {
    return (
        <main style={{ padding: 24, fontFamily: "sans-serif"}}>
            <NavBar />
            <h1>Main Section (Dynamic)</h1>
            <BottomBar />
        </main>
    )
}
