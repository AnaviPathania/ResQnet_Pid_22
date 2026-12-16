// Shared blood bank mock data — used by the Blood Bank dashboard AND the
// Emergency "Find Blood" search, so both stay in sync.
// bloodStock is an OBJECT: each key is a blood group, each value is units in stock.

export const bloodBanksData = [
  {
    id: 1,
    name: "City Blood Bank",
    area: "Model Town",
    distance: 2.1,
    updatedMinutesAgo: 5,
    bloodStock: { "A+": 8, "B+": 2, "O+": 0, "AB+": 5, "A-": 1, "B-": 0, "O-": 0, "AB-": 0 },
  },
  {
    id: 2,
    name: "LifeLine Blood Centre",
    area: "Civil Lines",
    distance: 4.6,
    updatedMinutesAgo: 8,
    bloodStock: { "A+": 1, "B+": 6, "O+": 10, "AB+": 0, "A-": 2, "B-": 1, "O-": 2, "AB-": 0 },
  },
  {
    id: 3,
    name: "Hope Blood Bank",
    area: "Guru Nanak Nagar",
    distance: 3.3,
    updatedMinutesAgo: 3,
    bloodStock: { "A+": 4, "B+": 4, "O+": 3, "AB+": 2, "A-": 2, "B-": 3, "O-": 5, "AB-": 1 },
  },
];

// A unit count below this number is treated as "Low Stock".
export const LOW_STOCK_THRESHOLD = 3;

// Mock donor list used by the Donor Recall page.
export const donorsData = [
  { id: 1, name: "Raj Mehta", bloodGroup: "O+", area: "Model Town" },
  { id: 2, name: "Simran Kaur", bloodGroup: "B+", area: "Civil Lines" },
  { id: 3, name: "Aman Sharma", bloodGroup: "AB+", area: "Guru Nanak Nagar" },
  { id: 4, name: "Priya Verma", bloodGroup: "A+", area: "Model Town" },
  { id: 5, name: "Nisha Verma", bloodGroup: "O-", area: "Guru Nanak Nagar" },
];
