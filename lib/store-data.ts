export type Category = 'Hoodies' | 'Round Neck' | 'Polo T-Shirts' | 'Trousers' | 'Track Pants' | 'Oversized T-Shirts' | 'School Uniforms' | 'Jerseys';

const asset = (file: string) => `/Cloths-Assets/${encodeURIComponent(`Gemini_Generated_Image_${file}.webp`)}`;

const images = {
  hoodie: asset('7eece45083cb5b64'),
  round: asset('8c9a19cd6657a1a2'),
  polo: asset('4a68ff67cd93ccf6'),
  pants: asset('565fc8fe8238c31f'),
  oversized: asset('dd264f1ab30fdae7 (1)'),
  uniform: asset('a65a4f5d844dcea4'),
  jersey: asset('968a97477a255139'),
  kidsJersey: asset('3ea1d7aec03df67c'),
  burgundy: asset('dd264f1ab30fdae7 (2)'),
  purple: asset('dd264f1ab30fdae7'),
};

export type Product = {
  id: string;
  name: string;
  category: Category;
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

const adultSizes = ['S', 'M', 'L', 'XL', 'XXL'];
const waistSizes = ['28', '30', '32', '34', '36', '38'];
const schoolSizes = ['6–7Y', '8–9Y', '10–11Y', '12–13Y', '14–15Y'];

export const products: Product[] = [
  { id: 'red-hoodie', name: 'Classic Red Hoodie', category: 'Hoodies', price: 1299, image: images.hoodie, alt: 'Red pullover hoodie', sizes: adultSizes },
  { id: 'blue-round', name: 'Classic Blue Round Neck', category: 'Round Neck', price: 599, image: images.round, alt: 'Blue round neck T-shirt', sizes: adultSizes },
  { id: 'blue-polo', name: 'Royal Blue Polo', category: 'Polo T-Shirts', price: 899, image: images.polo, alt: 'Blue collared polo T-shirt', sizes: adultSizes },
  { id: 'black-trouser', name: 'Everyday Black Trousers', category: 'Trousers', price: 1099, image: images.pants, alt: 'Black full-length trousers', sizes: waistSizes },
  { id: 'black-track', name: 'Black Track Pants', category: 'Track Pants', price: 999, image: images.pants, alt: 'Black tapered track pants', sizes: waistSizes },
  { id: 'green-oversized', name: 'Forest Green Oversized Tee', category: 'Oversized T-Shirts', price: 799, image: images.oversized, alt: 'Forest green relaxed T-shirt', sizes: adultSizes },
  { id: 'school-set', name: 'Classic School Uniform Set', category: 'School Uniforms', price: 1499, image: images.uniform, alt: 'School uniform outfits with shirt, tie and navy bottoms', sizes: schoolSizes },
  { id: 'blue-jersey', name: 'Blue Football Jersey', category: 'Jerseys', price: 999, image: images.jersey, alt: 'Blue football jersey with number ten', sizes: adultSizes },
  { id: 'burgundy-tee', name: 'Burgundy Round Neck', category: 'Round Neck', price: 599, image: images.burgundy, alt: 'Burgundy round neck T-shirt', sizes: adultSizes },
  { id: 'purple-tee', name: 'Purple Round Neck', category: 'Round Neck', price: 599, image: images.purple, alt: 'Purple round neck T-shirt', sizes: adultSizes },
  { id: 'junior-jersey', name: 'Junior Team Jersey Set', category: 'Jerseys', price: 799, image: images.kidsJersey, alt: 'Junior red and navy sports uniform set', sizes: schoolSizes },
];

export const categories: { name: Category; image: string; alt: string; description: string }[] = [
  { name: 'Hoodies', image: images.hoodie, alt: 'Red hoodie', description: 'Pullovers & layers' },
  { name: 'Round Neck', image: images.round, alt: 'Blue round neck T-shirt', description: 'Everyday tees' },
  { name: 'Polo T-Shirts', image: images.polo, alt: 'Blue polo T-shirt', description: 'Classic collars' },
  { name: 'Trousers', image: images.pants, alt: 'Black trousers', description: 'Everyday bottoms' },
  { name: 'Track Pants', image: images.pants, alt: 'Black track pants', description: 'Active essentials' },
  { name: 'Oversized T-Shirts', image: images.oversized, alt: 'Green relaxed T-shirt', description: 'Relaxed fits' },
  { name: 'School Uniforms', image: images.uniform, alt: 'School uniform sets', description: 'School-ready sets' },
  { name: 'Jerseys', image: images.jersey, alt: 'Blue football jersey', description: 'Teamwear' },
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
