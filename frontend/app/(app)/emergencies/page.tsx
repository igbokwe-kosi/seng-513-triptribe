/* Login page */

export const metadata = {
    title: "Emergencies | TripTribe",
};

export default function EmergenciesPage() {
    return (
        <main>
            <h1>Search For Emergency Information</h1>
            <label htmlFor="emergencySearchBar">Search</label>
            <input id="emergencySearchBar" name="emergencySearchBar" type="text" defaultValue="Type Country Name Here..."/>
            <button type="submit">Search</button>
            <h1>Dynamic Database Return Here</h1>
        </main>
    )
}
