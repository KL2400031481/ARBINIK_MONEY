/**
 * ARBINIK_MONEY — Design Tokens & Brand System
 * Brand Name: ARBINIK_MONEY
 * Company Description: Digital Financial Ecosystem
 * Founder: Nikhil Kumar (NIK) — CEO & Founder
 * Tagline: "Your Money. Connected. Intelligent. Resilient."
 * Brand Positioning: "A trusted, intelligent, resilient and inclusive digital financial ecosystem."
 * Visual Identity:
 *  - Midnight Navy: #07152B
 *  - Deep Navy: #0B1F3A
 *  - Royal Blue: #1264D8
 *  - Electric Blue: #168BFF
 *  - Digital Cyan: #24C8F5
 *  - White: #FFFFFF
 *  - Soft Blue: #DCEBFF
 */

export const ARBINIK_BRAND = {
  name: 'ARBINIK_MONEY',
  displayName: 'ARBINIK_MONEY',
  companyDescription: 'Digital Financial Ecosystem',
  tagline: 'Your Money. Connected. Intelligent. Resilient.',
  statement: 'Building a trusted, intelligent and inclusive financial ecosystem for India and the world.',
  foundedYear: 2026,
  creator: 'Nikhil Kumar',
  creatorNick: 'NIK',
  creatorRole: 'CEO & Founder',
  organization: 'ARBINIK – Digital Financial Technologies',
  motto: 'Built on Trust. Designed for the Financial Future.',
  location: 'India • Global Financial Connectivity',
  globalCurrenciesCount: 16,
};

export const ARBINIK_COLORS = {
  // Official Brand Palette (Midnight Navy & Cyan Ecosystem)
  midnightNavy: '#07152B', // Deepest background canvas
  deepNavy: '#0B1F3A',     // Primary card & container surface
  royalBlue: '#1264D8',    // Primary actions, interactive highlights
  electricBlue: '#168BFF', // Secondary bright blue highlights
  digitalCyan: '#24C8F5',  // Master brand glow, active badges, accents
  pureWhite: '#FFFFFF',    // High-contrast primary text
  softBlue: '#DCEBFF',     // Readable secondary text & subheadings

  // Functional Aliases for System-wide Consistency
  obsidianBlack: '#07152B', // Deepest canvas
  navyPurple: '#0B1F3A',    // Container surfaces
  deepNavyPurple: '#07152B',// Darkest panels
  midnightPurple: '#0E2445',// Elevated modals & dropdowns
  electricPurple: '#168BFF',// Replaced with Electric Blue
  midnightBlue: '#07152B',

  // Master Brand Highlights (Replacing yellow/gold entirely with Digital Cyan & Royal Blue)
  vividGreen: '#24C8F5',    // Digital Cyan
  emeraldGreen: '#10B981',  // Ledger success / status
  greenLight: '#34D399',
  greenDark: '#059669',

  // royalGold aliases remapped to Digital Cyan (#24C8F5) and Electric Blue (#168BFF)
  royalGold: '#24C8F5',     // Digital Cyan
  royalGoldLight: '#168BFF',// Electric Blue
  royalGoldDark: '#1264D8', // Royal Blue

  // Neutral & Functional Typography
  cloudWhite: '#FFFFFF',    // Primary text
  silver: '#DCEBFF',        // Soft blue secondary text
  charcoal: '#0E2445',
  crimsonRed: '#EF4444',    // Error states, debits, alerts
  warningAmber: '#F59E0B',  // Warnings

  // Borders & Glows
  goldBorder: 'rgba(36, 200, 245, 0.25)',     // Subtle Cyan Border
  goldBorderGlow: 'rgba(36, 200, 245, 0.5)',  // Active Cyan Glow
  purpleBorder: 'rgba(18, 100, 216, 0.3)',    // Royal Blue Border
  glassBorder: 'rgba(255, 255, 255, 0.08)',
  glassNavy: 'rgba(11, 31, 58, 0.88)',
};

export const ARBINIK_GRADIENTS = {
  // Brand Gradients
  cyanRoyal: 'linear-gradient(135deg, #24C8F5 0%, #168BFF 50%, #1264D8 100%)',
  goldMetallic: 'linear-gradient(135deg, #24C8F5 0%, #168BFF 50%, #1264D8 100%)',
  greenMetallic: 'linear-gradient(135deg, #24C8F5 0%, #1264D8 100%)',
  goldSubtle: 'linear-gradient(135deg, rgba(36, 200, 245, 0.15) 0%, rgba(18, 100, 216, 0.05) 100%)',

  // Surfaces
  cardSurface: 'linear-gradient(180deg, rgba(11, 31, 58, 0.95) 0%, rgba(7, 21, 43, 0.98) 100%)',
  headerSurface: 'linear-gradient(180deg, #07152B 0%, #0B1F3A 100%)',
  heroGlow: 'radial-gradient(ellipse at 50% -20%, rgba(36, 200, 245, 0.16) 0%, rgba(18, 100, 216, 0.12) 45%, rgba(7, 21, 43, 0) 75%)',
  purpleSurface: 'linear-gradient(135deg, #0B1F3A 0%, #07152B 100%)',

  aiBlue: 'linear-gradient(135deg, rgba(36, 200, 245, 0.2) 0%, rgba(11, 31, 58, 0.4) 100%)',
  emeraldGlow: 'linear-gradient(135deg, rgba(16, 185, 129, 0.25) 0%, rgba(11, 31, 58, 0.5) 100%)',
};

export const ARBINIK_SHADOWS = {
  card: '0 8px 32px rgba(4, 12, 26, 0.7)',
  cardElevated: '0 16px 44px rgba(4, 12, 26, 0.85)',
  goldGlow: '0 4px 22px rgba(36, 200, 245, 0.35)',
  goldGlowStrong: '0 6px 32px rgba(36, 200, 245, 0.6)',
  purpleGlow: '0 4px 24px rgba(18, 100, 216, 0.35)',
  soft: '0 2px 10px rgba(4, 12, 26, 0.5)',
};
