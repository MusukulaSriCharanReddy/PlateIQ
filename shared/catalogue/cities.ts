import type { City } from "../domain";

export const CITIES: City[] = [
  {
    id: "bengaluru",
    name: "Bengaluru",
    state: "Karnataka",
    areas: ["Indiranagar", "Koramangala", "HSR Layout", "Whitefield"],
  },
  {
    id: "hyderabad",
    name: "Hyderabad",
    state: "Telangana",
    areas: ["Gachibowli", "Banjara Hills", "Kukatpally", "Madhapur"],
  },
  {
    id: "mumbai",
    name: "Mumbai",
    state: "Maharashtra",
    areas: ["Andheri West", "Bandra", "Powai", "Lower Parel"],
  },
  {
    id: "delhi",
    name: "Delhi NCR",
    state: "Delhi",
    areas: ["Saket", "Hauz Khas", "Cyber City", "Noida Sector 18"],
  },
  {
    id: "pune",
    name: "Pune",
    state: "Maharashtra",
    areas: ["Kothrud", "Hinjewadi", "Koregaon Park", "Viman Nagar"],
  },
  {
    id: "chennai",
    name: "Chennai",
    state: "Tamil Nadu",
    areas: ["Adyar", "T. Nagar", "Velachery", "Anna Nagar"],
  },
];

export const DEFAULT_CITY = CITIES[0];

export function getCity(id: string): City | undefined {
  return CITIES.find((city) => city.id === id);
}
