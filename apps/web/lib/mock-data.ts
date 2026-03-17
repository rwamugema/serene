export interface Category {
  name: string;
  description: string;
  icon: string;
}

export const categories: Category[] = [
  {
    name: "Caskets",
    description: "Handcrafted with reverence and care",
    icon: "mdi:package-variant-closed",
  },
  {
    name: "Flowers",
    description: "Fresh floral tributes and arrangements",
    icon: "mdi:flower-outline",
  },
];

export const testimonials = [
  {
    name: "Marie Uwimana",
    text: "Amahoro handled every detail with such care and compassion. In our most difficult hour, they were a true source of comfort.",
    role: "Bereaved Family",
  },
  {
    name: "Jean-Paul Nkusi",
    text: "The quality of the casket was exceptional, and the delivery was timely and respectful. I am deeply grateful.",
    role: "Bereaved Family",
  },
  {
    name: "Claudine Mukamurenzi",
    text: "From the flower arrangements to the memorial accessories, everything was perfect. They truly understand dignity in service.",
    role: "Bereaved Family",
  },
];
