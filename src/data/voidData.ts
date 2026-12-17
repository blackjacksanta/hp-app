export interface FinishOption {
  id: string;
  name: string;
  code: string;
  aluminumHex: string;
  leatherHex: string;
  accentHex: string;
  metalness: number;
  roughness: number;
  priceDelta: number;
}

export interface EditionOption {
  id: string;
  name: string;
  subtitle: string;
  included: string[];
  price: number;
}

export interface ChapterInfo {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  description: string;
}

export interface TechAnnotation {
  id: string;
  code: string;
  label: string;
  metric: string;
  detail: string;
  position: [number, number, number];
  align: 'left' | 'right';
}

export const FINISH_OPTIONS: FinishOption[] = [
  {
    id: 'obsidian-titanium',
    name: 'Brushed Titanium',
    code: 'VD-01 // ANODIZED',
    aluminumHex: '#7B8086',
    leatherHex: '#151618',
    accentHex: '#E8ECF0',
    metalness: 0.92,
    roughness: 0.24,
    priceDelta: 0,
  },
  {
    id: 'raw-silver',
    name: 'Raw Silver',
    code: 'VD-02 // MACHINED',
    aluminumHex: '#C6CBD1',
    leatherHex: '#1D1F22',
    accentHex: '#FFFFFF',
    metalness: 0.95,
    roughness: 0.18,
    priceDelta: 0,
  },
  {
    id: 'warm-champagne',
    name: 'Warm Champagne',
    code: 'VD-03 // BESPOKE',
    aluminumHex: '#B8AE9C',
    leatherHex: '#1F1B18',
    accentHex: '#F4EFE4',
    metalness: 0.9,
    roughness: 0.22,
    priceDelta: 80,
  },
  {
    id: 'stealth-obsidian',
    name: 'Stealth Obsidian',
    code: 'VD-04 // PVD',
    aluminumHex: '#25282D',
    leatherHex: '#101113',
    accentHex: '#9FA6AE',
    metalness: 0.85,
    roughness: 0.3,
    priceDelta: 60,
  },
];

export const EDITION_OPTIONS: EditionOption[] = [
  {
    id: 'void-one-standard',
    name: 'VOID One — Wireless',
    subtitle: '45mm Beryllium · Hybrid ANC · Lossless USB-C',
    included: [
      'VOID One Over-Ear Headphones',
      'Braided USB-C to USB-C Lossless Cable',
      'Molded Hard-Shell Travel Case',
    ],
    price: 649,
  },
  {
    id: 'void-one-studio',
    name: 'VOID One — Studio Kit',
    subtitle: 'Balanced 4.4mm Pentaconn + Desktop Aluminum Stand',
    included: [
      'VOID One Over-Ear Headphones',
      'CNC Brushed Aluminum Desk Stand',
      '4.4mm Balanced Silver-Plated Cable + Flight Adapter',
    ],
    price: 789,
  },
];

export const STORY_CHAPTERS: ChapterInfo[] = [
  {
    id: 'emergence',
    index: '01',
    title: 'Emergence',
    subtitle: 'Sculpted Silence',
    description:
      'Machined from solid 6061-T6 aluminum and wrapped in supple lambskin leather. VOID One emerges from obsidian darkness.',
  },
  {
    id: 'ear-cups',
    index: '02',
    title: 'Concentric Precision',
    subtitle: 'Radial Brushed Aluminum',
    description:
      'Diamond-turned concentric grooves catch directional studio light around the chamfered bezel, dual-chamber acoustic vents, and milled V emblem.',
  },
  {
    id: 'exploded',
    index: '03',
    title: 'Deconstructed',
    subtitle: 'Modular Acoustic Architecture',
    description:
      'Every acoustic layer separates along a single precision axis: outer CNC cap, damping chamber, 45mm beryllium driver, baffle, and lambskin cushion.',
  },
  {
    id: 'annotations',
    index: '04',
    title: 'Engineering Telemetry',
    subtitle: 'Component Breakdown',
    description:
      'Zero resonance housing paired with ultra-light beryllium diaphragms for effortless micro-detail.',
  },
  {
    id: 'driver',
    index: '05',
    title: '45mm Beryllium Core',
    subtitle: 'Copper Voice Coil & Neodymium Array',
    description:
      'An N52 neodymium motor drives a 45mm beryllium-coated dome from 4 Hz sub-bass to 40 kHz air without breakup.',
  },
  {
    id: 'sound-waves',
    index: '06',
    title: 'Spatial Wavefront',
    subtitle: '48 dB Adaptive Isolation',
    description:
      'Phase-coherent acoustic waves project a holographic soundstage while 8-mic hybrid ANC erases the outside world.',
  },
  {
    id: 'reassembly',
    index: '07',
    title: 'Unified Form',
    subtitle: 'Sub-Millimeter Tolerance',
    description:
      'All internal chambers lock back into a sealed, zero-rattle acoustic enclosure.',
  },
  {
    id: 'configurator',
    index: '08',
    title: 'Bespoke Finish',
    subtitle: 'Anodized Aluminum Studio',
    description:
      'Select your anodized aluminum finish and edition under calibrated directional studio lighting.',
  },
];

export const TECH_ANNOTATIONS: TechAnnotation[] = [
  {
    id: 'cap',
    code: 'CNC-01',
    label: '6061-T6 Brushed Aluminum',
    metric: 'Concentric Radial Finish',
    detail: 'CNC-milled outer shell with chamfered edge and dual-slot acoustic vents.',
    position: [1.58, 0.28, 0.0],
    align: 'right',
  },
  {
    id: 'driver',
    code: 'DRV-02',
    label: '45mm Beryllium Driver',
    metric: '4 Hz – 40 kHz',
    detail: 'N52 neodymium ring magnet with oxygen-free copper voice coil.',
    position: [1.08, -0.34, 0.22],
    align: 'right',
  },
  {
    id: 'headband',
    code: 'ERG-03',
    label: 'Spring-Steel & Lambskin',
    metric: '298 g Balanced Mass',
    detail: 'Stepless brushed aluminum sliders with memory-foam leather arc.',
    position: [0.0, 1.38, 0.0],
    align: 'left',
  },
  {
    id: 'cushion',
    code: 'ACO-04',
    label: 'Acoustic Lambskin Cushion',
    metric: '48 dB Passive + ANC Seal',
    detail: 'Slow-rebound viscoelastic memory foam wrapped in perforated leather.',
    position: [-0.88, -0.35, 0.25],
    align: 'left',
  },
];

export const PERFORMANCE_METRICS = [
  { label: 'Beryllium Driver', value: 45, decimals: 0, unit: 'mm' },
  { label: 'Frequency Ceiling', value: 40, decimals: 0, unit: 'kHz' },
  { label: 'Hybrid ANC Depth', value: 48, decimals: 0, unit: 'dB' },
  { label: 'Continuous Playback', value: 42, decimals: 0, unit: 'hrs' },
];
