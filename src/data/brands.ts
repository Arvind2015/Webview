export interface Brand {
  id: string;
  name: string;
  url: string;
  color: string;
  floor: string;
  category: string;
  images: string[];
}

export const brands: Brand[] = [
  {
    id: '1',
    name: 'Zara',
    url: 'https://www.zara.com',
    color: '#000000',
    floor: 'G',
    category: 'Fashion & Apparel',
    images: [
      'https://picsum.photos/seed/zara1/800/600',
      'https://picsum.photos/seed/zara2/800/600',
      'https://picsum.photos/seed/zara3/800/600',
      'https://picsum.photos/seed/zara4/800/600',
    ],
  },
  {
    id: '2',
    name: 'ASOS',
    url: 'https://www.asos.com',
    color: '#2D2D2D',
    floor: '1',
    category: 'Online Fashion',
    images: [
      'https://picsum.photos/seed/asos1/800/600',
      'https://picsum.photos/seed/asos2/800/600',
      'https://picsum.photos/seed/asos3/800/600',
      'https://picsum.photos/seed/asos4/800/600',
    ],
  },
  {
    id: '3',
    name: 'M&S',
    url: 'https://www.marksandspencer.com',
    color: '#00493D',
    floor: '2',
    category: 'Department Store',
    images: [
      'https://picsum.photos/seed/ms1/800/600',
      'https://picsum.photos/seed/ms2/800/600',
      'https://picsum.photos/seed/ms3/800/600',
      'https://picsum.photos/seed/ms4/800/600',
    ],
  },
];
