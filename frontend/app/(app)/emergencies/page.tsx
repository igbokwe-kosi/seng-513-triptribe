/* Login page */
import BottomBar from "../../../components/BottomBar";
import NavBar from "../../../components/NavBar";

export const metadata = {
    title: "Emergencies | TripTribe",
};

export default function EmergenciesPage() {
    return (
        <main style={{ padding: 24, fontFamily: "sans-serif"}}>
            <NavBar />
            <h1>Main Section (Dynamic)</h1>
            <BottomBar />
        </main>
    )
}
