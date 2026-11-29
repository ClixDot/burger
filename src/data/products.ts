export type LayerType =
  | 'bunBottom'
  | 'bunTop'
  | 'lettuce'
  | 'tomato'
  | 'cheese'
  | 'patty'
  | 'pickles'
  | 'sauce'
  | 'onion'
  | 'bacon'
  | 'onionRings';

export interface Layer {
  type: LayerType;
  /** Label shown in the exploded-burger story (hero burger only). */
  label?: string;
}

export interface BunStyle {
  /** Crust colour at the crown of the bun. */
  crown: string;
  /** Lighter crust colour towards the rim. */
  rim: string;
  /** Cut crumb colour. */
  crumb: string;
  sesame: boolean;
  salt?: boolean;
  /** Egg-wash glaze strength 0..1 (clearcoat). */
  glaze: number;
  /** Dome height multiplier. */
  dome?: number;
}

export interface Product {
  id: string;
  index: string;
  name: string;
  category: string;
  short: string;
  description: string;
  ingredients: string[];
  allergens: string[];
  /** Price in EUR. PLACEHOLDER until the brand confirms pricing. */
  price: number;
  bestseller: boolean;
  accent: string;
  bun: BunStyle;
  sauceColor: string;
  cheeseColor: string;
  /** Layers from bottom to top. */
  layers: Layer[];
}

/** All prices are placeholders until confirmed by the brand. */
export const PRICES_ARE_PLACEHOLDERS = true;
export const CURRENCY = '€';

export const products: Product[] = [
  {
    id: 'signature',
    index: '01',
    name: 'The Ember Signature',
    category: 'Signature Special',
    short: 'Dry-aged beef, aged cheddar, Ember sauce.',
    description:
      'Our house burger and the reason we light the grill. Forty-day dry-aged beef seared over live embers, two-year cheddar, heirloom tomato and our smoked-paprika Ember sauce, held together by a butter-glazed sesame brioche.',
    ingredients: [
      'Sesame brioche',
      'Dry-aged beef patty',
      'Aged cheddar',
      'Heirloom tomato',
      'Butter lettuce',
      'Dill pickles',
      'Ember sauce',
    ],
    allergens: ['Gluten', 'Milk', 'Egg', 'Sesame', 'Mustard'],
    price: 16.5,
    bestseller: true,
    accent: '#C83C2E',
    bun: { crown: '#9a4f1a', rim: '#e3a85c', crumb: '#f1dfb8', sesame: true, glaze: 0.55 },
    sauceColor: '#d9662e',
    cheeseColor: '#f0a31c',
    layers: [
      { type: 'bunBottom', label: 'Toasted brioche base' },
      { type: 'lettuce', label: 'Butter lettuce' },
      { type: 'tomato', label: 'Heirloom tomato' },
      { type: 'patty', label: 'Dry-aged beef, ember seared' },
      { type: 'cheese', label: 'Two-year aged cheddar' },
      { type: 'pickles', label: 'House dill pickles' },
      { type: 'sauce', label: 'Smoked Ember sauce' },
      { type: 'bunTop', label: 'Sesame brioche crown' },
    ],
  },
  {
    id: 'classic',
    index: '02',
    name: 'The Classic',
    category: 'Classic',
    short: 'Smashed beef, American cheese, crisp onion.',
    description:
      'The burger we grew up on, done properly. A thin smashed patty with lacy caramelised edges, melted American cheese, raw white onion, lettuce, tomato and house burger sauce in a soft sesame bun.',
    ingredients: [
      'Sesame bun',
      'Smashed beef patty',
      'American cheese',
      'White onion',
      'Iceberg lettuce',
      'Tomato',
      'House burger sauce',
    ],
    allergens: ['Gluten', 'Milk', 'Egg', 'Sesame'],
    price: 12.0,
    bestseller: false,
    accent: '#D8C8B2',
    bun: { crown: '#b0662a', rim: '#ebbd78', crumb: '#f4e6c6', sesame: true, glaze: 0.3, dome: 0.92 },
    sauceColor: '#ef8a6a',
    cheeseColor: '#f6b93b',
    layers: [
      { type: 'bunBottom' },
      { type: 'sauce' },
      { type: 'lettuce' },
      { type: 'tomato' },
      { type: 'patty' },
      { type: 'cheese' },
      { type: 'onion' },
      { type: 'bunTop' },
    ],
  },
  {
    id: 'double-cheese',
    index: '03',
    name: 'Double Cheese',
    category: 'Cheese',
    short: 'Two patties, two slices, potato bun.',
    description:
      'Twice the beef and twice the cheese, built for people who know exactly what they came for. Two seared patties, two slices of melted cheddar, pickles and onion in a glossy potato bun.',
    ingredients: [
      'Potato bun',
      'Two beef patties',
      'Double cheddar',
      'Dill pickles',
      'White onion',
      'Mustard mayo',
    ],
    allergens: ['Gluten', 'Milk', 'Egg', 'Mustard'],
    price: 14.5,
    bestseller: true,
    accent: '#F0A31C',
    bun: { crown: '#c27a2e', rim: '#f0c77f', crumb: '#f7eac9', sesame: false, glaze: 0.8, dome: 0.85 },
    sauceColor: '#e9b84a',
    cheeseColor: '#f3a81e',
    layers: [
      { type: 'bunBottom' },
      { type: 'sauce' },
      { type: 'patty' },
      { type: 'cheese' },
      { type: 'patty' },
      { type: 'cheese' },
      { type: 'pickles' },
      { type: 'onion' },
      { type: 'bunTop' },
    ],
  },
  {
    id: 'smoky-bbq',
    index: '04',
    name: 'Smoky BBQ',
    category: 'Smoked',
    short: 'Hickory bacon, crisp onion rings, pretzel bun.',
    description:
      'Low and slow flavour on a fast grill. Beef patty, smoked cheddar, hickory bacon and beer-battered onion rings, glazed with our molasses barbecue sauce in a salted pretzel bun.',
    ingredients: [
      'Salted pretzel bun',
      'Beef patty',
      'Smoked cheddar',
      'Hickory bacon',
      'Onion rings',
      'Molasses BBQ sauce',
    ],
    allergens: ['Gluten', 'Milk', 'Egg', 'Barley'],
    price: 15.5,
    bestseller: false,
    accent: '#7A2E14',
    bun: { crown: '#4a2410', rim: '#8a4a1e', crumb: '#e8d3a8', sesame: false, salt: true, glaze: 0.9, dome: 0.95 },
    sauceColor: '#5e1d0b',
    cheeseColor: '#e57f12',
    layers: [
      { type: 'bunBottom' },
      { type: 'sauce' },
      { type: 'patty' },
      { type: 'cheese' },
      { type: 'bacon' },
      { type: 'onionRings' },
      { type: 'sauce' },
      { type: 'bunTop' },
    ],
  },
];

export const heroProduct = products[0];

export function formatPrice(value: number) {
  return `${CURRENCY}${value.toFixed(2)}`;
}

/** Optional: drop a compressed film into /public/videos and set its path here. */
export const FILM_SRC: string | null = null;
