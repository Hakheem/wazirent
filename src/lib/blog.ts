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
    title: "Understanding Land Title Deeds in Kenya: A 2026 Checklist",
    slug: "land-title-checklist-kenya",
    category: "Buying Guide",
    excerpt:
      "A practical, step-by-step guide to verifying Kenyan land title deeds on Ardhisasa, eCitizen, and county registries before you sign a sale agreement.",
    description:
      "Avoid the pitfalls of property acquisition in Kenya with this up-to-date 2026 title verification and due diligence checklist.",
    author: "WaziRent Legal Team",
    date: "24 December, 2026",
    readingTime: "7 min read",
    tags: ["Due Diligence", "Ardhisasa", "Legal", "Land Title"],
    image: "/deed.jpg",
    content: [
      "Buying land or property in Kenya begins and ends with proper due diligence. A genuine, unencumbered title deed is the foundation of a secure purchase—yet many buyers still rely solely on photocopies or verbal assurances from brokers. In 2026, verifying ownership properly requires both an official digital or registry search and physical checks on the ground.",
      "Start with an Official Land Search. In Nairobi and Murang’a—and counties being rolled onto the Ministry of Lands’ digital platform—searches are conducted online through Ardhisasa (ardhisasa.lands.go.ke). You’ll need an account linked to your National ID and KRA PIN, the exact parcel number (not the owner’s name or location), and the statutory search fee paid via ArdhiPay. Note that many older Nairobi LR numbers were converted to Block numbers, so confirm whether the title has undergone conversion before searching.",
      "One step that catches many buyers off guard on Ardhisasa is owner consent: because searches on parcels you don’t own trigger a notification to the registered proprietor, the seller must approve the request from their own account before the certified PDF is released. Outside Ardhisasa counties, you conduct a manual search at the relevant county land registry using Form RL26 (or via eCitizen where available), paying KES 500 to KES 1,000 depending on the channel.",
      "When your Certificate of Official Search arrives, examine four key sections carefully: confirm the registered owner’s name matches the seller’s ID (or CR12 for a company), verify the exact acreage, check the tenure type (freehold vs. leasehold, paying close attention to remaining years on a lease—anything under 20 years can complicate financing), and inspect the encumbrances section for bank charges, caveats, or cautions.",
      "Remember that a paper search alone won’t tell you what is happening physically on the plot. Always order the Registry Index Map (RIM), visit the land with a licensed surveyor to confirm every beacon matches the map, and check for encroachments, informal occupants, or lack of a registered access road.",
      "Before releasing completion funds, request Land Rates Clearance from the county government, Land Rent Clearance (for leasehold parcels), and verify whether Spousal Consent or Land Control Board (LCB) consent is required—especially for matrimonial or agricultural land, where skipping consent can render the entire transaction void.",
      "Finally, instruct an independent conveyancing advocate to draft or review the Sale Agreement, hold the deposit in a client escrow account, and run a fresh search on completion day. Taking these steps adds a few days upfront, but it protects you from disputes that can take years to unwind.",
    ],
  },
  {
    id: 2,
    title: "Why Kilimani remains the top choice for Expats in 2026",
    slug: "kilimani-investment-2026",
    category: "Market Insights",
    excerpt:
      "Analyzing the rental yields, infrastructure shifts, and lifestyle amenities keeping Kilimani one of Nairobi's most resilient residential hubs in 2026.",
    description:
      "Explore why Kilimani continues to attract expatriates, young professionals, and yield-focused property investors in 2026.",
    author: "WaziRent Research",
    date: "August 12, 2026",
    readingTime: "6 min read",
    tags: ["Investment", "Expat Living", "Kilimani", "Nairobi"],
    image: "/facadee.jpg",
    content: [
      "Located roughly 5 kilometres southwest of Nairobi’s Central Business District, Kilimani has matured into one of the city’s most balanced live-work-play neighbourhoods. In 2026, it remains a first stop for expatriates, NGO and UN personnel, corporate executives, and dual-income professionals who want direct access to Upper Hill, Westlands, and the CBD without giving up everyday convenience.",
      "Walkability is a major reason demand holds steady. Along corridors like Wood Avenue, Kirichwa Road, and Riara Road, residents are within minutes of retail centres, international schools, top-tier hospitals, gyms, and some of Nairobi’s best cafés and restaurants. For newcomers relocating to Kenya, that density cuts down on commute stress and reduces reliance on a private car for daily errands.",
      "From an investment standpoint, Kilimani’s rental fundamentals remain compelling. Quality 1- and 2-bedroom apartments in well-managed gated developments continue to post high occupancy rates—often between 88% and 94%—with relatively short letting times. Two-bedroom units in particular hit the sweet spot, attracting small families, diplomats, and remote professionals who need a dedicated home office.",
      "In 2026, gross rental yields for well-located long-term apartments typically range from around 6.5% to 9.5%, while furnished corporate rentals and professionally managed short-stays can push higher depending on building amenities and street location. Investors eyeing a purchase should budget an extra 5.5% to 7% above the contract price to cover Nairobi’s 4% municipal stamp duty, advocate conveyancing fees (generally 1%–1.5% plus VAT), independent valuation, and Ardhisasa registration disbursements.",
      "That said, Kilimani is no longer a buy-anything market. High-activity pockets near Ring Road and Argwings Kodhek can experience traffic and noise, and lower-spec developments face stiffer competition from newer supply. The buildings that win in 2026 are those with reliable backup power, borehole water, strong security, basement parking, and responsive property management.",
      "Whether you’re relocating to Nairobi or adding an income-producing asset to your portfolio, Kilimani rewards selectivity. Focusing on proven streets, realistic service charges, and verified title documentation will help you lock in both lifestyle quality and durable long-term returns.",
    ],
  },

  {
    id: 3,
    title: "5 Modern African Interior Trends Defining Homes in 2026",
    slug: "interior-trends-2026",
    category: "Interior Design",
    excerpt:
      "How designers in Nairobi and across East Africa are blending artisanal craft, warm earth palettes, and smart living into contemporary apartments.",
    description:
      "Discover the five interior design trends shaping modern African luxury apartments and homes in 2026.",
    author: "John",
    date: "July 28, 2026",
    readingTime: "5 min read",
    tags: ["Design", "Lifestyle", "Interiors", "Modern Living"],
    image: "/interior.jpg",
    content: [
      "Gone are the days when luxury interiors in Nairobi simply meant glossy white tiles and sterile, imported minimalism. In 2026, modern African interior design is confident, warm, and deeply rooted in local craft—pairing clean architectural lines with tactile materials that age gracefully.",
      "1. Earth-Driven Palettes & Soft Plaster: Instead of stark cool greys, designers are leaning into warm terracotta, ochre, olive, sand, and deep espresso tones, balanced by soft chalky whites or limewash walls. These hues complement natural East African sunlight and make both compact apartments and open-plan villas feel grounded and inviting.",
      "2. Artisanal Wood, Stone & Woven Textures: Pairing smooth micro-cement or engineered wood floors with handcrafted mvule or mahogany furniture creates instant depth. Expect to see locally woven sisal rugs, hand-thrown clay ceramics, brass hardware, and bouclé or linen upholstery taking centre stage over mass-produced gloss finishes.",
      "3. Intentional Indoor-Outdoor Flow: With year-round pleasant weather across much of the region, balconies and terraces are being styled as true living rooms. Biophilic elements—oversized fiddle-leaf figs, indoor planters, slatted timber screens, and sliding glass doors—blur the boundary between interior comfort and outdoor calm.",
      "4. Layered, Mood-Driven Lighting: Single overhead spotlights are out. Modern homes rely on layered lighting—recessed warm ambient strips, sculptural woven or brass pendants over dining tables, and dimmable bedside sconces—to shift a space effortlessly from productive daytime work to relaxed evening hosting.",
      "5. Discreet Smart Living: Buyers and high-end tenants now expect smart convenience that doesn’t clutter the aesthetic. Automated curtains, concealed cable management, smart locks, energy-efficient climate control, and solar/inverter-ready circuits are integrated quietly behind clean joinery.",
      "Whether you’re furnishing a family home, upgrading a residence, or staging an apartment for premium rental income, leaning into authentic texture, warm lighting, and thoughtful functionality delivers a space that feels timeless—and commands noticeably stronger market appeal.",
    ],
  },
  {
    id: 4,
    title: "The Rise of Short-Let Apartments in Westlands",
    slug: "westlands-short-let-rise",
    category: "Investment",
    excerpt:
      "Why serviced and short-term rental apartments in Nairobi’s commercial heartbeat continue to attract corporate travellers and yield-hungry investors.",
    description:
      "Explore the business travel boom, occupancy drivers, and operational realities behind Westlands' short-let apartment market in 2026.",
    author: "WaziRent Research",
    date: "March 7, 2026",
    readingTime: "6 min read",
    tags: ["Short Let", "Westlands", "Investment", "Nairobi"],
    image: "/aparto.jpg",
    content: [
      "Westlands has cemented its position as Nairobi’s premier mixed-use commercial hub, home to Grade-A office towers, multinational regional headquarters, international hotels, and major retail landmarks. That concentration of business activity has fuelled sustained demand for flexible, high-spec short-let and serviced apartments.",
      "Unlike purely leisure-driven markets, Westlands benefits from year-round corporate demand. Visiting executives, consultants on multi-week projects, regional tech teams, and relocating families increasingly prefer spacious, furnished apartments over traditional hotel rooms—valuing full kitchens, high-speed fibre internet, quiet workspaces, and 24-hour security.",
      "Because nightly and monthly corporate rates command a meaningful premium over unfurnished annual leases, well-positioned 1- and 2-bedroom short-lets in Westlands often outperform conventional rentals on gross yield. However, higher revenue comes with active operational requirements: quality interior furnishing, professional photography, dynamic pricing, laundry turnaround, and responsive guest communication.",
      "Investors who treat a short-let like a hospitality business—rather than a passive rental—see the strongest results. Building selection is critical: confirm before buying that the management company explicitly permits short-term stays, and check essentials like backup generators, lifts, borehole water, ample parking, and controlled access.",
      "For landlords who prefer hands-off ownership, partnering with an established local property operator or corporate leasing agency can stabilise occupancy and protect the asset’s condition, even after accounting for management commissions and utility expenses.",
      "With Nairobi continuing to expand its role as an East African business and aviation gateway, Westlands remains one of the most resilient addresses for investors balancing strong cash flow with long-term capital preservation.",
    ],
  },
];

export function getAllBlogPosts() {
  return BLOGS;
}

export function getBlogPostBySlug(slug: string) {
  return BLOGS.find((post) => post.slug === slug) ?? null;
}

