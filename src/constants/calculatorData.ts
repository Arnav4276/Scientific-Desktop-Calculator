export type ConverterCategory =
  | 'Currency'
  | 'Volume'
  | 'Length'
  | 'Weight and mass'
  | 'Temperature'
  | 'Energy'
  | 'Area'
  | 'Speed'
  | 'Time'
  | 'Power'
  | 'Data'
  | 'Pressure'
  | 'Angle';

export type CalculatorMode = 'Standard' | 'Scientific' | 'Programmer' | 'Date calculation';

export type AppMode = CalculatorMode | ConverterCategory;

export type NavSection = 'Calculator' | 'Converter';

export interface HistoryItem {
  id: string;
  expression: string;
  result: string;
}

export const CONVERSION_RATES: Record<ConverterCategory, Record<string, number>> = {
  Currency: { USD: 1, EUR: 0.92, GBP: 0.79, INR: 83.12, JPY: 150.4 },
  Volume: {
    Liters: 1,
    Milliliters: 1000,
    'Gallons (US)': 0.264172,
    Cups: 4.22675,
    'Cubic Meters': 0.001,
  },
  Length: {
    Meters: 1,
    Kilometers: 0.001,
    Centimeters: 100,
    Millimeters: 1000,
    Miles: 0.000621371,
    Feet: 3.28084,
    Inches: 39.3701,
  },
  'Weight and mass': {
    Kilograms: 1,
    Grams: 1000,
    Pounds: 2.20462,
    Ounces: 35.274,
  },
  Temperature: {
    Celsius: 1,
    Fahrenheit: 1,
    Kelvin: 1,
  },
  Energy: {
    Joules: 1,
    Kilojoules: 0.001,
    Calories: 0.239006,
    Kilocalories: 0.000239006,
  },
  Area: {
    'Square Meters': 1,
    Hectares: 0.0001,
    Acres: 0.000247105,
    'Square Feet': 10.7639,
  },
  Speed: {
    'Meters/Sec': 1,
    'Km/h': 3.6,
    Mph: 2.23694,
    Knots: 1.94384,
  },
  Time: {
    Seconds: 1,
    Minutes: 0.0166667,
    Hours: 0.000277778,
    Days: 1.1574e-5,
  },
  Power: {
    Watts: 1,
    Kilowatts: 0.001,
    Horsepower: 0.00134102,
  },
  Data: {
    Bytes: 1,
    Kilobytes: 0.000976562,
    Megabytes: 9.5367e-7,
    Gigabytes: 9.3132e-10,
  },
  Pressure: {
    Pascals: 1,
    Bar: 1e-5,
    PSI: 0.000145038,
    Atmospheres: 9.8692e-6,
  },
  Angle: {
    Degrees: 1,
    Radians: 0.0174533,
    Gradians: 1.11111,
  },
};

export const ICON_MAP: Record<AppMode, string> = {
  Standard: '🖩',
  Scientific: '⚗',
  Programmer: '</>',
  'Date calculation': '📅',
  Currency: '💱',
  Volume: '🧊',
  Length: '📏',
  'Weight and mass': '⚖',
  Temperature: '🌡',
  Energy: '🔥',
  Area: '▦',
  Speed: '🏃',
  Time: '🕒',
  Power: '⚡',
  Data: '💾',
  Pressure: '⏲',
  Angle: '📐',
};

export const NAV_SECTIONS: { section: NavSection; items: AppMode[] }[] = [
  {
    section: 'Calculator',
    items: ['Standard', 'Scientific', 'Programmer', 'Date calculation'],
  },
  {
    section: 'Converter',
    items: Object.keys(CONVERSION_RATES) as ConverterCategory[],
  },
];
