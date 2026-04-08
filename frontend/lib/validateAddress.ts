/**
 * Returns true if Nominatim resolves the query to at least one result.
 * Used for address/location field validation across the app.
 */
export async function validateAddress(query: string): Promise<boolean> {
  if (!query.trim()) return false;
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`,
      { headers: { 'Accept-Language': 'en' } },
    );
    const data: unknown[] = await res.json();
    return data.length > 0;
  } catch {
    return false;
  }
}
