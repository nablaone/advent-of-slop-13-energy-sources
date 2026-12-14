// Energy behind the things in a Polish flat. All numbers are rough estimates in kWh,
// rounded on purpose: production is a one-time cost (or a year's worth for food and clothes),
// usage is per year.

import type { Carrier } from './cost';

export const WARSAW = { lat: 52.23, lon: 21.01 };

export type Source = 'sun' | 'wind' | 'hydro' | 'biomass' | 'coal' | 'gas' | 'oil' | 'uranium';

export const SOURCES: Record<Source, { label: string; icon: string; color: string }> = {
  sun: { label: 'Sun', icon: '☀️', color: '#ffd23f' },
  wind: { label: 'Wind', icon: '💨', color: '#8fe3ff' },
  hydro: { label: 'Water', icon: '💧', color: '#3d8bff' },
  biomass: { label: 'Wood', icon: '🌲', color: '#5cc96b' },
  coal: { label: 'Coal', icon: '⛏️', color: '#a7a3a0' },
  gas: { label: 'Gas', icon: '🔥', color: '#ff8a3d' },
  oil: { label: 'Oil', icon: '🛢️', color: '#c77dff' },
  uranium: { label: 'Uranium', icon: '☢️', color: '#b6ff3d' },
};

export interface Place {
  source: Source;
  name: string;
  lat: number;
  lon: number;
}

export const PLACES = {
  belchatow: { source: 'coal', name: 'Lignite mine, Bełchatów, Poland', lat: 51.23, lon: 19.32 },
  silesia: { source: 'coal', name: 'Coal mines, Upper Silesia, Poland', lat: 50.26, lon: 19.02 },
  bogdanka: { source: 'coal', name: 'Bogdanka coal mine, for Kozienice and Siekierki plants', lat: 51.38, lon: 23.0 },
  zusok: { source: 'biomass', name: 'Waste-to-energy plant ZUSOK, Warsaw', lat: 52.29, lon: 21.03 },
  plWind: { source: 'wind', name: 'Wind farms, Pomerania, Poland', lat: 54.4, lon: 16.6 },
  plSolar: { source: 'sun', name: 'Solar farms, western Poland', lat: 52.6, lon: 15.0 },
  plFields: { source: 'sun', name: 'Sunlight on fields, Wielkopolska, Poland', lat: 52.4, lon: 17.2 },
  plForest: { source: 'biomass', name: 'Forests, Bory Tucholskie, Poland', lat: 53.7, lon: 17.9 },
  plGas: { source: 'gas', name: 'Gas fields, Podkarpacie, Poland', lat: 50.0, lon: 22.2 },
  noGas: { source: 'gas', name: 'North Sea gas via Baltic Pipe, Norway', lat: 60.6, lon: 3.7 },
  usLng: { source: 'gas', name: 'LNG from Louisiana, USA', lat: 29.8, lon: -93.3 },
  qaLng: { source: 'gas', name: 'LNG from Ras Laffan, Qatar', lat: 25.9, lon: 51.5 },
  bdGas: { source: 'gas', name: 'Gas field, Bibiyana, Bangladesh', lat: 24.4, lon: 91.6 },
  saOil: { source: 'oil', name: 'Oil, Ras Tanura, Saudi Arabia', lat: 26.6, lon: 50.1 },
  noOil: { source: 'oil', name: 'Oil, Johan Sverdrup field, Norway', lat: 58.8, lon: 2.6 },
  usOil: { source: 'oil', name: 'Oil, Permian Basin, USA', lat: 31.9, lon: -102.1 },
  kzU: { source: 'uranium', name: 'Uranium, Inkai mine, Kazakhstan', lat: 45.3, lon: 67.5 },
  caU: { source: 'uranium', name: 'Uranium, Cigar Lake, Canada', lat: 58.1, lon: -104.5 },
  cnCoal: { source: 'coal', name: 'Coal, Shanxi and Inner Mongolia, China', lat: 39.0, lon: 111.5 },
  cnHydro: { source: 'hydro', name: 'Three Gorges Dam, China', lat: 30.8, lon: 111.0 },
  cnSolar: { source: 'sun', name: 'Solar farms, Qinghai, China', lat: 36.5, lon: 95.0 },
  cnWind: { source: 'wind', name: 'Wind farms, Gansu, China', lat: 40.3, lon: 97.0 },
  auCoal: { source: 'coal', name: 'Coal, Queensland, Australia', lat: -22.5, lon: 148.5 },
  czCoal: { source: 'coal', name: 'Lignite, North Bohemia, Czechia', lat: 50.5, lon: 13.6 },
} satisfies Record<string, Place>;

export type PlaceId = keyof typeof PLACES;

export interface Flow {
  place: PlaceId;
  kwh: number;
}

export interface Item {
  id: string;
  bill?: { carrier: Carrier; kwh: number };
  name: string;
  polish: string;
  made: string;
  productionNote: string;
  usageNote: string;
  fact: string;
  production: Flow[];
  usage: Flow[];
}

type Mix = [PlaceId, number][];

// Electricity in Warsaw, roughly 2026: still mostly coal (Bełchatów, Kozienice, Siekierki),
// with wind and sun growing fast, and gas from the Żerań plant.
const PL_GRID: Mix = [
  ['belchatow', 0.25],
  ['bogdanka', 0.25],
  ['silesia', 0.06],
  ['plWind', 0.15],
  ['plSolar', 0.12],
  ['plForest', 0.06],
  ['noGas', 0.05],
  ['usLng', 0.03],
  ['plGas', 0.03],
];

// Chinese electricity, where most electronics are made.
const CN_GRID: Mix = [
  ['cnCoal', 0.6],
  ['cnHydro', 0.13],
  ['cnWind', 0.1],
  ['cnSolar', 0.08],
  ['kzU', 0.05],
  ['qaLng', 0.04],
];

function mix(kwh: number, m: Mix): Flow[] {
  return m.map(([place, share]) => ({ place, kwh: Math.round(kwh * share) }));
}

function flows(list: [PlaceId, number][]): Flow[] {
  return list.map(([place, kwh]) => ({ place, kwh }));
}

export const ITEMS: Item[] = [
  {
    id: 'fridge',
    bill: { carrier: 'electricity', kwh: 250 },
    name: 'Fridge',
    polish: 'Lodówka',
    made: 'Wronki, Poland',
    productionNote: 'Steel, plastic and insulating foam, made once',
    usageNote: 'Electricity from the Polish grid, per year',
    fact: 'Wronki in Wielkopolska is one of the biggest fridge and washing machine factories in Europe.',
    production: flows([
      ['silesia', 450],
      ['belchatow', 250],
      ['noOil', 200],
      ['noGas', 100],
      ['plWind', 60],
      ['plSolar', 40],
    ]),
    usage: mix(250, PL_GRID),
  },
  {
    id: 'stove',
    bill: { carrier: 'gas', kwh: 1000 },
    name: 'Gas cooker',
    polish: 'Kuchenka gazowa',
    made: 'Wronki, Poland',
    productionNote: 'Enamelled steel and cast iron burners, made once',
    usageNote: 'Gas burned for cooking, per year',
    fact: 'Since 2022 Poland buys no Russian gas: it comes through the Baltic Pipe from Norway and as LNG by ship to Świnoujście.',
    production: flows([
      ['silesia', 200],
      ['belchatow', 120],
      ['noGas', 50],
      ['plWind', 30],
    ]),
    usage: flows([
      ['noGas', 500],
      ['plGas', 200],
      ['usLng', 200],
      ['qaLng', 100],
    ]),
  },
  {
    id: 'kettle',
    bill: { carrier: 'electricity', kwh: 150 },
    name: 'Electric kettle',
    polish: 'Czajnik',
    made: 'China',
    productionNote: 'Plastic, steel and a heating element, made once',
    usageNote: 'Tea, coffee and more tea, per year',
    fact: 'Boiling one litre of water takes about 0.1 kWh. A Polish family boils a lot of tea.',
    production: mix(60, CN_GRID),
    usage: mix(150, PL_GRID),
  },
  {
    id: 'radiator',
    bill: { carrier: 'heat', kwh: 6500 },
    name: 'Radiator',
    polish: 'Kaloryfer',
    made: 'Poland',
    productionNote: 'Steel, made once',
    usageNote: 'District heating for a 50 m² flat in Warsaw, per year',
    fact: 'Warsaw heats about 19,000 buildings from one network of pipes, fed mostly by the coal plant Siekierki and the gas plant Żerań.',
    production: flows([
      ['silesia', 180],
      ['belchatow', 70],
    ]),
    usage: flows([
      ['bogdanka', 2000],
      ['silesia', 1600],
      ['noGas', 1300],
      ['usLng', 600],
      ['plGas', 375],
      ['plForest', 325],
      ['zusok', 300],
    ]),
  },
  {
    id: 'tv',
    bill: { carrier: 'electricity', kwh: 150 },
    name: 'TV',
    polish: 'Telewizor',
    made: 'Mława, Poland, with a screen from Korea',
    productionNote: 'Screen panel, chips and assembly, made once',
    usageNote: 'Evening news and Sunday films, per year',
    fact: 'Poland assembles more TVs than any other country in Europe.',
    production: flows([
      ['auCoal', 250],
      ['cnCoal', 150],
      ['qaLng', 120],
      ['belchatow', 120],
      ['kzU', 100],
      ['plWind', 60],
    ]),
    usage: mix(150, PL_GRID),
  },
  {
    id: 'laptop',
    bill: { carrier: 'electricity', kwh: 60 },
    name: 'Laptop',
    polish: 'Laptop',
    made: 'Chongqing, China',
    productionNote: 'Chips, screen, battery and aluminium, made once',
    usageNote: 'School, work and cartoons, per year',
    fact: 'Making a laptop takes about 20 times more energy than it uses in a year.',
    production: mix(1100, CN_GRID),
    usage: mix(60, PL_GRID),
  },
  {
    id: 'food',
    name: 'Food on the table',
    polish: 'Obiad: schabowy, ziemniaki, ogórki',
    made: 'Poland, mostly',
    productionNote: 'Farming, fertiliser, processing, cold chain and shops, for a family of four, per year',
    usageNote: 'Calories the family eats, per year: sunlight caught by plants',
    fact: 'It takes about two and a half units of fuel to put one unit of food energy on a Polish table.',
    production: flows([
      ['saOil', 2500],
      ['belchatow', 2500],
      ['noGas', 2000],
      ['plWind', 700],
      ['silesia', 500],
      ['plSolar', 500],
      ['usLng', 300],
    ]),
    usage: flows([['plFields', 3700]]),
  },
  {
    id: 'table',
    name: 'Table and chairs',
    polish: 'Stół i krzesła',
    made: 'Wielkopolska, Poland',
    productionNote: 'Sawing, drying and varnishing, made once',
    usageNote: 'Furniture uses nothing. The wood stores about 200 kWh of sunlight.',
    fact: 'Poland is one of the largest furniture exporters in the world.',
    production: flows([
      ['plForest', 200],
      ['belchatow', 100],
      ['saOil', 50],
    ]),
    usage: [],
  },
  {
    id: 'wallunit',
    name: 'Wall unit',
    polish: 'Meblościanka',
    made: 'Poland',
    productionNote: 'Particle board, glue, veneer and glass, made once',
    usageNote: 'Holds the crystal glasses. Uses nothing.',
    fact: 'Every Polish grandmother had one, with crystal glasses nobody is allowed to use.',
    production: flows([
      ['plForest', 250],
      ['belchatow', 200],
      ['noGas', 100],
      ['silesia', 50],
    ]),
    usage: [],
  },
  {
    id: 'toys',
    bill: { carrier: 'electricity', kwh: 5 },
    name: 'Toys',
    polish: 'Zabawki',
    made: 'Hungary and China',
    productionNote: 'Plastic bricks from oil, a plush bear, made once',
    usageNote: 'Batteries for the toy car, per year',
    fact: 'Plastic bricks are made from oil: about 2 litres of crude for 1 kg of bricks, with the energy to mould them.',
    production: flows([
      ['saOil', 80],
      ['kzU', 40],
      ['noGas', 30],
      ['cnCoal', 30],
    ]),
    usage: mix(5, PL_GRID),
  },
  {
    id: 'clothes',
    bill: { carrier: 'electricity', kwh: 200 },
    name: 'Clothes',
    polish: 'Ubrania na suszarce',
    made: 'Bangladesh and China',
    productionNote: 'About 40 kg of new clothes for the family, per year',
    usageNote: 'Washing at 40 °C, per year. Drying on the rack is free: heat from the radiator.',
    fact: 'Bangladesh sews a large part of Europe’s clothes, mostly with electricity from its own gas.',
    production: flows([
      ['bdGas', 700],
      ['cnCoal', 500],
      ['saOil', 250],
      ['cnHydro', 150],
    ]),
    usage: mix(200, PL_GRID),
  },
  {
    id: 'keys',
    bill: { carrier: 'petrol', kwh: 7400 },
    name: 'Car keys',
    polish: 'Kluczyki do auta',
    made: 'Mladá Boleslav, Czechia',
    productionNote: 'Making the family car, once',
    usageNote: 'Petrol for 12,000 km a year',
    fact: 'The car parked under the block uses more energy than everything in the flat together, heating included.',
    production: flows([
      ['czCoal', 9000],
      ['kzU', 6000],
      ['silesia', 5000],
      ['saOil', 2500],
      ['noGas', 2500],
    ]),
    usage: flows([
      ['saOil', 3700],
      ['noOil', 2200],
      ['usOil', 1500],
    ]),
  },
  {
    id: 'lamp',
    bill: { carrier: 'electricity', kwh: 120 },
    name: 'Ceiling lamp',
    polish: 'Lampa',
    made: 'China',
    productionNote: 'LED bulbs and a glass shade, made once',
    usageNote: 'Long December evenings, per year',
    fact: 'In December Warsaw gets less than 8 hours of daylight.',
    production: mix(30, CN_GRID),
    usage: mix(120, PL_GRID),
  },
  {
    id: 'tree',
    bill: { carrier: 'electricity', kwh: 10 },
    name: 'Christmas tree',
    polish: 'Choinka',
    made: 'A tree farm in Poland',
    productionNote: 'Diesel for the chainsaw and the truck, once',
    usageNote: 'Fairy lights for three weeks, plus the sunlight the tree grew on',
    fact: 'A real tree grows for about 8 years, catching sunlight the whole time.',
    production: flows([['saOil', 30]]),
    usage: [...mix(10, PL_GRID), { place: 'plFields', kwh: 40 }],
  },
];

export function total(fs: Flow[]): number {
  return fs.reduce((a, f) => a + f.kwh, 0);
}

export function bySource(fs: Flow[]): Map<Source, number> {
  const m = new Map<Source, number>();
  for (const f of fs) {
    const s = PLACES[f.place].source as Source;
    m.set(s, (m.get(s) ?? 0) + f.kwh);
  }
  return m;
}

// Merge flows that come from the same place.
export function merge(fs: Flow[]): Flow[] {
  const m = new Map<PlaceId, number>();
  for (const f of fs) m.set(f.place, (m.get(f.place) ?? 0) + f.kwh);
  return [...m].map(([place, kwh]) => ({ place, kwh })).filter((f) => f.kwh > 0);
}
