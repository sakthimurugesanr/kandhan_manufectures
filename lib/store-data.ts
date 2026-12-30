export type Category = 'Hoodies' | 'Round Neck' | 'Polo T-Shirts' | 'Trousers' | 'Track Pants' | 'Oversized T-Shirts' | 'School Uniforms' | 'Jerseys' | 'Long Sleeve' | 'Sleeveless T-Shirts' | 'Graphic T-Shirts';

export const audiences = ['Men', 'Women', 'Kids'] as const;
export type Audience = (typeof audiences)[number];

export type Product = {
  id: string;
  name: string;
  category: Category;
  audience: readonly Audience[];
  price: number;
  image: string;
  alt: string;
  sizes: string[];
};

export type DeliveryDetails = {
  name: string;
  phone: string;
  address: string;
  city: string;
  postal: string;
};

export type Order = { number: string; items: Record<string, number>; total: number };

const image = (name: string) => `/product-images/${name}.webp`;
const adultSizes = ['S', 'M', 'L', 'XL', 'XXL'];
const waistSizes = ['28', '30', '32', '34', '36', '38'];
const schoolSizes = ['6–7Y', '8–9Y', '10–11Y', '12–13Y', '14–15Y'];
const adults: readonly Audience[] = ['Men', 'Women'];

// Collection assignments and prices are starting catalog values for review.
export const products: Product[] = [
  { id: 'grey-hoodie', name: 'Grey Pullover Hoodie', category: 'Hoodies', audience: adults, price: 1299, image: image('grey-hoodie'), alt: 'Grey pullover hoodie with drawstrings and front pocket', sizes: adultSizes },
  { id: 'black-tee', name: 'Black Round Neck Tee', category: 'Round Neck', audience: adults, price: 599, image: image('black-tee'), alt: 'Plain black short-sleeve crew-neck T-shirt', sizes: adultSizes },
  { id: 'blue-polo', name: 'Royal Blue Polo', category: 'Polo T-Shirts', audience: adults, price: 899, image: image('blue-polo'), alt: 'Royal blue short-sleeve polo with button collar', sizes: adultSizes },
  { id: 'black-track', name: 'Black Track Pants', category: 'Track Pants', audience: adults, price: 999, image: image('black-track'), alt: 'Black tapered track pants with side stripes and drawstring waist', sizes: waistSizes },
  { id: 'navy-tee', name: 'Navy Round Neck Tee', category: 'Round Neck', audience: adults, price: 599, image: image('navy-tee'), alt: 'Navy short-sleeve crew-neck T-shirt', sizes: adultSizes },
  { id: 'graphic-tee', name: 'Black Graphic Tee', category: 'Graphic T-Shirts', audience: adults, price: 799, image: image('graphic-tee'), alt: 'Black crew-neck T-shirt with a motorsport graphic', sizes: adultSizes },
  { id: 'pink-hoodie', name: 'Dusty Pink Pullover Hoodie', category: 'Hoodies', audience: adults, price: 1299, image: image('pink-hoodie'), alt: 'Dusty pink hoodie with drawstrings and front pocket', sizes: adultSizes },
  { id: 'burgundy-polo', name: 'Burgundy Polo', category: 'Polo T-Shirts', audience: adults, price: 899, image: image('burgundy-polo'), alt: 'Burgundy short-sleeve collared polo', sizes: adultSizes },
  { id: 'cream-long-sleeve', name: 'Cream Long Sleeve Tee', category: 'Long Sleeve', audience: adults, price: 799, image: image('cream-long-sleeve'), alt: 'Cream long-sleeve crew-neck top', sizes: adultSizes },
  { id: 'olive-long-sleeve', name: 'Olive Long Sleeve Tee', category: 'Long Sleeve', audience: adults, price: 799, image: image('olive-long-sleeve'), alt: 'Olive green long-sleeve crew-neck top', sizes: adultSizes },
  { id: 'pink-sleeveless', name: 'Pink Sleeveless Tee', category: 'Sleeveless T-Shirts', audience: ['Women'], price: 599, image: image('pink-sleeveless'), alt: 'Pale pink sleeveless round-neck top', sizes: adultSizes },
  { id: 'school-set', name: 'Navy School Uniform Set', category: 'School Uniforms', audience: ['Kids'], price: 1499, image: image('school-uniform'), alt: 'Navy school vest and trousers with a white collared shirt', sizes: schoolSizes },
  { id: 'junior-jersey', name: 'Blue Junior Sports Jersey', category: 'Jerseys', audience: ['Kids'], price: 799, image: image('blue-sports-jersey'), alt: 'Blue long-sleeve sports jersey with white side panels', sizes: schoolSizes },
];

export function productsForAudience(audience: Audience): Product[] {
  const matching = products.filter((product) => product.audience.includes(audience));
  if (audience !== 'Women') return matching;
  const featured = ['pink-sleeveless', 'pink-hoodie', 'cream-long-sleeve', 'burgundy-polo', 'olive-long-sleeve'];
  const rank = (id: string) => featured.includes(id) ? featured.indexOf(id) : featured.length;
  return matching.sort((a, b) => rank(a.id) - rank(b.id));
}

export const categories: { name: Category; image: string; alt: string; description: string }[] = [
  { name: 'Hoodies', image: image('grey-hoodie'), alt: 'Grey pullover hoodie', description: 'Pullovers & layers' },
  { name: 'Round Neck', image: image('black-tee'), alt: 'Black round neck T-shirt', description: 'Everyday tees' },
  { name: 'Polo T-Shirts', image: image('blue-polo'), alt: 'Blue polo T-shirt', description: 'Classic collars' },
  { name: 'Track Pants', image: image('black-track'), alt: 'Black track pants', description: 'Active essentials' },
  { name: 'Long Sleeve', image: image('cream-long-sleeve'), alt: 'Cream long-sleeve top', description: 'Long-sleeve layers' },
  { name: 'School Uniforms', image: image('school-uniform'), alt: 'Navy school uniform set', description: 'School-ready sets' },
  { name: 'Jerseys', image: image('blue-sports-jersey'), alt: 'Blue sports jersey', description: 'Teamwear' },
  { name: 'Graphic T-Shirts', image: image('graphic-tee'), alt: 'Black graphic T-shirt', description: 'Printed tees' },
  { name: 'Sleeveless T-Shirts', image: image('pink-sleeveless'), alt: 'Pink sleeveless top', description: 'Sleeveless styles' },
];

export const formatPrice = (price: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price);

export const bagKey = (id: string, size: string) => `${id}::${size}`;
export function resolveBagItem(key: string) {
  const [id, size] = key.split('::');
  if (!id || !size || bagKey(id, size) !== key) return null;
  const product = products.find((item) => item.id === id && item.sizes.includes(size));
  return product ? { product, size } : null;
}
