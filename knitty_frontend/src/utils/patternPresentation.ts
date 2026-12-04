import type { Pattern } from '../api/knitty';

type PatternPreview = Pick<Pattern, 'nombre' | 'guiaUrl' | 'imagenUrl'>;

const NATURAL_TITLES: Record<string, string> = {
  '/gallery/clothes/Easy-crochet-cape-with-hood-free-pattern.webp': 'Crochet Cape With Hood',
  '/gallery/clothes/Maxi-Crochet-lace-skirt-free-pattern.jpg': 'Maxi Crochet Lace Skirt',
  '/gallery/clothes/cardigan.png': 'Cream Crochet Cardigan',
  '/gallery/clothes/clothe_10/clothes_10.jpg': 'Black Lace Crochet Capelet',
  '/gallery/clothes/clothe_9/clothe_9.jpg': 'Gothic Spiderweb Top',
  '/gallery/clothes/womens-bell-sleeve-crochet-top-pattern.jpg': 'Bell Sleeve Crochet Sweater',
  '/gallery/complements/LayerCakeCowlNeckWarmerFreeCrochetPatternForWomen1_web.webp': 'Layer Cake Cowl Neck Warmer',
  '/gallery/complements/SecretGardenVictorianFingerlessGlovesFreeCrochetPattern1_web.webp': 'Secret Garden Fingerless Gloves',
  '/gallery/complements/chal.webp': 'Pink Crochet Shawl',
  '/gallery/complements/complement_1/complements_1.jpg': 'Striped Crochet Leg Warmers',
  '/gallery/complements/crochet-patterns-lace-fan-collar-adult.webp': 'Lace Fan Collar',
  '/gallery/home/Halloween-CAT-Skull-Pillow-Pattern-SeeLoveShare.webp': 'Halloween Cat Skull Cushion',
  '/gallery/home/Halloween-Skull-Finals.jpg': 'Halloween Crochet Skull Garland',
  '/gallery/home/candles.png': 'Crochet Candle Holders',
  '/gallery/home/crochet-flowers.jpg': 'Colorful Crochet Flowers',
  '/gallery/home/home_1/HomeDecor_1.jpg': 'Celestial Sun and Moon Blanket',
  '/gallery/home/home_2/home_2.jpg': 'Sun and Moon Crochet Cushions',
  '/gallery/plushies/Free-No-Sew-Black-Cat-Amigurumi-Crochet-Pattern.jpg': 'Black Cat Amigurumi',
  '/gallery/plushies/domo.jpg': 'Domo Crochet Plush',
  '/gallery/plushies/kuromi.png': 'Kuromi Plush',
  '/gallery/plushies/miguelangelo.jpg': 'Michelangelo Turtle Plush',
  '/gallery/plushies/plushie_1/plushie_1.png': 'Flower Bunny Amigurumi',
  '/gallery/plushies/plushie_2/plushies_2.jpg': 'Kuromi Hooded Plush',
  '/patterns/home/home-3/guide.pdf': 'Cozy Hot Water Bottle Cover',
  '/patterns/home/home-4/guide.pdf': 'Moonlit Cottage Wall Hanging',
  '/patterns/home/home-5/guide.pdf': 'Fringed Knit Throw Blanket',
  '/patterns/home/home-6/guide.pdf': 'Autumn Cup Cozy',
  '/patterns/home/home-7/guide.pdf': 'Ghost Doily Centerpiece',
  '/patterns/home/home-8/guide.pdf': 'Rustic Crochet Pumpkins',
  '/patterns/home/home-9/guide.pdf': 'Bear Glasses Holder',
  '/patterns/home/home-10/guide.pdf': 'Textured Knit Dishcloth',
  '/patterns/home/home-11/guide.pdf': 'Sunflower Coasters',
  '/patterns/home/home-12/guide.pdf': 'Memento Mori Wall Hanging',

  '/patterns/clothes/clothe-1/guide.pdf': 'Spiderweb Mesh Top',
  '/patterns/clothes/clothe-2/guide.pdf': 'Mermaid Fringe Skirt',
  '/patterns/clothes/clothe-3/guide.pdf': 'Hot Pink Halter Dress',
  '/patterns/clothes/clothe-4/guide.pdf': 'Goth Mesh Top',
  '/patterns/clothes/clothe-5/guide.pdf': 'Simple Knit Mini Skirt',
  '/patterns/clothes/clothe-6/guide.pdf': 'Chevron Lace Cardigan',
  '/patterns/clothes/clothe-7/guide.pdf': 'Skull Hooded Vest',
  '/patterns/clothes/clothe-8/guide.pdf': 'Bell Sleeve Shrug',
  '/patterns/clothes/clothe-9/guide.pdf': 'Lace Capelet',
  '/patterns/clothes/clothe-10/guide.pdf': 'Fringed Knit Poncho',
  '/patterns/clothes/clothe-11/guide.pdf': 'Skull Sweater',
  '/patterns/clothes/clothe-12/guide.pdf': 'Simple Crochet Corset',
  '/patterns/clothes/clothe-13/guide.pdf': 'Classic Knit Tunic',
  '/patterns/clothes/clothe-14/guide.pdf': 'Spiderweb Poncho',

  '/patterns/complements/complement-2/guide.pdf': 'Lace Scrunchie',
  '/patterns/complements/complement-3/guide.pdf': 'Butterfly Belt',
  '/patterns/complements/complement-4/guide.pdf': 'Bunny Drawstring Pouches',
  '/patterns/complements/complement-5/guide.pdf': 'Forest Spirit Pouch',
  '/patterns/complements/complement-6/guide.pdf': 'Coquette Bow Clip',
  '/patterns/complements/complement-7/guide.pdf': 'Heart Mesh Tote',
  '/patterns/complements/complement-8/guide.pdf': 'Ruffled Scrunchie',
  '/patterns/complements/complement-9/guide.pdf': 'Star Purse',
  '/patterns/complements/complement-10/guide.pdf': 'Cherry Charm Strap',
  '/patterns/complements/complement-11/guide.pdf': 'Soot Sprite Drawstring Pouch',
  '/patterns/complements/complement-12/guide.pdf': 'Butterfly Earrings',
  '/patterns/complements/complement-13/guide.pdf': 'Lace Cuffs',
  '/patterns/complements/complement-14/guide.pdf': 'Leg Warmer Set',
  '/patterns/complements/complement-15/guide.pdf': 'Bee Garden Charms',
  '/patterns/complements/complement-16/guide.pdf': 'Mini Axolotl Keychain',
  '/patterns/complements/complement-17/guide.pdf': 'Cupcake Keychain',
  '/patterns/complements/complement-18/guide.pdf': 'Kawaii Ghost Charm',

  '/patterns/plushies/plushie-1/guide.pdf': 'Sprout Adventure Doll',
  '/patterns/plushies/plushie-2/guide.pdf': 'Froggy Amigurumi',
  '/patterns/plushies/plushie-3/guide.pdf': 'Blond Hero Doll',
  '/patterns/plushies/plushie-4/guide.pdf': 'Cozy Beanie Doll',
  '/patterns/plushies/plushie-5/guide.pdf': 'Fire Spirit Plush',
  '/patterns/plushies/plushie-6/guide.pdf': 'Pink Starfish Plush',
  '/patterns/plushies/plushie-7/guide.pdf': 'Plague Doctor Amigurumi',
  '/patterns/plushies/plushie-8/guide.pdf': 'Western Crab Plush',
  '/patterns/plushies/plushie-9/guide.pdf': 'Puppy Trio Plush',
  '/patterns/plushies/plushie-10/guide.pdf': 'Berry Sprite Plush',
  '/patterns/plushies/plushie-11/guide.pdf': 'Bunny Crochet Guide',
  '/patterns/plushies/plushie-12/guide.pdf': 'Flower Bunny Plush',
};

const GENERIC_TITLE = /^(clothes?|complements?|plushies?|home)\s*\d+$/i;

function normalizePath(path?: string | null): string {
  if (!path) return '';
  try {
    const url = new URL(path);
    return url.pathname;
  } catch {
    return path.startsWith('/') ? path : `/${path}`;
  }
}

export function getPatternDisplayName(pattern: PatternPreview): string {
  const rawName = pattern.nombre?.trim() ?? '';
  const guidePath = normalizePath(pattern.guiaUrl);
  const imagePath = normalizePath(pattern.imagenUrl);

  const mappedTitle = NATURAL_TITLES[guidePath] ?? NATURAL_TITLES[imagePath] ?? NATURAL_TITLES[imagePath.replace(/\/cover\.[^.]+$/, '/guide.pdf')];
  if (mappedTitle) return mappedTitle;

  if (!rawName || GENERIC_TITLE.test(rawName)) {
    const lastSegment = guidePath || imagePath;
    if (lastSegment) {
      return lastSegment
        .split('/')
        .filter(Boolean)
        .slice(-2, -1)[0]
        ?.replace(/[-_]+/g, ' ')
        .replace(/\b\w/g, (char) => char.toUpperCase()) || 'Free Pattern';
    }
  }

  return rawName || 'Free Pattern';
}
