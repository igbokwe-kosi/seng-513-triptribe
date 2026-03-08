/* Search page */
import BottomBar from "../../../components/BottomBar";
import NavBar from "../../../components/NavBar";

export const metadata = {
    title: "Search | TripTribe",
};

export default function SearchPage() {
    return (
        <main style={{ padding: 24, fontFamily: "sans-serif"}}>
            <NavBar />
            <h1>Main Section (Dynamic)</h1>
            <BottomBar />
        </main>
    )
}
