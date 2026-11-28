// ==============================================================================
// ARBINIK_MONEY: Global Country & Timezone Configuration
// IANA Timezone Database Mapping, Locale Settings & Regional Format Standards
// ==============================================================================

export interface CountryTimezoneConfig {
  code: string;            // 2-letter ISO: "IN", "GB", etc.
  iso3: string;            // 3-letter ISO: "IND", "GBR", etc.
  name: string;            // "India", "United Kingdom", etc.
  region: 'Asia' | 'United Kingdom' | 'Europe' | 'Americas';
  flag: string;            // Emoji flag
  timezone: string;        // IANA Timezone ID: "Asia/Kolkata", "Europe/London", etc.
  tzAbbreviation: string;  // General abbreviation label: "IST", "GMT/BST", "CET/CEST", etc.
  locale: string;          // Browser BCP-47 locale: "en-IN", "en-GB", "de-DE", etc.
  defaultTimeFormat: '12h' | '24h';
  defaultDateFormat: string; // "DD/MM/YYYY", "DD.MM.YYYY", etc.
  currency: string;        // "INR", "GBP", "EUR", "USD"
}

export const SUPPORTED_REGIONS = [
  'Asia',
  'United Kingdom',
  'Europe',
  'Americas',
] as const;

export const SUPPORTED_COUNTRIES: CountryTimezoneConfig[] = [
  // 1. INDIA
  {
    code: 'IN',
    iso3: 'IND',
    name: 'India',
    region: 'Asia',
    flag: '🇮🇳',
    timezone: 'Asia/Kolkata',
    tzAbbreviation: 'IST',
    locale: 'en-IN',
    defaultTimeFormat: '12h',
    defaultDateFormat: 'DD/MM/YYYY',
    currency: 'INR',
  },

  // 2. UNITED KINGDOM (Auto GMT / BST transitions)
  {
    code: 'GB',
    iso3: 'GBR',
    name: 'United Kingdom',
    region: 'United Kingdom',
    flag: '🇬🇧',
    timezone: 'Europe/London',
    tzAbbreviation: 'GMT/BST',
    locale: 'en-GB',
    defaultTimeFormat: '24h',
    defaultDateFormat: 'DD/MM/YYYY',
    currency: 'GBP',
  },

  // 3. EUROPE — Germany
  {
    code: 'DE',
    iso3: 'DEU',
    name: 'Germany',
    region: 'Europe',
    flag: '🇩🇪',
    timezone: 'Europe/Berlin',
    tzAbbreviation: 'CET/CEST',
    locale: 'de-DE',
    defaultTimeFormat: '24h',
    defaultDateFormat: 'DD.MM.YYYY',
    currency: 'EUR',
  },

  // 4. EUROPE — France
  {
    code: 'FR',
    iso3: 'FRA',
    name: 'France',
    region: 'Europe',
    flag: '🇫🇷',
    timezone: 'Europe/Paris',
    tzAbbreviation: 'CET/CEST',
    locale: 'fr-FR',
    defaultTimeFormat: '24h',
    defaultDateFormat: 'DD/MM/YYYY',
    currency: 'EUR',
  },

  // 5. EUROPE — Italy
  {
    code: 'IT',
    iso3: 'ITA',
    name: 'Italy',
    region: 'Europe',
    flag: '🇮🇹',
    timezone: 'Europe/Rome',
    tzAbbreviation: 'CET/CEST',
    locale: 'it-IT',
    defaultTimeFormat: '24h',
    defaultDateFormat: 'DD/MM/YYYY',
    currency: 'EUR',
  },

  // 6. EUROPE — Spain
  {
    code: 'ES',
    iso3: 'ESP',
    name: 'Spain',
    region: 'Europe',
    flag: '🇪🇸',
    timezone: 'Europe/Madrid',
    tzAbbreviation: 'CET/CEST',
    locale: 'es-ES',
    defaultTimeFormat: '24h',
    defaultDateFormat: 'DD/MM/YYYY',
    currency: 'EUR',
  },

  // 7. EUROPE — Netherlands
  {
    code: 'NL',
    iso3: 'NLD',
    name: 'Netherlands',
    region: 'Europe',
    flag: '🇳🇱',
    timezone: 'Europe/Amsterdam',
    tzAbbreviation: 'CET/CEST',
    locale: 'nl-NL',
    defaultTimeFormat: '24h',
    defaultDateFormat: 'DD-MM-YYYY',
    currency: 'EUR',
  },

  // 8. EUROPE — Ireland
  {
    code: 'IE',
    iso3: 'IRL',
    name: 'Ireland',
    region: 'Europe',
    flag: '🇮🇪',
    timezone: 'Europe/Dublin',
    tzAbbreviation: 'GMT/IST',
    locale: 'en-IE',
    defaultTimeFormat: '24h',
    defaultDateFormat: 'DD/MM/YYYY',
    currency: 'EUR',
  },

  // 9. EUROPE — Portugal
  {
    code: 'PT',
    iso3: 'PRT',
    name: 'Portugal',
    region: 'Europe',
    flag: '🇵🇹',
    timezone: 'Europe/Lisbon',
    tzAbbreviation: 'WET/WEST',
    locale: 'pt-PT',
    defaultTimeFormat: '24h',
    defaultDateFormat: 'DD/MM/YYYY',
    currency: 'EUR',
  },

  // 10. AMERICAS — United States (USD Anchor)
  {
    code: 'US',
    iso3: 'USA',
    name: 'United States',
    region: 'Americas',
    flag: '🇺🇸',
    timezone: 'America/New_York',
    tzAbbreviation: 'EST/EDT',
    locale: 'en-US',
    defaultTimeFormat: '12h',
    defaultDateFormat: 'MM/DD/YYYY',
    currency: 'USD',
  },
];

export const DEFAULT_COUNTRY: CountryTimezoneConfig = SUPPORTED_COUNTRIES[0]; // India (IST)

export const findCountryConfig = (identifier?: string | null): CountryTimezoneConfig => {
  if (!identifier) return DEFAULT_COUNTRY;
  const upper = identifier.trim().toUpperCase();
  const found = SUPPORTED_COUNTRIES.find(
    (c) =>
      c.code.toUpperCase() === upper ||
      c.iso3.toUpperCase() === upper ||
      c.name.toUpperCase() === upper ||
      c.timezone.toUpperCase() === identifier.trim().toUpperCase()
  );
  return found || DEFAULT_COUNTRY;
};
