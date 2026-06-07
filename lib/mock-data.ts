export interface Property {
  id: string;
  title: string;
  location: string;
  price: string;
  priceSuffix?: string;
  beds: number;
  baths: number;
  area: string;
  images: string[];
  status: 'FOR SALE' | 'FOR RENT';
  tag?: string;
}

export const featuredProperties: Property[] = [
  {
    id: 'f1',
    title: 'The Glass Pavilion',
    location: 'Beverly Hills, California',
    price: '$5,250,000',
    beds: 5,
    baths: 4.5,
    area: '4,200 m²',
    images: [
      'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1556912172-45b7abe8b7e1?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80'
    ],
    status: 'FOR SALE',
    tag: 'Exclusive'
  },
  {
    id: 'f2',
    title: 'Azure Heights Penthouse',
    location: 'Downtown, Vancouver',
    price: '$3,800,000',
    beds: 3,
    baths: 3,
    area: '2,100 m²',
    images: [
      'https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80'
    ],
    status: 'FOR SALE',
    tag: 'New Arrival'
  }
];

export const newProperties: Property[] = [
  {
    id: 'p1',
    title: 'Modern Family Home',
    location: '123 Pine St, Seattle',
    price: '$850,000',
    beds: 3,
    baths: 2,
    area: '120m²',
    images: [
      'https://images.unsplash.com/photo-1513584684374-8bab748fbf90?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=800&q=80'
    ],
    status: 'FOR SALE'
  },
  {
    id: 'p2',
    title: 'Urban Loft',
    location: '456 Elm Ave, Portland',
    price: '$3,200',
    priceSuffix: '/mo',
    beds: 1,
    baths: 1,
    area: '85m²',
    images: [
      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=800&q=80'
    ],
    status: 'FOR RENT'
  },
  {
    id: 'p3',
    title: 'Highland Retreat',
    location: '789 Mountain Rd, Bend',
    price: '$620,000',
    beds: 2,
    baths: 2,
    area: '98m²',
    images: [
      'https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80'
    ],
    status: 'FOR SALE'
  },
  {
    id: 'p4',
    title: 'Sea View Penthouse',
    location: '321 Ocean Dr, Miami',
    price: '$4,500',
    priceSuffix: '/mo',
    beds: 3,
    baths: 3,
    area: '180m²',
    images: [
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1600573472591-ee6b68d14c68?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=800&q=80'
    ],
    status: 'FOR RENT'
  },
  {
    id: 'p5',
    title: 'Central Studio',
    location: '555 Main St, Chicago',
    price: '$550,000',
    beds: 1,
    baths: 1,
    area: '50m²',
    images: [
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80'
    ],
    status: 'FOR SALE'
  },
  {
    id: 'p6',
    title: 'Garden Villa',
    location: '999 Oak Ln, Austin',
    price: '$2,800',
    priceSuffix: '/mo',
    beds: 2,
    baths: 2,
    area: '110m²',
    images: [
      'https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1602941525421-8f8b81d3edbb?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=800&q=80'
    ],
    status: 'FOR RENT'
  },
  {
    id: 'p7',
    title: 'Riverside Mansion',
    location: 'London, UK',
    price: '$4,200,000',
    beds: 6,
    baths: 5,
    area: '600m²',
    images: [
      'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1556912172-45b7abe8b7e1?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1560185007-c5ca9d2c014d?auto=format&fit=crop&w=800&q=80'
    ],
    status: 'FOR SALE'
  },
  {
    id: 'p8',
    title: 'Sunny Beach Condo',
    location: 'Malibu, CA',
    price: '$8,500',
    priceSuffix: '/mo',
    beds: 2,
    baths: 2,
    area: '150m²',
    images: [
      'https://images.unsplash.com/photo-1475855581690-80accde3ae2b?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1584622781564-1d987f7333c1?auto=format&fit=crop&w=800&q=80'
    ],
    status: 'FOR RENT'
  },
  {
    id: 'p9',
    title: 'Alpine Cabin',
    location: 'Aspen, CO',
    price: '$1,200,000',
    beds: 4,
    baths: 3,
    area: '200m²',
    images: [
      'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&w=800&q=80'
    ],
    status: 'FOR SALE'
  },
  {
    id: 'p10',
    title: 'City Center Apartment',
    location: 'New York, NY',
    price: '$6,000',
    priceSuffix: '/mo',
    beds: 2,
    baths: 1,
    area: '100m²',
    images: [
      'https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1616593969747-4797dc75033e?auto=format&fit=crop&w=800&q=80'
    ],
    status: 'FOR RENT'
  },
  {
    id: 'p11',
    title: 'Desert Oasis',
    location: 'Scottsdale, AZ',
    price: '$2,100,000',
    beds: 5,
    baths: 4,
    area: '450m²',
    images: [
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1615874959474-d609969a20ed?auto=format&fit=crop&w=800&q=80'
    ],
    status: 'FOR SALE'
  },
  {
    id: 'p12',
    title: 'Tropical Villa',
    location: 'Bali, Indonesia',
    price: '$1,800,000',
    beds: 4,
    baths: 4,
    area: '350m²',
    images: [
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=800&q=80'
    ],
    status: 'FOR SALE'
  },
  {
    id: 'p13',
    title: 'Historic Townhouse',
    location: 'Boston, MA',
    price: '$2,900,000',
    beds: 3,
    baths: 2.5,
    area: '250m²',
    images: [
      'https://images.unsplash.com/photo-1512915922686-57c11dde9b6b?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=800&q=80'
    ],
    status: 'FOR SALE'
  },
  {
    id: 'p14',
    title: 'Lakeside Cottage',
    location: 'Lake Tahoe, NV',
    price: '$950,000',
    beds: 3,
    baths: 2,
    area: '180m²',
    images: [
      'https://images.unsplash.com/photo-1501183007986-d0d080b147f9?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=800&q=80'
    ],
    status: 'FOR SALE'
  },
  {
    id: 'p15',
    title: 'Skyline Penthouse',
    location: 'Toronto, ON',
    price: '$3,100,000',
    beds: 3,
    baths: 3,
    area: '220m²',
    images: [
      'https://images.unsplash.com/photo-1480074568708-e7b720bb3f09?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1615876234886-fd9a39fda97f?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1598928636135-d146006ff4be?auto=format&fit=crop&w=800&q=80'
    ],
    status: 'FOR SALE'
  },
  {
    id: 'p16',
    title: 'Suburban Estate',
    location: 'Dallas, TX',
    price: '$1,500,000',
    beds: 5,
    baths: 4,
    area: '500m²',
    images: [
      'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1616593969747-4797dc75033e?auto=format&fit=crop&w=800&q=80'
    ],
    status: 'FOR SALE'
  }
];
