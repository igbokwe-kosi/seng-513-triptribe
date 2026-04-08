import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

// Helper Function to read JSON data directly from the server's file system in the public folder
const readJSON = (filename: string) => {
    try {
        // Accessing the public folder
        const filePath = path.join(process.cwd(), 'public', 'country', filename);
        // Reading the file contents
        const fileData = fs.readFileSync(filePath, 'utf-8');
        // Parsing the JSON
        return JSON.parse(fileData);
    } catch (err) {
        // Logging error if there's any issue
        console.error(`Error reading ${filename}:`, err);
        // Returning empty array in case of error
        return [];
    }
};

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const q = searchParams.get('q');

        if (!q) {
            return NextResponse.json({ error: 'No query provided' }, { status: 400 });
        }

        const query = q.toLowerCase().trim();

        // Read the JSON data directly from the public folder
        const countries = readJSON('countries.json');
        const locations = readJSON('locations.json');

        // Match country by full name
        const countryEntry = countries.find(
            (c: any) => c.fields.name.toLowerCase() === query
        );

        let matchedLocations: any[] = [];
        let suggestions: any[] = [];

        if (countryEntry) {
            // All locations in the country
            const countryCode = countryEntry.fields.code;
            matchedLocations = locations
                .filter((loc: any) => loc.fields.country_code === countryCode)
                .map((loc: any) => ({
                    name: loc.fields.name,
                    description: loc.fields.description,
                    activities: loc.fields.activities,
                    reason_to_visit: loc.fields.reason_to_visit,
                }));
        } else {
            // Match location by full name
            const locationEntry = locations.find(
                (loc: any) => loc.fields.name.toLowerCase().includes(query)
            );

            if (!locationEntry) {
                // Nothing matches exactly
                return NextResponse.json({ error: 'Location not found' }, { status: 404 });
            }

            // Get the country of that location
            const countryCode = locationEntry.fields.country_code;
            const countryOfLocation = countries.find((c: any) => c.fields.code === countryCode);

            matchedLocations = [{
                name: locationEntry.fields.name,
                description: locationEntry.fields.description,
                activities: locationEntry.fields.activities,
                reason_to_visit: locationEntry.fields.reason_to_visit,
            }];

            suggestions.push({
                type: 'location',
                name: locationEntry.fields.name,
                country: countryOfLocation?.fields.name
            });

            return NextResponse.json({
                name: countryOfLocation?.fields.name,
                safety: {
                    sources: countryOfLocation?.fields.safety_info_sources,
                    locations: countryOfLocation?.fields.safety_info_locations,
                    precautions: countryOfLocation?.fields.safety_info_precautions,
                },
                locations: matchedLocations,
                suggestions,
            });
        }

        // Return country info
        return NextResponse.json({
            name: countryEntry.fields.name,
            safety: {
                sources: countryEntry.fields.safety_info_sources,
                locations: countryEntry.fields.safety_info_locations,
                precautions: countryEntry.fields.safety_info_precautions,
            },

            locations: matchedLocations,
            suggestions: [{
                type: 'country',
                name: countryEntry.fields.name
            }],
        });
    } catch (err) {
        console.error('Error in API route:', err);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}