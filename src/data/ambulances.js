// Shared ambulance mock data — used by the Ambulance dashboard AND the
// Emergency "Find Ambulance" search, so both stay in sync.

export const ambulancesData = [
  {
    id: 1,
    vehicleNumber: "PB-08-AX-1234",
    driver: "Harpreet Singh",
    area: "Model Town",
    updatedMinutesAgo: 2,
    status: "Available", // "Available" | "On Trip" | "Maintenance"
  },
  {
    id: 2,
    vehicleNumber: "PB-08-BY-5678",
    driver: "Manjeet Kaur",
    area: "Civil Lines",
    status: "Available",
    updatedMinutesAgo: 4,
  },
  {
    id: 3,
    vehicleNumber: "PB-08-CZ-9012",
    driver: "Rohit Kumar",
    area: "Guru Nanak Nagar",
    status: "Maintenance",
    updatedMinutesAgo: 15,
  },
];
