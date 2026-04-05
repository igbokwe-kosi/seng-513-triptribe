export interface Location {
    name: string;
    categories: string[];
}

// Creating an external filter for categories for the JSON locations file
// to help users have a better search experience
// Created 9 different categories:
// Historical and Cultural Sites
// Nature
// Tropical
// Outdoor Adventure
// Urban City
// Desert
// Wildlife
// Spiritual Sites
// Landmarks

// for each 322 location entities in locations.json


export const locations: Location[] = [
    { name: "Borobudur", categories: ["Historical and Cultural Sites", "Spiritual Sites"] },
    { name: "Banff National Park", categories: ["Nature", "Outdoor Adventure"] },
    { name: "Niagara Falls", categories: ["Nature", "Outdoor Adventure"] },
    { name: "Old Quebec", categories: ["Historical and Cultural Sites", "Urban City"] },
    { name: "Yellowstone National Park", categories: ["Nature", "Outdoor Adventure"] },
    { name: "Grand Canyon", categories: ["Nature", "Outdoor Adventure", "Desert"] },
    { name: "Yosemite National Park", categories: ["Nature", "Outdoor Adventure"] },
    { name: "Statue of Liberty", categories: ["Landmarks", "Urban City"] },
    { name: "Churchill", categories: ["Nature", "Wildlife"] },
    { name: "Jasper National Park", categories: ["Nature", "Outdoor Adventure"] },
    { name: "Haida Gwaii", categories: ["Nature", "Tropical"] },
    { name: "Hawaii Volcanoes National Park", categories: ["Nature", "Outdoor Adventure", "Tropical"] },
    { name: "Everglades National Park", categories: ["Nature", "Wildlife"] },
    { name: "Glacier National Park", categories: ["Nature", "Outdoor Adventure"] },
    { name: "Ilulissat Icefjord", categories: ["Nature", "Outdoor Adventure"] },
    { name: "Nuuk", categories: ["Urban City", "Historical and Cultural Sites"] },
    { name: "Chichen Itza", categories: ["Historical and Cultural Sites", "Landmarks", "Spiritual Sites"] },
    { name: "Mexico City Historic Center", categories: ["Historical and Cultural Sites", "Urban City"] },
    { name: "Tikal", categories: ["Historical and Cultural Sites", "Spiritual Sites", "Outdoor Adventure"] },
    { name: "Belize Barrier Reef", categories: ["Nature", "Tropical", "Outdoor Adventure", "Wildlife"] },
    { name: "San Salvador Historic District", categories: ["Historical and Cultural Sites", "Urban City"] },
    { name: "Copan Ruins", categories: ["Historical and Cultural Sites", "Spiritual Sites"] },
    { name: "Leon", categories: ["Historical and Cultural Sites", "Urban City"] },
    { name: "Arenal Volcano", categories: ["Nature", "Outdoor Adventure"] },
    { name: "Panama Canal", categories: ["Landmarks", "Outdoor Adventure"] },
    { name: "Old San Juan", categories: ["Historical and Cultural Sites", "Urban City", "Tropical"] },
    { name: "Negril Beach", categories: ["Tropical", "Outdoor Adventure"] },
    { name: "Havana Old Town", categories: ["Historical and Cultural Sites", "Urban City"] },
    { name: "Santo Domingo Colonial Zone", categories: ["Historical and Cultural Sites", "Urban City"] },
    { name: "Brimstone Hill Fortress", categories: ["Historical and Cultural Sites", "Landmarks"] },
];