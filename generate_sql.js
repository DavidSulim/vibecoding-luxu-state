const fs = require('fs');

const locations = ['San Francisco, CA', 'New York, NY', 'Miami, FL', 'Los Angeles, CA', 'Austin, TX', 'Chicago, IL', 'Seattle, WA', 'Denver, CO', 'Boston, MA', 'Las Vegas, NV'];
const titles = ['Modern Loft', 'Luxury Villa', 'Cozy Apartment', 'Spacious House', 'Beachfront Condo', 'Downtown Penthouse', 'Suburban Home', 'Historic Mansion', 'Contemporary Flat', 'Eco-friendly Studio'];
const statuses = ['FOR SALE', 'FOR RENT'];

let sql = "INSERT INTO properties (slug, title, location, price_value, price_label, price_suffix, beds, baths, area, images, status, is_featured, tag) VALUES\n";

const values = [];

for (let i = 0; i < 20; i++) {
  const loc = locations[Math.floor(Math.random() * locations.length)];
  const title = titles[Math.floor(Math.random() * titles.length)];
  const slug = `${title.toLowerCase().replace(/ /g, '-')}-${i}-${Math.floor(Math.random() * 1000)}`;
  const price = Math.floor(Math.random() * 4000000) + 500000;
  const price_label = `$${price.toLocaleString()}`;
  const beds = Math.floor(Math.random() * 5) + 1;
  const baths = Math.floor(Math.random() * 4) + 1;
  const area = `${Math.floor(Math.random() * 3000) + 500} sq ft`;
  const status = statuses[Math.floor(Math.random() * statuses.length)];
  const is_featured = Math.random() > 0.8;
  const tag = Math.random() > 0.7 ? (Math.random() > 0.5 ? "'New'" : "'Exclusive'") : "null";
  
    // 12 sets of high-quality Unsplash real estate images
  const imageSets = [
    ['https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=800&q=80', 'https://images.unsplash.com/photo-1600607687931-cebf00463290?auto=format&fit=crop&w=800&q=80', 'https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=800&q=80'],
    ['https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?auto=format&fit=crop&w=800&q=80', 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80', 'https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=800&q=80'],
    ['https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80', 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80', 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80'],
    ['https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=800&q=80', 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80', 'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?auto=format&fit=crop&w=800&q=80'],
    ['https://images.unsplash.com/photo-1513584684374-8bab748fbf90?auto=format&fit=crop&w=800&q=80', 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=80', 'https://images.unsplash.com/photo-1602941525421-8f8b81d3edbb?auto=format&fit=crop&w=800&q=80'],
    ['https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80', 'https://images.unsplash.com/photo-1600573472591-ee6b68d14c68?auto=format&fit=crop&w=800&q=80', 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=800&q=80'],
    ['https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=800&q=80', 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=800&q=80', 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80'],
    ['https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80', 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80', 'https://images.unsplash.com/photo-1502005229762-fc1b2381f0b5?auto=format&fit=crop&w=800&q=80'],
    ['https://images.unsplash.com/photo-1475855581690-80accde3ae2b?auto=format&fit=crop&w=800&q=80', 'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=800&q=80', 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80'],
    ['https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=800&q=80', 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80', 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=800&q=80'],
    ['https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80', 'https://images.unsplash.com/photo-1556912172-45b7abe8b7e1?auto=format&fit=crop&w=800&q=80', 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=800&q=80'],
    ['https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=800&q=80', 'https://images.unsplash.com/photo-1533779284113-74092437648f?auto=format&fit=crop&w=800&q=80', 'https://images.unsplash.com/photo-1439066615861-d1af74d74000?auto=format&fit=crop&w=800&q=80']
  ];

  const name = (title + ' ' + slug).toLowerCase();
  let setIdx = 4; // Default house
  if (name.includes('villa') || name.includes('pavilion') || name.includes('oasis') || name.includes('tropical')) {
    setIdx = [0, 6, 10, 11][i % 4];
  } else if (name.includes('penthouse') || name.includes('loft') || name.includes('flat') || name.includes('studio') || name.includes('apartment') || name.includes('condo')) {
    setIdx = [2, 3, 7][i % 3];
  } else if (name.includes('cabin') || name.includes('retreat') || name.includes('cottage') || name.includes('alpine')) {
    setIdx = [1, 8][i % 2];
  } else if (name.includes('mansion') || name.includes('estate')) {
    setIdx = 5;
  } else {
    setIdx = [4, 9][i % 2];
  }
  
  const selectedUrls = imageSets[setIdx];
  const images = `ARRAY[${selectedUrls.map(u => "'" + u + "'").join(', ')}]`;

  values.push(`('${slug}', '${title}', '${loc}', ${price}, '${price_label}', null, ${beds}, ${baths}, '${area}', ${images}, '${status}', ${is_featured}, ${tag})`);
}

sql += values.join(",\n") + ";\n";

fs.writeFileSync('insert.sql', sql);
