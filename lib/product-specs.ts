import type { Category, Product } from './store-data';

export type SizeRow = { size: string; min: number; max: number; garmentWidth: number; length: number };
export type ProductSpec = {
  fabric: string;
  gsm: string;
  fit: string;
  construction: string;
  measurement: 'chest' | 'waist';
  chart: SizeRow[];
};

const descriptions: Record<string, string> = {
  'red-hoodie': 'A warm pullover hoodie with a roomy front pocket and adjustable hood, designed for layering on cooler days.',
  'blue-round': 'A versatile crew-neck tee with short sleeves and a clean silhouette for everyday wear.',
  'blue-polo': 'A collared short-sleeve polo with a button placket for a neat, comfortable finish.',
  'black-trouser': 'A full-length black bottom designed for a clean everyday silhouette and comfortable movement.',
  'black-track': 'A tapered pair of track pants designed for active wear and easy movement.',
  'green-oversized': 'A relaxed T-shirt with a roomy cut and dropped-shoulder styling for a contemporary streetwear look.',
  'school-set': 'A coordinated school uniform set designed for daily wear, with a structured shirt and matching school bottoms.',
  'blue-jersey': 'A football-style jersey with a bold team look, made for training, match days and custom team printing.',
  'burgundy-tee': 'A deep burgundy crew-neck tee with a simple short-sleeve cut for easy everyday styling.',
  'purple-tee': 'A purple round-neck tee with a clean finish and a comfortable everyday cut.',
  'junior-jersey': 'A junior sports uniform set with a coordinated jersey and shorts for team activities.',
};

const specifications: Record<Category, Omit<ProductSpec, 'chart' | 'measurement'> & {
  measurement: 'chest' | 'waist'; ease: number; length: number;
}> = {
  Hoodies: { fabric: 'Cotton fleece blend', gsm: '280–320 GSM', fit: 'Regular relaxed', construction: 'Pullover hood, ribbed cuffs and front pouch', measurement: 'chest', ease: 14, length: 66 },
  'Round Neck': { fabric: 'Cotton single jersey', gsm: '180–200 GSM', fit: 'Regular', construction: 'Ribbed crew neck and short sleeves', measurement: 'chest', ease: 8, length: 66 },
  'Polo T-Shirts': { fabric: 'Cotton piqué knit', gsm: '200–240 GSM', fit: 'Regular', construction: 'Knitted collar and button placket', measurement: 'chest', ease: 8, length: 68 },
  Trousers: { fabric: 'Cotton twill blend', gsm: '220–260 GSM', fit: 'Straight leg', construction: 'Full-length leg and structured waistband', measurement: 'waist', ease: 0, length: 100 },
  'Track Pants': { fabric: 'Polyester stretch knit', gsm: '200–240 GSM', fit: 'Tapered', construction: 'Elastic waistband and tapered leg', measurement: 'waist', ease: 0, length: 98 },
  'Oversized T-Shirts': { fabric: 'Heavyweight cotton jersey', gsm: '220–260 GSM', fit: 'Oversized', construction: 'Dropped shoulders and ribbed neckline', measurement: 'chest', ease: 18, length: 70 },
  'School Uniforms': { fabric: 'Poly-cotton woven blend', gsm: '160–200 GSM', fit: 'School regular', construction: 'Collared shirt and coordinated uniform bottoms', measurement: 'chest', ease: 8, length: 45 },
  Jerseys: { fabric: 'Performance polyester knit', gsm: '130–160 GSM', fit: 'Athletic regular', construction: 'Sport neckline and print-ready front and back', measurement: 'chest', ease: 10, length: 66 },
};

const relatedCategories: Record<Category, Category[]> = {
  Hoodies: ['Round Neck', 'Oversized T-Shirts', 'Track Pants'],
  'Round Neck': ['Polo T-Shirts', 'Oversized T-Shirts', 'Hoodies'],
  'Polo T-Shirts': ['Round Neck', 'Trousers', 'School Uniforms'],
  Trousers: ['Polo T-Shirts', 'Track Pants', 'School Uniforms'],
  'Track Pants': ['Jerseys', 'Hoodies', 'Trousers'],
  'Oversized T-Shirts': ['Hoodies', 'Round Neck', 'Track Pants'],
  'School Uniforms': ['Polo T-Shirts', 'Trousers', 'Jerseys'],
  Jerseys: ['Track Pants', 'School Uniforms', 'Polo T-Shirts'],
};

export function getRelatedProducts(product: Product, catalog: Product[]) {
  const others = catalog.filter((item) => item.id !== product.id);
  const ranked = [product.category, ...relatedCategories[product.category]];
  return [...others].sort((a, b) => {
    const rank = (category: Category) => {
      const index = ranked.indexOf(category);
      return index < 0 ? ranked.length : index;
    };
    return rank(a.category) - rank(b.category);
  }).slice(0, 4);
}

export function getProductSpec(product: Product): ProductSpec & { description: string } {
  const spec = specifications[product.category];
  const isJunior = product.sizes.some((size) => size.includes('Y'));
  const chart = product.sizes.map((size, index): SizeRow => {
    let min: number;
    let max: number;
    if (spec.measurement === 'waist') {
      const waist = Number(size) * 2.54;
      min = Math.round(waist - 2); max = Math.round(waist + 2);
    } else if (isJunior) {
      min = 54 + index * 5; max = min + 5;
    } else {
      min = 86 + index * 8; max = min + 8;
    }
    const baseLength = isJunior && product.category === 'Jerseys' ? 43 : spec.length;
    return { size, min, max, garmentWidth: max + spec.ease, length: baseLength + index * (isJunior ? 3 : 2) };
  });
  return { fabric: spec.fabric, gsm: spec.gsm, fit: spec.fit, construction: spec.construction, measurement: spec.measurement, chart, description: descriptions[product.id] || `${product.name} from our clothing collection.` };
}
