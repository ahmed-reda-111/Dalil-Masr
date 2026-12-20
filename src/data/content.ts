import lahgaRaw from './lahga.json';
import aklRaw from './akl.json';
import adatRaw from './adat.json';
import amakenRaw from './amaken.json';
import dreamsRaw from './dreams.json';
import egypt2050Raw from './egypt2050.json';
import type {
  CountryOption,
  DialectWord,
  Dish,
  DreamOption,
  EcoIssue,
  Landmark,
  Tradition,
} from '../types/app';

export const DIALECT_WORDS: DialectWord[] = lahgaRaw as DialectWord[];
export const DISHES: Dish[] = aklRaw as Dish[];
export const TRADITIONS: Tradition[] = adatRaw as Tradition[];
export const LANDMARKS: Landmark[] = amakenRaw as Landmark[];
export const ECO_ISSUES: EcoIssue[] = egypt2050Raw as EcoIssue[];
export const SAUDI_CITIES: string[] = dreamsRaw.saudiCities;
export const EGYPTIAN_ORIGINS: string[] = dreamsRaw.egyptianOrigins;
export const ARAB_COUNTRIES: CountryOption[] = dreamsRaw.countries as CountryOption[];
export const DREAM_OPTIONS: DreamOption[] = dreamsRaw.dreams as DreamOption[];
