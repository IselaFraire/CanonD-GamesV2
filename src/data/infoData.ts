import type { RuleItem, SnackItem } from "../types";

export const RULES_DATA: RuleItem[] = [
  {
    id: 1,
    description:
      "Las reservas solo pueden realizarse por rango de semana en curso (lunes a sábado). Semanas posteriores y días domingos permanecen inhabilitados.",
  },
  {
    id: 2,
    description:
      "Toda reservación debe realizarse con al menos 4 horas de anticipación respecto a la hora actual.",
  },
  {
    id: 3,
    description:
      "El límite para cancelar una reserva es hasta un día antes. Las reservas para el mismo día no pueden ser canceladas.",
  },
  {
    id: 4,
    description:
      "No tomar alimentos ni bebidas del local por cuenta propia, pídelas al encargado.",
  },
  {
    id: 5,
    description: "No escupir en los tableros.",
  },
  {
    id: 6,
    description: "No mover los tableros.",
  },
  {
    id: 7,
    description: "No apagar la luz del local.",
  },
  {
    id: 8,
    description:
      "¡Cuida tus objetos personales! Recuerda que cada objeto olvidado equivale a una caguama acumulada para el cartón",
  },
];

export const SNACKS_DATA: SnackItem[] = [
  {
    id: "s1",
    name: "Bebida Amper",
    category: "Energéticos",
    priceMxn: 25,
  },
  {
    id: "s2",
    name: "Agua 1L",
    category: "Bebidas",
    priceMxn: 15,
  },
  {
    id: "s3",
    name: "Bebida energética",
    category: "Energéticos",
    priceMxn: 20,
  },
  {
    id: "s4",
    name: "Papitas",
    category: "Snacks",
    priceMxn: 20,
  },
  {
    id: "s5",
    name: "Electrolitos",
    category: "Bebidas",
    priceMxn: 25,
  },
  {
    id: "s6",
    name: "Vuala",
    category: "Snacks",
    priceMxn: 20,
  },
  {
    id: "s7",
    name: "Cerveza Media",
    category: "Bebidas",
    priceMxn: 25,
  },
  {
    id: "s8",
    name: "Caguama Mega",
    category: "Bebidas",
    priceMxn: 60,
  },
];
