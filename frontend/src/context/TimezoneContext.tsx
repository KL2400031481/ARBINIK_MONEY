// ==============================================================================
// ARBINIK_MONEY: Centralized Global Timezone & Country Localization Context
// Reactive Timezone Conversion, IANA Date/Time Formatting & Preferences Persistence
// ==============================================================================

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  CountryTimezoneConfig,
  SUPPORTED_COUNTRIES,
  DEFAULT_COUNTRY,
  findCountryConfig,
} from '../config/timezoneConfig';
import { apiClient } from '../api/client';

interface TimezoneContextType {
  selectedCountry: CountryTimezoneConfig;
  timezone: string;
  timeFormat: '12h' | '24h';
  dateFormat: string;
  setCountry: (countryIdentifier: string) => Promise<void>;
  setTimeFormat: (format: '12h' | '24h') => Promise<void>;
  setDateFormat: (format: string) => Promise<void>;
  formatDateTime: (dateInput: Date | string | number | null | undefined, customOptions?: Intl.DateTimeFormatOptions) => string;
  formatDate: (dateInput: Date | string | number | null | undefined) => string;
  formatTime: (dateInput: Date | string | number | null | undefined) => string;
  formatReceiptDateTime: (dateInput: Date | string | number | null | undefined) => string;
  getTimezoneAbbr: (dateInput?: Date | string | number) => string;
  supportedCountries: CountryTimezoneConfig[];
}

const TimezoneContext = createContext<TimezoneContextType | undefined>(undefined);

const STORAGE_KEYS = {
  COUNTRY: 'arbinik_user_country',
  TIMEZONE: 'arbinik_user_timezone',
  TIME_FORMAT: 'arbinik_user_time_format',
  DATE_FORMAT: 'arbinik_user_date_format',
};

export const TimezoneProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Initialize state from localStorage or default
  const [selectedCountry, setSelectedCountryState] = useState<CountryTimezoneConfig>(() => {
    const savedCountry = localStorage.getItem(STORAGE_KEYS.COUNTRY);
    return findCountryConfig(savedCountry);
  });

  const [timezone, setTimezoneState] = useState<string>(() => {
    const savedTz = localStorage.getItem(STORAGE_KEYS.TIMEZONE);
    return savedTz || selectedCountry.timezone;
  });

  const [timeFormat, setTimeFormatState] = useState<'12h' | '24h'>(() => {
    const savedFmt = localStorage.getItem(STORAGE_KEYS.TIME_FORMAT) as '12h' | '24h' | null;
    return savedFmt === '12h' || savedFmt === '24h' ? savedFmt : selectedCountry.defaultTimeFormat;
  });

  const [dateFormat, setDateFormatState] = useState<string>(() => {
    const savedDfmt = localStorage.getItem(STORAGE_KEYS.DATE_FORMAT);
    return savedDfmt || selectedCountry.defaultDateFormat;
  });

  // Persist preferences to backend if authenticated
  const syncPreferencesToBackend = useCallback(async (
    countryIso3: string,
    tz: string,
    tFormat: '12h' | '24h',
    dFormat: string
  ) => {
    const token = localStorage.getItem('arbinik_access_token');
    if (!token) return;

    try {
      await apiClient.put('/users/preferences', {
        country: countryIso3,
        timezone: tz,
        timeFormat: tFormat,
        dateFormat: dFormat,
      });
    } catch {
      // Non-blocking background sync failure fallback
    }
  }, []);

  // Fetch preferences from backend on load
  useEffect(() => {
    const loadBackendPreferences = async () => {
      const token = localStorage.getItem('arbinik_access_token');
      if (!token) return;

      try {
        const response = await apiClient.get('/users/me');
        const profile = response.data?.data;
        if (profile) {
          const matchedCountry = findCountryConfig(profile.timezone || profile.country);
          setSelectedCountryState(matchedCountry);
          setTimezoneState(profile.timezone || matchedCountry.timezone);
          setTimeFormatState(profile.timeFormat === '24h' ? '24h' : (profile.timeFormat === '12h' ? '12h' : matchedCountry.defaultTimeFormat));
          setDateFormatState(profile.dateFormat || matchedCountry.defaultDateFormat);

          // Update local cache
          localStorage.setItem(STORAGE_KEYS.COUNTRY, matchedCountry.code);
          localStorage.setItem(STORAGE_KEYS.TIMEZONE, profile.timezone || matchedCountry.timezone);
          localStorage.setItem(STORAGE_KEYS.TIME_FORMAT, profile.timeFormat || matchedCountry.defaultTimeFormat);
          localStorage.setItem(STORAGE_KEYS.DATE_FORMAT, profile.dateFormat || matchedCountry.defaultDateFormat);
        }
      } catch {
        // Fall back to localStorage settings
      }
    };

    loadBackendPreferences();
  }, []);

  // Set country handler
  const setCountry = async (countryIdentifier: string) => {
    const newConfig = findCountryConfig(countryIdentifier);
    setSelectedCountryState(newConfig);
    setTimezoneState(newConfig.timezone);
    setTimeFormatState(newConfig.defaultTimeFormat);
    setDateFormatState(newConfig.defaultDateFormat);

    localStorage.setItem(STORAGE_KEYS.COUNTRY, newConfig.code);
    localStorage.setItem(STORAGE_KEYS.TIMEZONE, newConfig.timezone);
    localStorage.setItem(STORAGE_KEYS.TIME_FORMAT, newConfig.defaultTimeFormat);
    localStorage.setItem(STORAGE_KEYS.DATE_FORMAT, newConfig.defaultDateFormat);

    await syncPreferencesToBackend(
      newConfig.iso3,
      newConfig.timezone,
      newConfig.defaultTimeFormat,
      newConfig.defaultDateFormat
    );
  };

  // Set time format handler (12h vs 24h independent toggle)
  const setTimeFormat = async (format: '12h' | '24h') => {
    setTimeFormatState(format);
    localStorage.setItem(STORAGE_KEYS.TIME_FORMAT, format);
    await syncPreferencesToBackend(selectedCountry.iso3, timezone, format, dateFormat);
  };

  // Set date format handler
  const setDateFormat = async (format: string) => {
    setDateFormatState(format);
    localStorage.setItem(STORAGE_KEYS.DATE_FORMAT, format);
    await syncPreferencesToBackend(selectedCountry.iso3, timezone, timeFormat, format);
  };

  // Helper: Convert input to valid Date
  const parseToDate = (input: Date | string | number | null | undefined): Date | null => {
    if (!input) return null;
    if (input instanceof Date) return isNaN(input.getTime()) ? null : input;
    const d = new Date(input);
    return isNaN(d.getTime()) ? null : d;
  };

  // Helper: Get live IANA timezone abbreviation (e.g., IST, GMT, BST, CET, CEST)
  const getTimezoneAbbr = useCallback((dateInput?: Date | string | number): string => {
    const d = parseToDate(dateInput) || new Date();
    try {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: timezone,
        timeZoneName: 'short',
      }).formatToParts(d);
      const tzPart = parts.find((p) => p.type === 'timeZoneName');
      return tzPart?.value || selectedCountry.tzAbbreviation;
    } catch {
      return selectedCountry.tzAbbreviation;
    }
  }, [timezone, selectedCountry.tzAbbreviation]);

  // Main DateTime formatter
  const formatDateTime = useCallback((
    dateInput: Date | string | number | null | undefined,
    customOptions?: Intl.DateTimeFormatOptions
  ): string => {
    const d = parseToDate(dateInput);
    if (!d) return '—';

    try {
      const options: Intl.DateTimeFormatOptions = {
        timeZone: timezone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: timeFormat === '12h',
        timeZoneName: 'short',
        ...customOptions,
      };

      return new Intl.DateTimeFormat(selectedCountry.locale, options).format(d);
    } catch {
      // Fallback formatting
      return d.toISOString();
    }
  }, [timezone, timeFormat, selectedCountry.locale]);

  // Date only formatter
  const formatDate = useCallback((dateInput: Date | string | number | null | undefined): string => {
    const d = parseToDate(dateInput);
    if (!d) return '—';

    try {
      const options: Intl.DateTimeFormatOptions = {
        timeZone: timezone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      };
      return new Intl.DateTimeFormat(selectedCountry.locale, options).format(d);
    } catch {
      return d.toISOString().split('T')[0];
    }
  }, [timezone, selectedCountry.locale]);

  // Time only formatter
  const formatTime = useCallback((dateInput: Date | string | number | null | undefined): string => {
    const d = parseToDate(dateInput);
    if (!d) return '—';

    try {
      const options: Intl.DateTimeFormatOptions = {
        timeZone: timezone,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: timeFormat === '12h',
        timeZoneName: 'short',
      };
      return new Intl.DateTimeFormat(selectedCountry.locale, options).format(d);
    } catch {
      return d.toISOString().split('T')[1].replace('Z', '');
    }
  }, [timezone, timeFormat, selectedCountry.locale]);

  // Formal receipt format: DD/MM/YYYY — HH:mm:ss A TZ
  const formatReceiptDateTime = useCallback((dateInput: Date | string | number | null | undefined): string => {
    const d = parseToDate(dateInput);
    if (!d) return '—';
    const dateStr = formatDate(d);
    const timeStr = formatTime(d);
    return `${dateStr} — ${timeStr}`;
  }, [formatDate, formatTime]);

  const value: TimezoneContextType = {
    selectedCountry,
    timezone,
    timeFormat,
    dateFormat,
    setCountry,
    setTimeFormat,
    setDateFormat,
    formatDateTime,
    formatDate,
    formatTime,
    formatReceiptDateTime,
    getTimezoneAbbr,
    supportedCountries: SUPPORTED_COUNTRIES,
  };

  return <TimezoneContext.Provider value={value}>{children}</TimezoneContext.Provider>;
};

export const useTimezone = (): TimezoneContextType => {
  const context = useContext(TimezoneContext);
  if (!context) {
    throw new Error('useTimezone must be used within a TimezoneProvider');
  }
  return context;
};
