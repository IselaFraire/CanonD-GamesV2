export interface RuleItem {
  id: number;
  description: string;
}

export interface SnackItem {
  id: string;
  name: string;
  category: "Bebidas" | "Snacks" | "Energéticos";
  priceMxn: number;
}
