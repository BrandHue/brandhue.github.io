import type { ImageMetadata } from 'astro';

/**
 * Photos used in blog posts: <Photo id="..." />. Files live in src/images/blog/<id>.jpg.
 * Only free licenses (CC0, public domain, CC BY, CC BY-SA). The credit under each photo is built from these fields.
 */
export type Photo = { alt: string; caption: string; author: string; license: keyof typeof LICENSES; source: string };

export const LICENSES = {
  'CC0': 'https://creativecommons.org/publicdomain/zero/1.0/',
  'Public domain': null,
  'CC BY 2.0': 'https://creativecommons.org/licenses/by/2.0/',
  'CC BY-SA 2.0': 'https://creativecommons.org/licenses/by-sa/2.0/',
  'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/',
  'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
} as const;

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(' ', '_'))}`;

export const photos: Record<string, Photo> = {
  'ups-1921': {
    alt: 'Black-and-white photo of a dark Ford Model T delivery van lettered United Parcel Service',
    caption: 'A UPS delivery van in 1921: a Ford Model T, five years after the company chose brown.',
    author: 'UPS Archives',
    license: 'Public domain',
    source: commons('UPSModelT1921.jpg'),
  },
  'ups': {
    alt: 'Dark brown UPS delivery truck with yellow lettering parked in front of a brick building',
    caption: 'A UPS truck in Montreal in 2017, in the same brown.',
    author: 'JasonVogel',
    license: 'CC BY-SA 4.0',
    source: commons('UPS_package_car.jpg'),
  },
  'caterpillar': {
    alt: 'A worker in a red vest stands under the raised body of a giant yellow Caterpillar 797 mining truck',
    caption: 'A Caterpillar 797 mining truck at the Escondida mine in Chile. The person gives the scale.',
    author: 'Duratray',
    license: 'CC BY-SA 4.0',
    source: commons('CAT_797_SDB_BHPBilliton_Escondida_Chile_2_HR.jpg'),
  },
  'visa': {
    alt: 'Worn sign with a blue band on top and a gold band below, reading Your BankAmericard welcome here',
    caption: 'An old BankAmericard sign with the blue of the sky on top and the gold of the hills below.',
    author: 'Infrogmation of New Orleans',
    license: 'CC BY-SA 4.0',
    source: commons('Old_Bankamericard_sign.jpg'),
  },
  'facebook': {
    alt: 'Facebook sign with a large blue and white thumbs-up at 1 Hacker Way',
    caption: 'The sign at Facebook headquarters in Menlo Park, California, in 2017.',
    author: 'Minette Lontsie',
    license: 'CC BY-SA 4.0',
    source: commons('Facebook_Headquarters.jpg'),
  },
  'starbucks': {
    alt: 'A barista in an apron behind a wooden counter with a brass scale and sacks of coffee in an early Starbucks store',
    caption: 'Inside a Starbucks at Pike Place Market in Seattle around 1977, when the logo was still brown.',
    author: 'Seattle Municipal Archives',
    license: 'CC BY 2.0',
    source: commons('Pike_Place_Market_-_Starbucks_circa_1977.jpg'),
  },
  'snapchat': {
    alt: 'Snapbot, a yellow vending machine with one large eye and a smile, on a wooden pier',
    caption: 'Snapbot, the vending machine that sold Snapchat Spectacles, at Universal Studios Florida in 2017.',
    author: 'elisfkc',
    license: 'CC BY-SA 2.0',
    source: commons('Snapbot_(37966292821).jpg'),
  },
  'airbnb': {
    alt: 'Open atrium several floors high with a green wall and orange sofas at the Airbnb headquarters',
    caption: 'Airbnb headquarters in San Francisco in 2018.',
    author: 'Steve Jurvetson',
    license: 'CC BY 2.0',
    source: commons('Airbnb_HQ_(39902444911).jpg'),
  },
  'duolingo': {
    alt: 'Purple brick building with the Duolingo name and the green owl on its corner',
    caption: 'Duolingo headquarters in Pittsburgh in 2026.',
    author: 'Ghost893019',
    license: 'CC0',
    source: commons('Duolingo_HQ.jpg'),
  },
  'xbox': {
    alt: 'The original black Xbox console with a round green badge on top',
    caption: 'The original Xbox from 2001, with the green badge on its lid.',
    author: 'Evan-Amos',
    license: 'Public domain',
    source: commons('Xbox-Console-FL.jpg'),
  },
  'css': {
    alt: 'The CSS logo: white letters on a square of rebeccapurple',
    caption: 'The official CSS logo, designed by Javi Aguilar and the CSS-Next community. Background pattern by BrandHue.',
    author: 'CSS-Next',
    license: 'CC0',
    source: commons('Official_CSS_Logo.svg'),
  },
  'times-square': {
    alt: 'Bright brand billboards in Times Square at night',
    caption: 'Times Square in New York in 2012.',
    author: 'Stuart Sevastos',
    license: 'CC BY 2.0',
    source: commons('Times_Square_at_Night_(7823232896).jpg'),
  },
  'cmyk-dots': {
    alt: 'Magnified print showing separate cyan, magenta, yellow and black dots',
    caption: 'A printed photo under strong magnification: the picture is only cyan, magenta, yellow and black dots.',
    author: 'Psiĥedelisto',
    license: 'CC0',
    source: commons('CMYK_closeup.jpg'),
  },
  'pantone-guide': {
    alt: 'Pantone Formula Guide, a fan of printed color swatches',
    caption: 'A Pantone Formula Guide, the swatch book used to pick and check spot colors.',
    author: 'Parhamr',
    license: 'CC BY-SA 3.0',
    source: commons('PantoneFormulaGuide-solidMatte-2005edition.jpg'),
  },
};

const files = import.meta.glob<{ default: ImageMetadata }>('../images/blog/*.jpg', { eager: true });
export function getPhoto(id: string) {
  const photo = photos[id];
  const src = files[`../images/blog/${id}.jpg`]?.default;
  if (!photo || !src) throw new Error(`Blog photo "${id}" needs an entry in src/lib/photos.ts and a file src/images/blog/${id}.jpg`);
  return { ...photo, src };
}
