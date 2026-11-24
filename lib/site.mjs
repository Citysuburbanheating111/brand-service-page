// City & Suburban business facts used across every page, as shown on citysuburbanheating.com (header and footer,
// read 2026-11-24). Page copy comes from Sanity; these are only the site-wide facts the chrome and fallbacks need.
export const SITE = {
  live: 'https://citysuburbanheating.com',
  name: 'City & Suburban Heating & Cooling',
  shortName: 'City & Suburban',
  phone: '(773) 238-3838',
  phoneShort: '773-238-3838',
  tel: '+17732383838',
  email: 'service@citysuburbanheating.com',
  street: '1225 N Cleaver St',
  address: '1225 N Cleaver St, Chicago, IL 60642',
  hoursShort: 'Open 24 hours, 7 days',
  contact: 'https://citysuburbanheating.com/contact-us/',
  finance: 'https://retailservices.wellsfargo.com/pl/0024376626',
  mapsPlace: 'https://www.google.com/maps/place/City+%26+Suburban+Heating+%26+Cooling/@41.90408,-87.6634153,17z/data=!4m8!3m7!1s0x880fd302d5248501:0xb1c6abfab8cf849b!8m2!3d41.9042251!4d-87.6635221!9m1!1b1',
  mapsDirections: 'https://www.google.com/maps/dir/?api=1&destination=City+%26+Suburban+Heating+%26+Cooling%2C+1225+N+Cleaver+St%2C+Chicago%2C+IL+60642',
  google: { rating: '4.98', count: '204' },
  yelp: { rating: '4.9' },
};

// The header's SERVICES dropdown lists these four main service areas (the same as every other City & Suburban
// app). Their live addresses, read from citysuburbanheating.com/service-area/sitemap.xml on 2026-11-24.
export const MAIN_AREAS = [
  ['West Loop', 'https://citysuburbanheating.com/service-area/near-west-loop-60607/'],
  ['Lincoln Park', 'https://citysuburbanheating.com/service-area/near-lincoln-park-60614/'],
  ['Wicker Park', 'https://citysuburbanheating.com/service-area/near-wicker-park-60622/'],
  ['Lakeview', 'https://citysuburbanheating.com/service-area/near-lakeview-60657/'],
];
