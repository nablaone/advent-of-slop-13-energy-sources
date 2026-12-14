// What energy costs a household in Warsaw, end of 2026, split into parts.
// Net PLN per kWh for each part, then VAT on top. Rough estimates, rounded.

export type Part = 'fuel' | 'ets' | 'margin' | 'network' | 'fees' | 'excise' | 'vat';
export type Carrier = 'electricity' | 'gas' | 'heat' | 'petrol';

export const PARTS: Record<Part, { label: string; color: string; tax: boolean }> = {
  fuel: { label: 'Fuel: coal, gas, crude oil', color: '#f4a261', tax: false },
  ets: { label: 'EU ETS: CO₂ allowances', color: '#e63946', tax: true },
  margin: { label: 'Generation, refining, trading, margins', color: '#8d99ae', tax: false },
  network: { label: 'Networks: wires, pipes, heat mains', color: '#457b9d', tax: false },
  fees: { label: 'State fees: capacity, RES, roads', color: '#a8dadc', tax: true },
  excise: { label: 'Excise duty (akcyza)', color: '#9b5de5', tax: true },
  vat: { label: 'VAT 23%', color: '#ffd166', tax: true },
};

interface Tariff {
  name: string;
  unit: string; // how the price is usually quoted
  kwhPerUnit: number;
  vat: number;
  parts: Partial<Record<Exclude<Part, 'vat'>, { pln: number; label: string }>>; // net PLN per unit
  note: string;
}

export const TARIFFS: Record<Carrier, Tariff> = {
  electricity: {
    name: 'Electricity, G11 tariff, Warsaw',
    unit: 'kWh',
    kwhPerUnit: 1,
    vat: 0.23,
    parts: {
      fuel: { pln: 0.17, label: 'Coal and gas burned in power plants' },
      ets: { pln: 0.21, label: 'EU ETS: CO₂ allowances the plants must buy' },
      margin: { pln: 0.115, label: 'Generation, trading and seller margin' },
      network: { pln: 0.36, label: 'Distribution, Stoen Operator (with fixed fees)' },
      fees: { pln: 0.08, label: 'Capacity fee, RES, cogeneration and quality fees' },
      excise: { pln: 0.005, label: 'Excise duty (akcyza), 5 PLN per MWh' },
    },
    note: 'In Poland the power plants burn mostly coal, so a big part of the price is EU CO₂ allowances.',
  },
  gas: {
    name: 'Gas, W-1.1 tariff (cooker only), Warsaw',
    unit: 'kWh',
    kwhPerUnit: 1,
    vat: 0.23,
    parts: {
      fuel: { pln: 0.2, label: 'Gas: Baltic Pipe, LNG, Polish fields' },
      ets: { pln: 0, label: 'EU ETS2 for home gas starts in 2028: 0 PLN now' },
      margin: { pln: 0.03, label: 'Trading and seller margin' },
      network: { pln: 0.22, label: 'Distribution, PSG (fixed fee spread over small use)' },
      excise: { pln: 0, label: 'Excise duty: households are exempt' },
    },
    note: 'A cooker uses little gas, so the fixed network fee is a large part of each kWh.',
  },
  heat: {
    name: 'District heating, Warsaw',
    unit: 'GJ',
    kwhPerUnit: 277.8,
    vat: 0.23,
    parts: {
      fuel: { pln: 42, label: 'Coal and gas for Siekierki and Żerań plants' },
      ets: { pln: 33, label: 'EU ETS: CO₂ allowances for the heat plants' },
      margin: { pln: 28, label: 'Heat plant operation and margin' },
      network: { pln: 42, label: 'Heat network, Veolia Energia Warszawa' },
    },
    note: 'Paid inside the monthly rent to the housing cooperative. Warsaw has one of the largest heat networks in the EU.',
  },
  petrol: {
    name: 'Petrol Pb95, Warsaw',
    unit: 'litre',
    kwhPerUnit: 9.1,
    vat: 0.23,
    parts: {
      fuel: { pln: 1.55, label: 'Crude oil (Brent), bought in dollars' },
      ets: { pln: 0, label: 'EU ETS2 for road fuel starts in 2028: 0 PLN now' },
      margin: { pln: 1.45, label: 'Refining at Płock, stocks, bio-components, station margin' },
      fees: { pln: 0.27, label: 'Fuel surcharge for roads and emission fee' },
      excise: { pln: 1.529, label: 'Excise duty (akcyza), 1,529 PLN per 1000 litres' },
    },
    note: 'More than half of the price at the pump goes to the state.',
  },
};

export interface Line {
  part: Part;
  label: string;
  pln: number;
}

// Net and VAT per unit.
export function unitPrice(c: Carrier): number {
  const t = TARIFFS[c];
  const net = Object.values(t.parts).reduce((a, p) => a + p.pln, 0);
  return net * (1 + t.vat);
}

// A bill for some kWh of one carrier, split into parts (gross PLN).
export function bill(c: Carrier, kwh: number): Line[] {
  const t = TARIFFS[c];
  const units = kwh / t.kwhPerUnit;
  const lines: Line[] = [];
  let net = 0;
  for (const [part, p] of Object.entries(t.parts) as [Part, { pln: number; label: string }][]) {
    lines.push({ part, label: p.label, pln: p.pln * units });
    net += p.pln * units;
  }
  lines.push({ part: 'vat', label: `VAT ${Math.round(t.vat * 100)}% on all of the above`, pln: net * t.vat });
  return lines;
}

// Sum bills by part, with the generic labels.
export function sumByPart(bills: Line[]): Line[] {
  const m = new Map<Part, number>();
  for (const l of bills) m.set(l.part, (m.get(l.part) ?? 0) + l.pln);
  return (Object.keys(PARTS) as Part[])
    .filter((p) => (m.get(p) ?? 0) > 0)
    .map((p) => ({ part: p, label: PARTS[p].label, pln: m.get(p)! }));
}
