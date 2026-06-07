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
  
  const images = "ARRAY['https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80', 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80', 'https://images.unsplash.com/photo-1600607687931-cebf00463290?auto=format&fit=crop&w=800&q=80']";

  values.push(`('${slug}', '${title}', '${loc}', ${price}, '${price_label}', null, ${beds}, ${baths}, '${area}', ${images}, '${status}', ${is_featured}, ${tag})`);
}

sql += values.join(",\n") + ";\n";

fs.writeFileSync('insert.sql', sql);
