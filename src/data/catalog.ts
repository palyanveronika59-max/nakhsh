import shawlImg from '/src/assets/images/product_syunik_shawl_1794509524493.jpg';
import jacketImg from '/src/assets/images/product_gohar_jacket_1794509523394.jpg';
import dressImg from '/src/assets/images/product_arevakhach_dress_1794509523739.jpg';
import cardiganImg from '/src/assets/images/product_shirak_cardigan_1794509524541.jpg';
import carpetImg from '/src/assets/images/product_vaspurakan_carpet_1794509526219.jpg';
import ramHornsImg from '/src/assets/images/product_ramhorns_vest_1794511522678.jpg';
import sunRaysImg from '/src/assets/images/product_sunrays_cape_1794511522448.jpg';
import vishapagorgBackdropImg from '/src/assets/images/vishapagorg_dark_backdrop_1795721415377.jpg';
import heroHandPosterImg from '/src/assets/images/nakhsh_rings_hand_poster_1798664743250.jpg';

export const VISHAPAGORG_BACKDROP_IMAGE = vishapagorgBackdropImg;

export const BRAND_LOGO_URL =
  '/assets/aistudio/WhatsApp_Image_2026-11-12_at_11.04.47_bfc83b9b.jpeg';

export type MotifType =
  | 'arevagorg'
  | 'kenats'
  | 'khachadzev'
  | 'khoranagorg'
  | 'meghvabuyn'
  | 'proshaberd'
  | 'lori_pambak';

export type ProductCategory =
  | 'Վերարկուներ և ժակետներ'
  | 'Զգեստներ'
  | 'Տրիկոտաժ և շալեր'
  | 'Գորգեր';

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Վերարկուներ և ժակետներ',
  'Զգեստներ',
  'Տրիկոտաժ և շալեր',
  'Գորգեր',
];

export const MOTIF_OPTIONS: { id: MotifType; label: string }[] = [
  { id: 'arevagorg', label: 'Արևագորգ' },
  { id: 'kenats', label: 'Կենաց ծառի նախշ' },
  { id: 'khachadzev', label: 'Խաչաձև նախշ' },
  { id: 'khoranagorg', label: 'Խորանագորգ' },
  { id: 'meghvabuyn', label: 'Մեղվաբույնի նախշ' },
  { id: 'proshaberd', label: 'Պռոշաբերդի գորգի նախշ' },
  { id: 'lori_pambak', label: 'Լոռի-Փամբակի նախշ' },
];

export interface OrnamentOrigin {
  motifId: MotifType;
  motifName: string;
  armenianName: string;
  region: string;
  era: string;
  dyeOrigin: string;
  symbolism: string;
  history: string;
  weavingTechnique: string;
}

export interface KarinYouTubeTrack {
  youtubeId: string;
  title: string;
  channelName: string;
  region: string;
}

export interface CatalogItem {
  code: string;
  name: string;
  category: ProductCategory;
  price: number;
  image: string;
  material: string;
  colorTone: string;
  sizes: string[];
  tag?: string;
  description: string;
  origin: OrnamentOrigin;
  melody: KarinYouTubeTrack;
}

export const HERO_CAMPAIGN_IMAGE = heroHandPosterImg;

export const CATALOG_ITEMS: CatalogItem[] = [
  {
    code: 'NKH-101',
    name: 'Թիկնոց «Արևագորգ»',
    category: 'Տրիկոտաժ և շալեր',
    price: 385000,
    image: sunRaysImg,
    material: '100% քաշմիր, ոսկեթել արևային ժակարդ',
    colorTone: 'Թագավորական բուրգունդի և արևային ոսկի',
    sizes: ['XS', 'S', 'M', 'L'],
    tag: 'Արցախի ժառանգություն',
    description:
      'Ազատ ընկնող ճարտարապետական քաշմիրե թիկնոց՝ արևի ճառագայթաձև պատկերներ ունեցող «Արևագորգ» նախշով։ Յուրաքանչյուր ծալքում բացվում են արցախյան հին գորգերի արևային ճառագայթները։',
    origin: {
      motifId: 'arevagorg',
      motifName: 'Արևագորգ',
      armenianName: 'Արևագորգ',
      region: 'Արցախ',
      era: 'XVIII–XIX դարեր',
      dyeOrigin: 'Բնական «Որդան Կարմիր» ներկանյութ և վայրի դեղին ռեզեդա',
      symbolism:
        'Արևի ճառագայթաձև պատկերներով նախշ է, որը խորհրդանշում է կյանքն ու լույսը։ Հայտնի օրինակներ կան XVIII–XIX դարերից։',
      history:
        'Հիմնականում սերում է Արցախից։ Արևի սկավառակից սփռվող ճառագայթաձև պատկերները կազմում են արցախյան գորգագործական դպրոցի ամենահայտնի խորհրդանշական հորինվածքներից մեկը՝ XVIII–XIX դարերից պահպանված թանգարանային նմուշներով։',
      weavingTechnique:
        'Կրկնակի հայկական հանգույց (գյորդես) և շառավղային ոսկեթել ժակարդ',
    },
    melody: {
      youtubeId: 'jrRcZkTvlcQ',
      title: 'Հայ ազգագրական պարեր․ Արցախ (Կարին համույթ)',
      channelName: 'KARIN Folk Dance and Song Group',
      region: 'Արցախ · Ավանդական պար և երգ',
    },
  },
  {
    code: 'NKH-204',
    name: 'Շալ «Կենաց ծառ»',
    category: 'Տրիկոտաժ և շալեր',
    price: 165000,
    image: shawlImg,
    material: '70% քաշմիր, 30% թթենու մետաքս',
    colorTone: 'Որդան կարմիր բուրգունդի և ձիթապտղի ոսկի',
    sizes: ['Միասնական չափս (210 × 75 սմ)'],
    tag: 'Արխիվային նախշ',
    description:
      'Լայն և թեթև քաշմիրե շալ՝ ներկված բնական բաղադրատոմսերով։ Կտավի երկայնքով գործված է Արցախի գորգերի ճյուղավորված «Կենաց ծառի» զարդագոտին։',
    origin: {
      motifId: 'kenats',
      motifName: 'Կենաց ծառի նախշ',
      armenianName: 'Կենաց ծառի նախշ',
      region: 'Արցախ',
      era: 'XVIII–XIX դարեր',
      dyeOrigin: 'Նռան կեղևի թուրմ, տորոնի արմատ և որդան կարմիր',
      symbolism:
        'Պատկերում է ճյուղավորված ծառ և խորհրդանշում ընտանիքը, սերունդների շարունակականությունն ու կյանքը։',
      history:
        'Հիմնականում տարածված է Արցախի գորգագործական ավանդույթում։ Ամուր արմատներով և համաչափ ճյուղերով ծառը տոհմի միասնության, ընտանեկան օջախի ու սերնդեսերունդ փոխանցվող կենսական ուժի պատկերն է։',
      weavingTechnique: 'Երկկողմանի մետաքսե ժակարդային գործվածք՝ ձեռքի ծոպերով',
    },
    melody: {
      youtubeId: 'Jr5TaaAGjqE',
      title: 'Կարին — Գորանի (Կարին համույթ)',
      channelName: 'KARIN Folk Dance and Song Group',
      region: 'Արցախ · Ավանդական պարերգ',
    },
  },
  {
    code: 'NKH-308',
    name: 'Ժակետ «Խաչաձև»',
    category: 'Վերարկուներ և ժակետներ',
    price: 360000,
    image: jacketImg,
    material: 'Մետաքսե թավիշ, ոսկեթել ասեղնագործություն',
    colorTone: 'Մուգ նռնագույն բուրգունդի',
    sizes: ['S', 'M', 'L'],
    tag: 'Սյունիքի շարք',
    description:
      'Կառուցվածքային կարճ ժակետ՝ խիտ մետաքսե թավշից և կանգուն օձիքով։ Առջևի հատվածում գործված են Սյունիքի XIX դարի վերջի խաչաձև երկրաչափական մեդալիոնները։',
    origin: {
      motifId: 'khachadzev',
      motifName: 'Խաչաձև նախշ',
      armenianName: 'Խաչաձև նախշ',
      region: 'Սյունիք',
      era: 'XIX դարի վերջ',
      dyeOrigin: 'Տորոնի արմատների և կաղնու կեղևի եփուկ՝ խորը բորդո երանգի համար',
      symbolism:
        'Խաչաձև երկրաչափական պատկերներով նախշ է, որը մարմնավորում է հոգևոր պաշտպանությունը, աշխարհի չորս կողմերի ներդաշնակությունն ու լեռնային հաստատակամությունը։',
      history:
        'Հիմնականում՝ Սյունիք։ Հայտնի է Սյունիքի XIX դարի վերջի գորգագործությունից՝ իր աստիճանավոր խաչաձև երկրաչափական պատկերներով և հստակ եզրագծված կարմիր ու փղոսկրագույն նախշերով։',
      weavingTechnique: 'Բազմաշերտ ժակարդ՝ կրկնելով խավավոր գորգի երկրաչափությունը',
    },
    melody: {
      youtubeId: 'HVJ3vetX5HE',
      title: 'Կարին — Իշխանաց պար · Խնձորեսկ',
      channelName: 'KARIN Folk Dance and Song Group',
      region: 'Սյունիք (Խնձորեսկ) · Ավանդական պար',
    },
  },
  {
    code: 'NKH-412',
    name: 'Կարդիգան «Խորանագորգ»',
    category: 'Տրիկոտաժ և շալեր',
    price: 225000,
    image: cardiganImg,
    material: '100% բարձրլեռնային մերինոս բուրդ',
    colorTone: 'Օքսիդացված բուրգունդի և փղոսկր',
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'Տաք, ծավալուն կարդիգան՝ ընկուզենու փայտից կոճակներով։ Կրծքին և թևքերին հյուսված կամարաձև խորանները կրկնում են Շիրակի հին խորանագորգերի ճարտարապետական ռիթմը։',
    origin: {
      motifId: 'khoranagorg',
      motifName: 'Խորանագորգ',
      armenianName: 'Խորանագորգ',
      region: 'Շիրակ',
      era: 'XIX դար',
      dyeOrigin: 'Վայրի տորոնի արմատ և ընկույզի կեղև',
      symbolism:
        'Ունի խորան հիշեցնող կամարաձև պատկեր, որը կապված է հայկական եկեղեցական զարդարվեստի հետ։',
      history:
        'Հիմնականում բնորոշ է Շիրակին։ Գորգի կենտրոնական կամարաձև խորանը և նրանից կախված կանթեղանման զարդերը կրկնում են հայկական եկեղեցիների խորանների ու մանրանկարչության սրբազան երկրաչափությունը։',
      weavingTechnique:
        'Բարձր խտության ինտարսիա հյուսվածք՝ խորանաձև եզրագոտու կառուցվածքով',
    },
    melody: {
      youtubeId: 'E6xmeZ2BF9w',
      title: '«Կարին» համույթի ելույթը Գյումրիում',
      channelName: 'KARIN Folk Dance and Song Group',
      region: 'Շիրակ (Գյումրի) · Համույթի ելույթ',
    },
  },
  {
    code: 'NKH-505',
    name: 'Զգեստ «Մեղվաբույն»',
    category: 'Զգեստներ',
    price: 295000,
    image: dressImg,
    material: 'Ծանր մետաքս-ատլաս, գործված գոտի',
    colorTone: 'Գինեգույն բուրգունդի և սերուցքային ոսկի',
    sizes: ['XS', 'S', 'M', 'L'],
    tag: 'Արցախյան շարք',
    description:
      'Հոսող երկար զգեստ՝ հնեցված գինու գույն ունեցող փայլատ ծանր մետաքսից։ Գոտին և փեշի լայն եզրագիծը վերարտադրում են Արցախի մեղվաբնի վեցանկյուն ոճավորված բջիջները։',
    origin: {
      motifId: 'meghvabuyn',
      motifName: 'Մեղվաբույնի նախշ',
      armenianName: 'Մեղվաբույնի նախշ',
      region: 'Արցախ',
      era: 'XVIII–XIX դարեր',
      dyeOrigin: 'Որդան կարմիր, մեղրամոմի օխրա և վայրի նռան կեղև',
      symbolism:
        'Ունի մեղուների և մեղվաբնի ոճավորված պատկերներ։ Կապվում է աշխատասիրության, պտղաբերության և բարեկեցության հետ։',
      history:
        'Հիմնականում տարածված է Արցախում։ Մեղուների և մեղվաբնի ոճավորված պատկերներով կազմված զարդահորինվածքը տան օրհնության, արարող աշխատանքի և ընտանեկան բարեկեցության խորհրդանիշն է։',
      weavingTechnique: 'Գոբելենային ժապավեն՝ ոսկեթել վեցանկյուն հյուսվածքով',
    },
    melody: {
      youtubeId: 'NOfqDxbS_SY',
      title: 'Կարին — Վերվերի (Կարին համույթ)',
      channelName: 'KARIN Folk Dance and Song Group',
      region: 'Արցախ · Ավանդական խմբապար',
    },
  },
  {
    code: 'NKH-619',
    name: 'Գորգ «Պռոշաբերդ»',
    category: 'Գորգեր',
    price: 980000,
    image: carpetImg,
    material: '100% լեռնային ոչխարի բուրդ, ձեռքի հանգույց',
    colorTone: 'Թագավորական բուրգունդի, սև օբսիդիան, սերուցք',
    sizes: ['180 × 260 սմ', '200 × 300 սմ'],
    tag: 'Հավաքածուական նմուշ',
    description:
      'Ձեռագործ բնօրինակ խավավոր գորգ՝ Վայոց ձորի XIX դարի վերջի Պռոշաբերդի հռչակավոր գորգի արխիվային էսքիզով։ Ամրոցային կենտրոնական մեդալիոնները շրջանակված են իշխանական եզրագոտիով։',
    origin: {
      motifId: 'proshaberd',
      motifName: 'Պռոշաբերդի գորգի նախշ',
      armenianName: 'Պռոշաբերդի գորգի նախշ',
      region: 'Վայոց ձոր',
      era: 'XIX դարի վերջ',
      dyeOrigin: 'Արարատյան որդան կարմիր, ինդիգո և բնական փղոսկրե բուրդ',
      symbolism:
        'Լեռնային անառիկ ամրոցի երկրաչափությամբ նախշ է, որը մարմնավորում է տոհմական պատիվը, պաշտպանությունն ու հայոց իշխանական ժառանգությունը։',
      history:
        'Հիմնականում՝ Վայոց ձոր։ Անվանումը կապված է Սյունիքի Պռոշաբերդ ամրոցի հետ, իսկ հայտնի օրինակը գործվել է XIX դարի վերջին Վայոց ձորում՝ պահպանելով Պռոշյան իշխանական տան հիշողությունը։',
      weavingTechnique: 'Ձեռքի կրկնակի հանգույց, բնական ներկում, խավի ձեռքով խուզում',
    },
    melody: {
      youtubeId: 'z4t4MiM6bGk',
      title: 'Ազգային պարեր Վայոց ձորում (Կարին ծրագիր)',
      channelName: 'Tigran Madoyan · Կարին',
      region: 'Վայոց ձոր · Ավանդական պարեր',
    },
  },
  {
    code: 'NKH-702',
    name: 'Ժիլետ «Լոռի-Փամբակ»',
    category: 'Վերարկուներ և ժակետներ',
    price: 245000,
    image: ramHornsImg,
    material: 'Բարձրլեռնային բուրդ, գոբելենային հյուսվածք',
    colorTone: 'Սև օբսիդիան, բուրգունդի և կաթնագույն',
    sizes: ['S', 'M', 'L', 'XL'],
    tag: 'Հյուսիսային Հայաստան',
    description:
      'Կառուցվածքային ուղիղ ժիլետ՝ Լոռի-Փամբակի գորգերի խոշոր երկրաչափական պատկերներով և ոճավորված խաչաձև զարդերով։ Խիտ բրդյա հյուսվածքը պահպանում է հյուսիսային լեռնաշխարհի նախշի հստակ գրաֆիկան։',
    origin: {
      motifId: 'lori_pambak',
      motifName: 'Լոռի-Փամբակի նախշ',
      armenianName: 'Լոռի-Փամբակի նախշ',
      region: 'Լոռի և Փամբակ',
      era: 'XIX դար',
      dyeOrigin: 'Ընկույզի կեղև, տորոն և չներկված լեռնային ոչխարի բուրդ',
      symbolism:
        'Բնորոշվում է երկրաչափական պատկերներով և ոճավորված խաչաձև զարդերով, որոնք խորհրդանշում են լեռնային ամրություն, հստակ կարգ և հոգևոր լույս։',
      history:
        'Հիմնականում՝ Լոռի և Փամբակ։ Այս տարածաշրջանի գորգերում համադրվում են շեղանկյուն երկրաչափական մեդալիոնները և ոճավորված խաչաձև զարդերը՝ կարմրի, կապույտի և սպիտակի արտահայտիչ հակադրությամբ։',
      weavingTechnique: 'Խիտ գոբելենային հյուսվածք և ձեռքի եզրակար',
    },
    melody: {
      youtubeId: '_TTYuAGCxu4',
      title: 'Ազգային երգ ու պար Լոռիում (Կարին արշավ)',
      channelName: 'Tigran Madoyan · Կարին',
      region: 'Լոռի և Փամբակ · Ավանդական երգ ու պար',
    },
  },
];

export function sanitizeProductCode(rawCode: string): string {
  return rawCode
    .trim()
    .toUpperCase()
    .slice(0, 24)
    .replace(/[^A-Z0-9-]/g, '');
}

export function isValidYouTubeId(id: string): boolean {
  return /^[A-Za-z0-9_-]{11}$/.test(id.trim());
}

export function sanitizeSafeImageUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 450000) return '';

  if (
    /^\/[a-zA-Z0-9._/-]+$/.test(trimmed) &&
    !trimmed.includes('..') &&
    !trimmed.startsWith('//')
  ) {
    return trimmed;
  }

  if (
    /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed)
  ) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === 'https:' &&
      !parsed.username &&
      !parsed.password &&
      !/[\s"'<>]/.test(trimmed)
    ) {
      return trimmed;
    }
  } catch {
    return '';
  }

  return '';
}

export function findProductByCode(
  rawCode: string,
  items: CatalogItem[] = CATALOG_ITEMS
): CatalogItem | undefined {
  const normalized = sanitizeProductCode(rawCode);
  if (!normalized) return undefined;
  return items.find(
    (item) =>
      item.code.toUpperCase() === normalized ||
      item.code.replace('NKH-', '').toUpperCase() === normalized ||
      item.code.replace('NKH-', 'GRG-').toUpperCase() === normalized
  );
}

const ALLOWED_YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
  'youtu.be',
]);

export function extractYouTubeId(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (isValidYouTubeId(trimmed)) return trimmed;
  try {
    const url = new URL(trimmed);
    if (
      url.protocol !== 'https:' ||
      !ALLOWED_YOUTUBE_HOSTS.has(url.hostname.toLowerCase())
    ) {
      return '';
    }
    if (url.hostname.toLowerCase() === 'youtu.be') {
      const candidate = url.pathname.replace(/^\/+/, '').split('/')[0] ?? '';
      return isValidYouTubeId(candidate) ? candidate : '';
    }
    const vParam = url.searchParams.get('v') ?? '';
    if (isValidYouTubeId(vParam)) return vParam;
    const embedMatch = url.pathname.match(
      /\/embed\/([A-Za-z0-9_-]{11})(?:$|[/?#])/
    );
    if (embedMatch && isValidYouTubeId(embedMatch[1])) return embedMatch[1];
    const shortsMatch = url.pathname.match(
      /\/shorts\/([A-Za-z0-9_-]{11})(?:$|[/?#])/
    );
    if (shortsMatch && isValidYouTubeId(shortsMatch[1])) return shortsMatch[1];
  } catch {
    return '';
  }
  return '';
}
