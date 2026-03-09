/* Search page */
export const metadata = {
    title: "Search | TripTribe",
};

export default function SearchPage() {
    return (
        <main>
            <h1>Search For Ideas</h1>
            <label htmlFor="activitySearchBar">Search</label>
            <input id="activitySearchBar" name="activitySearchBar" type="text" defaultValue="Type Country Name Here..."/>
            <button type="submit">Search</button>
            <h1>Dynamic Database Return Here</h1>
        </main>
    )
}
