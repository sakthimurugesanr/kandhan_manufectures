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
  'grey-hoodie': 'A grey pullover hoodie with a drawstring hood, ribbed cuffs and a front pouch pocket.',
  'pink-hoodie': 'A dusty pink pullover hoodie with a drawstring hood and front pouch pocket.',
  'black-tee': 'A plain black short-sleeve tee with a round neckline for everyday layering.',
  'navy-tee': 'A navy short-sleeve crew-neck tee with a clean, solid-colour finish.',
  'blue-polo': 'A royal blue short-sleeve polo with a structured collar and button placket.',
  'burgundy-polo': 'A burgundy short-sleeve polo with a collared neckline and button placket.',
  'black-track': 'Black tapered track pants with a drawstring waistband and contrasting side stripes.',
  'graphic-tee': 'A black short-sleeve crew-neck tee featuring a motorsport-inspired front graphic.',
  'cream-long-sleeve': 'A cream long-sleeve top with a round neckline and a solid-colour finish.',
  'olive-long-sleeve': 'An olive green long-sleeve crew-neck top for casual layering.',
  'pink-sleeveless': 'A pale pink sleeveless top with a rounded neckline and a clean finish.',
  'school-set': 'A coordinated school set with a navy vest, white collared shirt, tie and navy trousers.',
  'junior-jersey': 'A blue long-sleeve sports jersey with contrasting white side panels. Junior sizing is proposed for this collection.',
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
  'Long Sleeve': { fabric: 'To be confirmed', gsm: 'To be confirmed', fit: 'Regular', construction: 'Round neckline and full-length sleeves', measurement: 'chest', ease: 8, length: 68 },
  'Sleeveless T-Shirts': { fabric: 'To be confirmed', gsm: 'To be confirmed', fit: 'Regular', construction: 'Sleeveless armholes and round neckline', measurement: 'chest', ease: 8, length: 64 },
  'Graphic T-Shirts': { fabric: 'To be confirmed', gsm: 'To be confirmed', fit: 'Regular', construction: 'Short sleeves, crew neck and front graphic', measurement: 'chest', ease: 8, length: 66 },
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
  'Long Sleeve': ['Round Neck', 'Hoodies', 'Polo T-Shirts'],
  'Sleeveless T-Shirts': ['Round Neck', 'Graphic T-Shirts', 'Long Sleeve'],
  'Graphic T-Shirts': ['Round Neck', 'Hoodies', 'Long Sleeve'],
};

export function getRelatedProducts(product: Product, catalog: Product[]) {
  const others = catalog.filter((item) => item.id !== product.id);
  const ranked = [product.category, ...relatedCategories[product.category]];
  return [...others].sort((a, b) => {
    const rank = (category: Category) => {
      const index = ranked.indexOf(category);
      return index < 0 ? ranked.length : index;
    };
    const audienceRank = (item: Product) => item.audience.some((audience) => product.audience.includes(audience)) ? 0 : 1;
    return audienceRank(a) - audienceRank(b) || rank(a.category) - rank(b.category);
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
  const construction = product.id === 'school-set' ? 'School vest, collared shirt, tie and trousers'
    : product.id === 'junior-jersey' ? 'Long sleeves and contrasting side panels'
    : spec.construction;
  return { fabric: 'Confirm with team', gsm: 'GSM on request', fit: spec.fit, construction, measurement: spec.measurement, chart, description: descriptions[product.id] || `${product.name} from our clothing collection.` };
}
