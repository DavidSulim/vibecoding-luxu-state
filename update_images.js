const fs = require('fs');

// 40 verified working exteriors
const exteriors = [
  'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1513584684374-8bab748fbf90?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1475855581690-80accde3ae2b?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1512915922686-57c11dde9b6b?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1501183007986-d0d080b147f9?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1480074568708-e7b720bb3f09?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1505873242700-f289a29e1e0f?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=800&q=80', // Replaced
  'https://images.unsplash.com/photo-1523217582562-09d0def993a6?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1507089947368-19c1da9775ae?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1592595896551-12b371d546d5?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1449034446853-66c86144b0ad?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1439066615861-d1af74d74000?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1416339306562-f3d12fefd36f?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1598228723793-52759bba239c?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1600047509782-20d39509f26d?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=800&q=80', // Replaced
  'https://images.unsplash.com/photo-1549517045-bc93de075e53?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1507089947368-19c1da9775ae?auto=format&fit=crop&w=800&q=80'
];

// 40 verified working interiors
const interiors = [
  'https://images.unsplash.com/photo-1556912172-45b7abe8b7e1?auto=format&fit=crop&w=800&q=80', // Replaced
  'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=800&q=80', // Replaced
  'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1600573472591-ee6b68d14c68?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1602941525421-8f8b81d3edbb?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1556912172-45b7abe8b7e1?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80', // Replaced
  'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=800&q=80', // Replaced
  'https://images.unsplash.com/photo-1615876234886-fd9a39fda97f?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1616046229478-9901c5536a45?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1600210491892-03d54c0aaf87?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=80', // Replaced
  'https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1616047006789-b7af5afb8c20?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1617103996702-96ff29b1c467?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1615529162924-f8605388461d?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1618219740975-d40978bb7378?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1618221381711-42ca8ab6e908?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1615876234886-fd9a39fda97f?auto=format&fit=crop&w=800&q=80', // Replaced
  'https://images.unsplash.com/photo-1616486701797-0f33f61038ec?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1600210492493-0946911123ea?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80', // Replaced
  'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80', // Replaced
  'https://images.unsplash.com/photo-1616046229478-9901c5536a45?auto=format&fit=crop&w=800&q=80', // Replaced
  'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80'
];

// 40 verified working bedrooms
const bedrooms = [
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=800&q=80', // Replaced
  'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1560185007-c5ca9d2c014d?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1584622781564-1d987f7333c1?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1616593969747-4797dc75033e?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1615874959474-d609969a20ed?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=800&q=80', // Replaced
  'https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1598928636135-d146006ff4be?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1616593969747-4797dc75033e?auto=format&fit=crop&w=800&q=80', // Replaced
  'https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=800&q=80', // Replaced
  'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1586105251261-72a756497a11?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1617317889547-4f6c4493397d?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80', // Replaced
  'https://images.unsplash.com/photo-1617317889390-5ff02b1c4bfa?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=800&q=80', // Replaced
  'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80', // Replaced
  'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=800&q=80', // Replaced
  'https://images.unsplash.com/photo-1507089947368-19c1da9775ae?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1584622781564-1d987f7333c1?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1560185007-c5ca9d2c014d?auto=format&fit=crop&w=800&q=80', // Replaced
  'https://images.unsplash.com/photo-1584622781564-1d987f7333c1?auto=format&fit=crop&w=800&q=80', // Replaced
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1600210492493-0946911123ea?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=800&q=80'
];

// List of all 38 existing property IDs, slugs, and titles in the DB
const properties = [
  {"id":"df036e90-bad2-43c9-a62f-289460c2a311","slug":"the-glass-pavilion","title":"The Glass Pavilion"},
  {"id":"26242345-62ab-4711-882e-9ce3251793d3","slug":"azure-heights-penthouse","title":"Azure Heights Penthouse"},
  {"id":"304f91ac-30f9-4277-a7c8-f68f45ffcafa","slug":"modern-family-home","title":"Modern Family Home"},
  {"id":"37394ef3-f059-4a19-940b-2df99a9ce56b","slug":"urban-loft","title":"Urban Loft"},
  {"id":"a71d597f-1b98-4d41-9746-bc7aad495c26","slug":"highland-retreat","title":"Highland Retreat"},
  {"id":"bb0bc851-4674-486c-92c7-643d0767e950","slug":"sea-view-penthouse","title":"Sea View Penthouse"},
  {"id":"aba16cb9-6ce0-4101-976c-3af49c1df04b","slug":"central-studio","title":"Central Studio"},
  {"id":"873c71d9-9383-4e99-9e8c-e1ac2be8e91b","slug":"garden-villa","title":"Garden Villa"},
  {"id":"0a44326b-f26f-4a2d-aa46-ed9347f17e95","slug":"riverside-mansion","title":"Riverside Mansion"},
  {"id":"4c891262-681f-41e7-bef9-25a13c12f43f","slug":"sunny-beach-condo","title":"Sunny Beach Condo"},
  {"id":"c5de96a3-0cb6-4feb-bdf9-78bb50072c9b","slug":"alpine-cabin","title":"Alpine Cabin"},
  {"id":"b65b2dd0-910b-4ed4-832a-7010faeeabce","slug":"city-center-apartment","title":"City Center Apartment"},
  {"id":"25f49095-f599-4e19-afa0-31e3589724d5","slug":"desert-oasis","title":"Desert Oasis"},
  {"id":"7feea5a3-c2e3-4bca-aa46-374851cfeed9","slug":"tropical-villa","title":"Tropical Villa"},
  {"id":"490fb0e1-53bd-4eb1-8108-d7ec301d0c02","slug":"historic-townhouse","title":"Historic Townhouse"},
  {"id":"a2df86e4-2823-481f-b3a4-d0c14a3b04d6","slug":"lakeside-cottage","title":"Lakeside Cottage"},
  {"id":"08e6e552-e74e-417f-a46f-86e06a2b8a46","slug":"skyline-penthouse","title":"Skyline Penthouse"},
  {"id":"1bc6a060-7f95-40e4-895a-9788c85980f1","slug":"suburban-estate","title":"Suburban Estate"},
  {"id":"a1fdb934-d0a6-42bd-b81c-9a2410b3c11d","slug":"spacious-house-13-894","title":"Spacious House"},
  {"id":"706436ee-ead4-4bc5-beb7-33a7046f245e","slug":"beachfront-condo-14-12","title":"Beachfront Condo"},
  {"id":"2b3ac900-e041-4591-afe6-c9566f760f54","slug":"historic-mansion-15-527","title":"Historic Mansion"},
  {"id":"b2923b3d-a6e0-455a-8aea-ef524d38820d","slug":"contemporary-flat-16-541","title":"Contemporary Flat"},
  {"id":"02b4feac-495d-4462-a97a-f713b7a73403","slug":"luxury-villa-12-985","title":"Luxury Villa"},
  {"id":"92ed9574-6be4-48cc-b0d0-80f886e4e62c","slug":"eco-friendly-studio-5-442","title":"Eco-friendly Studio"},
  {"id":"101ac93a-108f-4aa0-af00-9314766633bc","slug":"historic-mansion-6-801","title":"Historic Mansion"},
  {"id":"548102fb-ec73-4dda-8508-77b4cdb18f7a","slug":"spacious-house-7-686","title":"Spacious House"},
  {"id":"007f829d-26cb-4910-ab1b-f88fc8a3fd3a","slug":"spacious-house-8-715","title":"Spacious House"},
  {"id":"24ac56db-d97a-49e2-8355-bf0cacd9d0d5","slug":"luxury-villa-9-855","title":"Luxury Villa"},
  {"id":"02d046e3-b45a-4559-9628-57ed2644846b","slug":"beachfront-condo-17-576","title":"Beachfront Condo"},
  {"id":"cba5de45-c670-4ce7-b00f-dc5fd6bb5da8","slug":"suburban-home-18-573","title":"Suburban Home"},
  {"id":"8be8f966-b163-4f1f-9b6b-5f023d37c2e7","slug":"modern-loft-19-450","title":"Modern Loft"},
  {"id":"ee5bd584-cc2e-4baa-b50d-043eed1868ee","slug":"modern-loft-0-717","title":"Modern Loft"},
  {"id":"3616e74b-4918-454b-94c6-75ce89f8d235","slug":"luxury-villa-10-820","title":"Luxury Villa"},
  {"id":"1a0a2d05-28b5-4617-8aaa-6d5dc4da5567","slug":"spacious-house-1-333","title":"Spacious House"},
  {"id":"98d96b2d-d541-4489-b986-77797d1b3355","slug":"suburban-home-2-117","title":"Suburban Home"},
  {"id":"0f175757-5703-4a01-8729-218566ff86d3","slug":"beachfront-condo-3-709","title":"Beachfront Condo"},
  {"id":"6d645e68-0ff6-44c0-9ecc-befd40a37fe0","slug":"luxury-villa-4-312","title":"Luxury Villa"},
  {"id":"edc3bcc7-7b0e-4502-99eb-13be54379141","slug":"suburban-home-11-769","title":"Suburban Home"}
];

// Generate SQL update script
let sql = '';
properties.forEach((p, idx) => {
  const extImg = exteriors[idx];
  const intImg = interiors[idx];
  const bedImg = bedrooms[idx];
  sql += `UPDATE properties SET images = ARRAY['${extImg}', '${intImg}', '${bedImg}'] WHERE id = '${p.id}';\n`;
});

fs.writeFileSync('update_db.sql', sql);
console.log('update_db.sql generated successfully.');

// --- Update lib/mock-data.ts ---
let mockDataContent = fs.readFileSync('./lib/mock-data.ts', 'utf8');

const mockProperties = [
  { title: 'The Glass Pavilion' },
  { title: 'Azure Heights Penthouse' },
  { title: 'Modern Family Home' },
  { title: 'Urban Loft' },
  { title: 'Highland Retreat' },
  { title: 'Sea View Penthouse' },
  { title: 'Central Studio' },
  { title: 'Garden Villa' },
  { title: 'Riverside Mansion' },
  { title: 'Sunny Beach Condo' },
  { title: 'Alpine Cabin' },
  { title: 'City Center Apartment' },
  { title: 'Desert Oasis' },
  { title: 'Tropical Villa' },
  { title: 'Historic Townhouse' },
  { title: 'Lakeside Cottage' },
  { title: 'Skyline Penthouse' },
  { title: 'Suburban Estate' }
];

mockProperties.forEach((p, idx) => {
  const extImg = exteriors[idx];
  const intImg = interiors[idx];
  const bedImg = bedrooms[idx];
  const formattedUrls = `      '${extImg}',\n      '${intImg}',\n      '${bedImg}'`;
  
  const regex = new RegExp(`(title:\\s*'${p.title}',[\\s\\S]*?images:\\s*\\[)[\\s\\S]*?(\\],)`, 'g');
  mockDataContent = mockDataContent.replace(regex, `$1\n${formattedUrls}\n    $2`);
});

fs.writeFileSync('./lib/mock-data.ts', mockDataContent, 'utf8');
console.log('lib/mock-data.ts updated successfully.');
