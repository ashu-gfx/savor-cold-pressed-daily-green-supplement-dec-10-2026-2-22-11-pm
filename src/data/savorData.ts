export interface ProductOption {
  id: string;
  name: string;
  packSize: string;
  volumePerCarton: string;
  oneTimePrice: number;
  subscriptionPrice: number;
  description: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  quote: string;
  rating: number;
  avatarId: 'sarah' | 'marcus' | 'elena';
}

export interface JournalArticle {
  id: string;
  title: string;
  date: string;
  readTime: string;
  category: string;
  excerpt: string;
  body: string[];
  imageSrc?: string;
  visualVariant?: 'packaging' | 'sunrise';
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const SAVOR_PRODUCTS: ProductOption[] = [
  {
    id: 'daily-green-12',
    name: 'Savor Daily Green — 12 Pack',
    packSize: '12 × 0.5L Cartons',
    volumePerCarton: '0.5L',
    oneTimePrice: 54,
    subscriptionPrice: 46,
    description: '2-week cold-pressed ritual of organic kale, spirulina, wheatgrass, and Nordic cloudberry.',
  },
  {
    id: 'daily-green-24',
    name: 'Savor Daily Green — 24 Pack',
    packSize: '24 × 0.5L Cartons',
    volumePerCarton: '0.5L',
    oneTimePrice: 98,
    subscriptionPrice: 82,
    description: 'Full monthly vitality supply in 97% plant-based FSC® Nordic paperboard cartons.',
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'sarah',
    name: 'Sarah J.',
    role: 'Certified Nutritionist',
    quote:
      "Savor is the first green juice that actually tastes fresh and clean. It's the highlight of my morning ritual for natural energy.",
    rating: 5,
    avatarId: 'sarah',
  },
  {
    id: 'marcus',
    name: 'Marcus T.',
    role: 'Endurance Runner',
    quote:
      'Replacing my synthetic pre-workout with a chilled half-liter of Savor transformed my morning recovery without any caffeine crash.',
    rating: 5,
    avatarId: 'marcus',
  },
  {
    id: 'elena',
    name: 'Elena R.',
    role: 'Holistic Chef',
    quote:
      'You can taste the cold-pressed botanical integrity immediately—and knowing the carton is 97% plant-based makes every pour guilt-free.',
    rating: 5,
    avatarId: 'elena',
  },
];

export const JOURNAL_ARTICLES: JournalArticle[] = [
  {
    id: 'science-cold-pressed',
    title: 'The Science of Cold-Pressed Greens: How Daily Micro-Nutrients Fuel Natural Energy',
    date: 'August 30, 2026',
    readTime: '4 min read',
    category: 'Article',
    imageSrc: '/src/assets/images/journal_runner_park_1796888991996.jpg',
    excerpt:
      'Why hydraulic cold-pressing under 4°C preserves delicate chlorophyll, active enzymes, and bio-available phytonutrients compared to pasteurized blends.',
    body: [
      'Traditional high-heat pasteurization strips raw botanicals of up to 62% of their heat-sensitive Vitamin C and polyphenol activity before a bottle ever reaches the shelf.',
      'At Savor, every harvest of organic kale, spirulina, and crisp green apple is cold-pressed within four hours of picking using gentle hydraulic pressure—keeping cellular structures intact without thermal oxidation.',
      'Paired with gentle High-Pressure Processing (HPP) inside our oxygen-barrier bio-carton, each 0.5L serving delivers sustained mitochondrial energy with zero added sugars or synthetic stimulants.',
    ],
  },
  {
    id: 'plant-based-packaging',
    title: '97% Plant-Based: Inside Our Journey to Zero-Plastic Bio-Carton Packaging',
    date: 'August 25, 2026',
    readTime: '5 min read',
    category: 'Article',
    visualVariant: 'packaging',
    excerpt:
      'From FSC-certified Nordic spruce fibers to tall-oil bio-polymer caps derived from pine paper-making byproducts.',
    body: [
      'Wellness cannot exist in isolation from the ecosystems that grow our food. Standard single-use beverage bottles lock petroleum plastics into landfills for centuries.',
      'Our carton body is milled from unbleached FSC® certified Nordic paperboard sourced from responsibly managed forests, reducing packaging carbon footprint by 65% compared to virgin glass or PET.',
      'Even our twist cap is molded from tall oil—a renewable plant-based resin recovered directly from the Nordic paper-making process—giving every 0.5L carton an 18% lower total climate impact.',
    ],
  },
  {
    id: 'reset-your-morning',
    title: 'Reset Your Morning: 3 Simple Habits for Sustained Focus',
    date: 'August 19, 2026',
    readTime: '3 min read',
    category: 'Article',
    visualVariant: 'sunrise',
    excerpt:
      'Align hydration, natural morning light, and plant-derived micronutrients before your first cup of coffee.',
    body: [
      'Cortisol peaks naturally within thirty minutes of waking. Flooding the body with caffeine during that window spikes jitters without addressing overnight cellular dehydration.',
      'Step outside for five minutes of natural daylight, pair 250ml of chilled cold-pressed greens with mineral hydration, and take ten slow nasal breaths before opening your laptop.',
      'By anchoring your morning around clean plant nutrients first, afternoon energy dips soften and mental clarity stays steady well into the evening.',
    ],
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'what-is-savor',
    question: 'What is Savor Daily Green Supplement Juice?',
    answer:
      'Savor is a cold-pressed daily green supplement juice crafted from 15 organic botanicals, leafy greens, and citrus—delivered in 97% plant-based 0.5L cartons with zero added sugar or artificial preservatives.',
  },
  {
    id: 'eco-packaging',
    question: "What makes Savor's packaging eco-friendly?",
    answer:
      'Every Savor carton is built from FSC® certified Nordic paperboard paired with a bio-based tall-oil cap derived from paper-making byproducts. This lowers packaging carbon footprint by 65% and climate impact by 18%.',
  },
  {
    id: 'freshness',
    question: 'How long does Savor stay fresh?',
    answer:
      'Unopened cartons stay fresh for up to 45 days refrigerated thanks to our ultra-thin oxygen-barrier lining and cold-pressure preservation. Once opened, enjoy within 48 hours for peak enzymatic potency.',
  },
  {
    id: 'subscription',
    question: 'How does the Savor subscription work?',
    answer:
      'Choose a 12-pack or 24-pack cadence delivered chilled every 2 or 4 weeks. Subscribers save 15% on every shipment and can pause, skip, or swap delivery dates anytime with one click.',
  },
  {
    id: 'satisfaction',
    question: "What if I'm not satisfied with my first order?",
    answer:
      'Your first box is backed by our 30-day Clean Vitality Guarantee. If Savor does not elevate your daily ritual, reach out within 30 days for a full, hassle-free refund.',
  },
  {
    id: 'additives',
    question: 'Are there any added sugars, preservatives, or artificial flavors?',
    answer:
      'Never. Every 0.5L carton contains 100% cold-pressed plant juices and functional botanical extracts with zero added sugar, zero synthetic stabilizers, and zero artificial flavors.',
  },
];
