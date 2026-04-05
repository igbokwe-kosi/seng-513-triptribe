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

    { name: "Pitons", categories: ["Nature", "Tropical", "Outdoor Adventure"] },
    { name: "Grenada’s Grand Anse Beach", categories: ["Tropical", "Outdoor Adventure"] },
    { name: "Bridgetown and Garrison", categories: ["Historical and Cultural Sites", "Urban City"] },
    { name: "Port of Spain and Queen’s Park Savannah", categories: ["Urban City", "Historical and Cultural Sites"] },
    { name: "Galápagos Islands", categories: ["Nature", "Wildlife", "Outdoor Adventure"] },
    { name: "Quito Historic Center", categories: ["Historical and Cultural Sites", "Urban City"] },
    { name: "Cartagena de Indias", categories: ["Historical and Cultural Sites", "Urban City", "Tropical"] },
    { name: "Bogotá La Candelaria", categories: ["Historical and Cultural Sites", "Urban City"] },
    { name: "Angel Falls", categories: ["Nature", "Outdoor Adventure"] },
    { name: "Canaima National Park", categories: ["Nature", "Outdoor Adventure"] },
    { name: "Paramaribo Historic Center", categories: ["Historical and Cultural Sites", "Urban City"] },
    { name: "Kaieteur Falls", categories: ["Nature", "Outdoor Adventure"] },

    { name: "French Guiana Guiana Space Centre", categories: ["Landmarks", "Urban City"] },
    { name: "Machu Picchu", categories: ["Historical and Cultural Sites", "Spiritual Sites", "Outdoor Adventure"] },
    { name: "Lake Titicaca", categories: ["Nature", "Outdoor Adventure"] },
    { name: "Salar de Uyuni", categories: ["Nature", "Desert", "Outdoor Adventure"] },
    { name: "La Paz and Valley of the Moon", categories: ["Urban City", "Nature", "Outdoor Adventure"] },
    { name: "Asunción Historic Center", categories: ["Historical and Cultural Sites", "Urban City"] },
    { name: "Jesuit Missions of La Santísima Trinidad de Paraná", categories: ["Historical and Cultural Sites", "Spiritual Sites"] },
    { name: "Torres del Paine National Park", categories: ["Nature", "Outdoor Adventure"] },
    { name: "Atacama Desert", categories: ["Desert", "Nature", "Outdoor Adventure"] },
    { name: "Iguazu Falls", categories: ["Nature", "Outdoor Adventure"] },
    { name: "Buenos Aires Historic District", categories: ["Historical and Cultural Sites", "Urban City"] },
    { name: "Montevideo Rambla", categories: ["Urban City", "Nature"] },
    { name: "Colonia del Sacramento", categories: ["Historical and Cultural Sites", "Urban City"] },
    { name: "Christ the Redeemer", categories: ["Landmarks", "Historical and Cultural Sites"] },
    { name: "Iguazu Falls (Brazilian Side)", categories: ["Nature", "Outdoor Adventure"] },
    { name: "Pantanal", categories: ["Nature", "Wildlife"] },
    { name: "Amazon Rainforest", categories: ["Nature", "Wildlife", "Tropical"] },
    { name: "Salvador Historic Center (Pelourinho)", categories: ["Historical and Cultural Sites", "Urban City"] },

];