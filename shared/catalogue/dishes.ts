import type { Dish } from "../domain";

export const DISHES: Dish[] = [
  { id: "chicken-biryani", name: "Chicken Biryani", category: "Biryani", veg: false, basePrice: 320, code: "BRY-0412", popularity: 98 },
  { id: "veg-dum-biryani", name: "Veg Dum Biryani", category: "Biryani", veg: true, basePrice: 260, code: "BRY-0403", popularity: 82 },
  { id: "mutton-biryani", name: "Mutton Biryani", category: "Biryani", veg: false, basePrice: 390, code: "BRY-0421", popularity: 88 },
  { id: "margherita", name: "Margherita Pizza", category: "Pizza", veg: true, basePrice: 249, code: "PZA-0118", popularity: 91 },
  { id: "farmhouse", name: "Farmhouse Pizza", category: "Pizza", veg: true, basePrice: 399, code: "PZA-0124", popularity: 76 },
  { id: "chicken-burger", name: "Crispy Chicken Burger", category: "Burgers", veg: false, basePrice: 189, code: "BGR-0207", popularity: 84 },
  { id: "aloo-tikki", name: "Aloo Tikki Burger", category: "Burgers", veg: true, basePrice: 129, code: "BGR-0201", popularity: 71 },
  { id: "masala-dosa", name: "Masala Dosa", category: "South Indian", veg: true, basePrice: 149, code: "SOU-0301", popularity: 86 },
  { id: "podi-idli", name: "Ghee Podi Idli", category: "South Indian", veg: true, basePrice: 129, code: "SOU-0309", popularity: 68 },
  { id: "butter-chicken", name: "Butter Chicken", category: "North Indian", veg: false, basePrice: 349, code: "NOR-0502", popularity: 94 },
  { id: "paneer-masala", name: "Paneer Butter Masala", category: "North Indian", veg: true, basePrice: 289, code: "NOR-0511", popularity: 79 },
  { id: "dal-makhani", name: "Dal Makhani", category: "North Indian", veg: true, basePrice: 249, code: "NOR-0517", popularity: 73 },
  { id: "hakka-noodles", name: "Veg Hakka Noodles", category: "Chinese", veg: true, basePrice: 179, code: "CHN-0604", popularity: 66 },
  { id: "chicken-momos", name: "Steamed Chicken Momos", category: "Chinese", veg: false, basePrice: 169, code: "CHN-0609", popularity: 80 },
  { id: "pav-bhaji", name: "Pav Bhaji", category: "Street Food", veg: true, basePrice: 169, code: "STF-0702", popularity: 74 },
  { id: "chole-bhature", name: "Chole Bhature", category: "Street Food", veg: true, basePrice: 159, code: "STF-0705", popularity: 70 },
  { id: "chicken-roll", name: "Chicken Kathi Roll", category: "Rolls", veg: false, basePrice: 179, code: "ROL-0803", popularity: 77 },
];

export const TRENDING_DISH_IDS = [
  "chicken-biryani",
  "margherita",
  "butter-chicken",
  "masala-dosa",
  "chicken-momos",
  "veg-dum-biryani",
];

export const CATEGORIES = Array.from(new Set(DISHES.map((dish) => dish.category)));

export function getDish(id: string): Dish | undefined {
  return DISHES.find((dish) => dish.id === id);
}

export function findDishes(query: string, limit = 6): Dish[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const scored = DISHES.map((dish) => {
    const name = dish.name.toLowerCase();
    let score = 0;
    if (name.startsWith(q)) score = 100;
    else if (name.includes(q)) score = 70;
    else if (dish.category.toLowerCase().includes(q)) score = 50;
    else if (q.split(/\s+/).every((word) => name.includes(word))) score = 40;
    return { dish, score };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || b.dish.popularity - a.dish.popularity);
  return scored.slice(0, limit).map((entry) => entry.dish);
}

export function trendingDishes(): Dish[] {
  return TRENDING_DISH_IDS.map((id) => getDish(id)).filter((dish): dish is Dish => Boolean(dish));
}
