export type BlogPost = {
  id: number;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  description: string;
  author: string;
  date: string;
  readingTime: string;
  tags: string[];
  image: string;
  content: string[];
};

export const BLOGS: BlogPost[] = [
  {
    id: 1,
    title: "Why Kilimani remains the top choice for Expats in 2026",
    slug: "kilimani-investment-2026",
    category: "Market Insights",
    excerpt:
      "Analyzing the infrastructure shifts and lifestyle amenities making Kilimani a resilient investment hub.",
    description:
      "Explore why Kilimani continues to attract expat interest and premium rental income in 2026.",
    author: "WaziRent Research",
    date: "Feb 12, 2026",
    readingTime: "5 min read",
    tags: ["Investment", "Expat Living", "Nairobi"],
    image:
      "/facadee.jpg",
    content: [
      "Kilimani has emerged as a top destination for expats because it balances modern living with strong connectivity. This neighbourhood remains a first choice in 2026 thanks to improved roads, abundant retail options, and established international schools.",
      "The rental market is especially healthy. Demand is driven by professionals who want walkable access to offices, upscale eateries, and secure residential compounds. WaziRent data shows that premium rentals in Kilimani deliver more consistent occupancy than newer developments in satellite towns.",
      "For investors, the appeal is durability. Kilimani properties benefit from mature infrastructure, strong resale demand, and a growing pipeline of lifestyle amenities. Whether you’re acquiring luxury apartments or boutique townhomes, the neighbourhood’s position near Nairobi’s business district gives it enduring value.",
      "If you’re an expat looking for quality living or an investor seeking reliable cash flow, Kilimani should be on your shortlist. Work with an agent who understands the neighbourhood’s unique rental and title requirements to secure the best opportunity.",
    ],
  },
  {
    id: 2,
    title: "Understanding Land Title Deeds in Kenya: A Checklist",
    slug: "land-title-checklist-kenya",
    category: "Buying Guide",
    excerpt:
      "Avoid the pitfalls of property acquisition with our comprehensive guide to verifying titles and boundaries.",
    description:
      "A practical checklist for verifying Kenyan land title deeds before purchase.",
    author: "Legal Team",
    date: "Feb 05, 2026",
    readingTime: "6 min read",
    tags: ["Due Diligence", "Legal", "Land Title"],
    image:
      "/deed.jpg",
    content: [
      "Buying land in Kenya demands careful title verification. A clear title deed is the foundation of every secure investment, and the checklist below helps you avoid common problems when inspecting property documents.",
      "Start by confirming the owner’s name and the title number. Compare the current title deed to the survey plan and ensure that boundary measurements are consistent. Any discrepancies should be resolved before you sign.",
      "Check for restrictions or caveats placed on the title. Some properties are subject to pending court cases, family disputes, or government interests. A registered lawyer can help you identify these issues quickly.",
      "Finally, verify the charge certificate and any existing mortgages. If there is a loan secured against the land, understand how it will be settled at closing. This prevents surprises when ownership is transferred.",
      "At WaziRent, we recommend working with an experienced conveyancing lawyer as part of your buying process. That way, you can move from inspection to purchase without risking your investment.",
    ],
  },
  {
    id: 3,
    title: "5 Modern African Interior Trends for 2026",
    slug: "interior-trends-2026",
    category: "Interior Design",
    excerpt:
      "Blending traditional craft with contemporary minimalism to elevate your luxury apartment’s aesthetic.",
    description:
      "A look at the interior design trends influencing modern African homes in 2026.",
    author: "Sarah J.",
    date: "Jan 28, 2026",
    readingTime: "4 min read",
    tags: ["Design", "Lifestyle", "Home"],
    image:
      "/interior.jfif",
    content: [
      "2026 is the year of expressive, modern African interiors that feel both warm and refined. Expect bold accents, natural textures, and purposeful lighting to define the next generation of luxury apartments.",
      "A popular move is mixing polished concrete finishes with handcrafted wood furniture. This contrast creates an elegant foundation, while woven textiles and clay ceramics add a tactile, locally inspired layer.",
      "Color palettes are shifting toward rich earth tones, terracotta, and charcoal, balanced with crisp white ceilings. Designers are also including large-scale artwork and curated greenery to bring the outdoors in.",
      "Smart home integrations are now expected, not optional. Seamless lighting control, climate automation, and concealed storage systems give interiors a premium feel without losing the human touch.",
      "Whether you’re staging a rental, furnishing a new build, or redecorating, these trends help create a space that feels modern, grounded, and unmistakably African.",
    ],
  },
  {
    id: 4,
    title: "The Rise of Short-Let Apartments in Westlands",
    slug: "westlands-short-let-rise",
    category: "Investment",
    excerpt:
      "Exploring the yield potential of serviced apartments in Nairobi's commercial heartbeat.",
    description:
      "Why short-term rentals in Westlands are becoming a top investment strategy.",
    author: "John Doe",
    date: "Jan 15, 2026",
    readingTime: "5 min read",
    tags: ["Short Let", "Investment", "Nairobi"],
    image:
      "/aparto.jpg",
    content: [
      "Westlands is seeing a rapid rise in short-let apartments as business travel and corporate stays recover. This makes the area attractive for investors who want higher gross yields than traditional long-term rentals.",
      "Demand is strongest among international travelers, regional executives, and tech teams looking for well-appointed units near offices, dining, and nightlife. Short-let properties in Westlands are also popular with relocation clients who need flexible, furnished accommodation.",
      "The best investments combine a premium location with reliable management. Property owners who partner with experienced operators can achieve occupancy rates above 75%, while also maintaining strong guest satisfaction.",
      "If you’re planning to enter this market, focus on apartments with easy parking, strong security, and tasteful finishes. These features consistently outperform generic short-let listings.",
      "At WaziRent, we help investors vet service providers and choose properties that can convert quickly from owner use to revenue-generating rentals. That makes Westlands a compelling case for both active and passive investors.",
    ],
  },
];

export function getAllBlogPosts() {
  return BLOGS;
}

export function getBlogPostBySlug(slug: string) {
  return BLOGS.find((post) => post.slug === slug) ?? null;
}
