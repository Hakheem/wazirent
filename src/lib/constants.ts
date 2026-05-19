import { Plan } from "../app/onboarding/types";

export const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const KENYAN_COUNTIES = [
  "Nairobi",
  "Mombasa",
  "Kisumu",
  "Nakuru",
  "Eldoret",
  "Kiambu",
  "Machakos",
  "Kajiado",
  "Muranga",
  "Nyeri",
  "Meru",
  "Embu",
  "Kirinyaga",
  "Nyandarua",
  "Laikipia",
  "Samburu",
  "Isiolo",
  "Marsabit",
  "Mandera",
  "Wajir",
  "Garissa",
  "Tana River",
  "Lamu",
  "Kilifi",
  "Kwale",
  "Taita Taveta",
  "Makueni",
  "Kitui",
  "Tharaka Nithi",
  "Nyamira",
  "Kisii",
  "Migori",
  "Homa Bay",
  "Siaya",
  "Kakamega",
  "Vihiga",
  "Bungoma",
  "Busia",
  "Trans Nzoia",
  "West Pokot",
  "Elgeyo Marakwet",
  "Nandi",
  "Uasin Gishu",
  "Kericho",
  "Bomet",
  "Narok",
  "Baringo",
  "Turkana",
  "Pokot",
].sort();

export const EXPERIENCE_OPTIONS = [
  "Less than 1 year",
  "1–3 years",
  "3–5 years",
  "5–10 years",
  "10+ years",
];

export const SPECIALISATIONS = [
  "Residential Sales",
  "Residential Rentals",
  "Commercial",
  "Land",
  "Airbnb / Short Let",
  "Lease",
  "Luxury Properties",
  "Off-Plan",
];

export const PLANS: Plan[] = [
  {
    id: "STARTER",
    name: "Starter",
    price: "KES 3,600",
    period: "/mo",
    listings: "40 listings",
    color: "#8A8680",
    features: ["40 active listings", "Lead management", "Analytics"],
  },
  {
    id: "PRO",
    name: "Pro",
    price: "KES 4,860",
    period: "/mo",
    listings: "100 listings",
    color: "#C9A84C",
    features: [
      "100 active listings",
      "Priority support",
      "Featured slots",
      "Advanced analytics",
    ],
    recommended: true,
  },
];

export const STEPS = ["Identity", "Professional", "Profile", "Plan", "Legal"];
