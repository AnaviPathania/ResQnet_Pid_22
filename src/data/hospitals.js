// Shared hospital mock data — used by the Hospital dashboard AND the
// Emergency "Find a Bed" search, so both stay in sync.

export const hospitalsData = [
  {
    id: 1,
    name: "City Care Hospital",
    area: "Model Town",
    lat: 30.9000,
    lng: 75.8570,
    distance: 2.4,
    icuBeds: 3,
    generalBeds: 12,
    ventilators: 2,
    status: "Available",
    updatedMinutesAgo: 4,
  },
  {
    id: 2,
    name: "Sunrise Multispeciality",
    area: "Civil Lines",
    lat: 30.9120,
    lng: 75.8510,
    distance: 5.1,
    icuBeds: 0,
    generalBeds: 0,
    ventilators: 0,
    status: "Full",
    updatedMinutesAgo: 9,
  },
  {
    id: 3,
    name: "Green Valley Hospital",
    area: "Guru Nanak Nagar",
    lat: 30.8860,
    lng: 75.8700,
    distance: 3.7,
    icuBeds: 5,
    generalBeds: 8,
    ventilators: 4,
    status: "Available",
    updatedMinutesAgo: 6,
  },
];