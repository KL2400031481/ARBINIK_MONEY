import React from 'react';
import { Box, Typography, Stack, Chip } from '@mui/material';
import { ProfilePhoto } from './ProfilePhoto';
import ContactlessIcon from '@mui/icons-material/Contactless';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import PublicIcon from '@mui/icons-material/Public';
import arbinikLogoSrc from '../../assets/arbinik-logo.jpg';
import founderSignatureSrc from '../../assets/founder-signature.jpg';

export interface DebitCardPreviewProps {
  side: 'front' | 'back';
  signatureUrl?: string | null;
  cardholderName?: string;
}

export const DebitCardPreview: React.FC<DebitCardPreviewProps> = ({
  side,
  signatureUrl = null,
  cardholderName = 'NIKHIL KUMAR',
}) => {
  const cardStyle = {
    width: '100%',
    height: '100%',
    borderRadius: 4,
    p: { xs: 2.5, sm: 3.5 },
    bgcolor: '#0E172C', // Deep Midnight Navy
    backgroundImage: `
      radial-gradient(ellipse at 80% 20%, rgba(36, 91, 219, 0.4) 0%, transparent 55%),
      radial-gradient(ellipse at 20% 80%, rgba(86, 70, 232, 0.3) 0%, transparent 60%),
      linear-gradient(135deg, #090E1D 0%, #101B35 60%, #162B5C 100%)
    `,
    border: '1.5px solid rgba(36, 91, 219, 0.4)',
    boxShadow: '0 20px 48px rgba(9, 14, 29, 0.85), 0 0 20px rgba(36, 91, 219, 0.2)',
    position: 'relative' as const,
    overflow: 'hidden' as const,
    display: 'flex',
    flexDirection: 'column' as const,
    justifyContent: 'space-between',
    color: '#FFFFFF',
  };

  // Micro-circuit security lines background
  const securityLines = (
    <Box
      sx={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        opacity: 0.03,
        pointerEvents: 'none',
        backgroundImage: `radial-gradient(#FFFFFF 1px, transparent 1px)`,
        backgroundSize: '16px 16px',
      }}
    />
  );

  if (side === 'front') {
    return (
      <Box sx={cardStyle}>
        {securityLines}

        {/* Top Header: Brand Wordmark + DEMO Badge */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative', zIndex: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                width: 38,
                height: 38,
                borderRadius: 2,
                overflow: 'hidden',
                border: '1.5px solid rgba(255, 255, 255, 0.2)',
                boxShadow: '0 0 10px rgba(36, 91, 219, 0.4)',
                bgcolor: '#090E1D',
                flexShrink: 0,
              }}
            >
              <Box
                component="img"
                src={arbinikLogoSrc}
                alt="ARBINIK Logo"
                sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </Box>
            <Box>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 900,
                  fontSize: { xs: '0.95rem', sm: '1.15rem' },
                  letterSpacing: '0.04em',
                  color: '#FFFFFF',
                  lineHeight: 1.1,
                  fontFamily: '"Outfit", sans-serif',
                }}
              >
                ARBINIK<span style={{ color: '#20BFE5' }}>_MONEY</span>
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: 'rgba(255, 255, 255, 0.65)',
                  fontSize: '0.62rem',
                  letterSpacing: '0.12em',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                }}
              >
                PLATINUM DEBIT PREVIEW
              </Typography>
            </Box>
          </Box>

          {/* Honest DEMO Badge */}
          <Chip
            icon={<WarningAmberIcon sx={{ fontSize: '12px !important', color: '#F87171' }} />}
            label="DEMO PREVIEW"
            size="small"
            sx={{
              bgcolor: 'rgba(239, 68, 68, 0.15)',
              color: '#F87171',
              border: '1px solid rgba(239, 68, 68, 0.4)',
              fontWeight: 800,
              fontSize: '0.65rem',
              letterSpacing: '0.06em',
            }}
          />
        </Box>

        {/* Middle: EMV Chip + Contactless Waves */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5, my: 'auto', position: 'relative', zIndex: 1 }}>
          {/* Realistic EMV Metallic Gold Chip */}
          <Box
            sx={{
              width: 52,
              height: 40,
              borderRadius: 1.8,
              background: 'linear-gradient(135deg, #FFE27A 0%, #D4AF37 50%, #9B761E 100%)',
              border: '1px solid rgba(0, 0, 0, 0.35)',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.4), inset 0 0 4px rgba(255, 255, 255, 0.4)',
              position: 'relative',
              overflow: 'hidden',
              flexShrink: 0,
            }}
          >
            {/* Chip Circuit Dividers */}
            <Box sx={{ position: 'absolute', top: '50%', left: 0, right: 0, height: '1px', bgcolor: 'rgba(0, 0, 0, 0.35)' }} />
            <Box sx={{ position: 'absolute', top: 0, bottom: 0, left: '50%', width: '1px', bgcolor: 'rgba(0, 0, 0, 0.35)' }} />
            <Box sx={{ position: 'absolute', top: '25%', left: '25%', right: '25%', bottom: '25%', border: '1px solid rgba(0, 0, 0, 0.25)', borderRadius: 0.5 }} />
          </Box>

          {/* Contactless waves */}
          <ContactlessIcon sx={{ fontSize: 26, color: 'rgba(255, 255, 255, 0.75)', transform: 'rotate(90deg)' }} />

          {/* Masked Card Number */}
          <Typography
            sx={{
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: { xs: '1.05rem', sm: '1.25rem' },
              fontWeight: 700,
              letterSpacing: '0.12em',
              color: '#FFFFFF',
              textShadow: '0 2px 4px rgba(0, 0, 0, 0.5)',
              ml: 'auto',
            }}
          >
            •••• 2026
          </Typography>
        </Box>

        {/* Global Multi-Currency Connectivity Strip */}
        <Box sx={{ my: 0.5, p: 0.7, bgcolor: 'rgba(36, 91, 219, 0.2)', borderRadius: 1.5, border: '1px solid rgba(36, 200, 245, 0.25)' }}>
          <Typography variant="caption" sx={{ color: '#24C8F5', fontWeight: 800, fontSize: '0.58rem', letterSpacing: '0.04em', display: 'block' }}>
            🌍 ALL-CURRENCY CONNECTIVITY • 16 WORLD FX CURRENCIES
          </Typography>
          <Typography variant="caption" sx={{ color: '#DCEBFF', fontSize: '0.52rem', fontWeight: 600, display: 'block' }}>
            Multi-country international acceptance across ARBINIK connected banking networks
          </Typography>
        </Box>

        {/* Bottom: Cardholder Name, Valid Thru, Network Branding */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', position: 'relative', zIndex: 1 }}>
          <Box>
            <Typography
              variant="caption"
              sx={{
                color: 'rgba(255, 255, 255, 0.5)',
                fontSize: '0.62rem',
                letterSpacing: '0.1em',
                fontWeight: 700,
                textTransform: 'uppercase',
                display: 'block',
                mb: 0.2,
              }}
            >
              CARDHOLDER
            </Typography>
            <Typography
              variant="subtitle1"
              sx={{
                fontWeight: 800,
                color: '#FFFFFF',
                fontFamily: '"Outfit", sans-serif',
                fontSize: { xs: '0.95rem', sm: '1.15rem' },
                lineHeight: 1.1,
                letterSpacing: '0.04em',
              }}
            >
              {cardholderName}
            </Typography>
          </Box>

          <Box sx={{ textAlign: 'center', px: 1 }}>
            <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: '0.58rem', display: 'block', fontWeight: 600 }}>
              VALID THRU
            </Typography>
            <Typography variant="body2" sx={{ fontFamily: '"JetBrains Mono", monospace', fontWeight: 700, color: '#FFFFFF', fontSize: '0.85rem' }}>
              12/30
            </Typography>
          </Box>

          {/* RuPay / Global Network Branding */}
          <Box sx={{ textAlign: 'right' }}>
            <Typography
              sx={{
                fontFamily: '"Outfit", sans-serif',
                fontWeight: 900,
                fontSize: '1.25rem',
                letterSpacing: '0.02em',
                color: '#FFFFFF',
                lineHeight: 1,
              }}
            >
              RuPay
            </Typography>
            <Typography variant="caption" sx={{ color: '#20BFE5', fontSize: '0.6rem', fontWeight: 800, letterSpacing: '0.08em', display: 'block' }}>
              GLOBAL
            </Typography>
          </Box>
        </Box>
      </Box>
    );
  }

  // BACK SIDE OF DEBIT CARD PREVIEW
  return (
    <Box sx={{ ...cardStyle, p: 0, justifyContent: 'flex-start' }}>
      {securityLines}

      {/* Dark Magnetic Stripe Across Top */}
      <Box
        sx={{
          width: '100%',
          height: 48,
          bgcolor: '#05070D',
          mt: 2.5,
          borderTop: '1px solid rgba(255, 255, 255, 0.05)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
          boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.8)',
        }}
      />

      {/* Body Area with Padding */}
      <Box sx={{ p: { xs: 2, sm: 2.5 }, display: 'flex', flexDirection: 'column', flexGrow: 1, justifyContent: 'space-between', position: 'relative', zIndex: 1 }}>
        {/* Row: Founder Photograph + Signature Strip + CVV */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 0.5 }}>
          {/* Founder Photograph Portrait */}
          <Box sx={{ flexShrink: 0 }}>
            <ProfilePhoto
              variant="card"
              width={76}
              height={94}
              borderRadius={2}
              borderColor="#245BDB"
            />
          </Box>

          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.55)', fontSize: '0.6rem', fontWeight: 700, letterSpacing: '0.05em', display: 'block', mb: 0.3 }}>
              AUTHORIZED SIGNATURE • NOT TRANSFERABLE
            </Typography>

            {/* Signature White Strip + Masked CVV */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box
                sx={{
                  flexGrow: 1,
                  height: 38,
                  bgcolor: '#FFFFFF',
                  borderRadius: 1,
                  px: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  border: '1px solid rgba(0, 0, 0, 0.1)',
                }}
              >
                {signatureUrl ? (
                  <Box
                    component="img"
                    src={signatureUrl}
                    alt="Founder Signature"
                    sx={{ maxHeight: 32, maxWidth: '100%', objectFit: 'contain' }}
                  />
                ) : (
                  <Box
                    component="img"
                    src={founderSignatureSrc}
                    alt="Official CEO Signature"
                    sx={{
                      width: 140,
                      height: 140,
                      objectFit: 'contain',
                      transform: 'rotate(-90deg) scale(1.15)',
                      mixBlendMode: 'multiply',
                      filter: 'contrast(180%) brightness(105%)',
                      userSelect: 'none',
                      pointerEvents: 'none',
                    }}
                  />
                )}
              </Box>

              {/* Masked CVV box */}
              <Box
                sx={{
                  width: 50,
                  height: 38,
                  bgcolor: 'rgba(255, 255, 255, 0.12)',
                  borderRadius: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  flexShrink: 0,
                }}
              >
                <Typography sx={{ fontFamily: 'monospace', fontWeight: 800, fontSize: '0.9rem', color: '#FFFFFF', letterSpacing: '0.1em' }}>
                  •••
                </Typography>
              </Box>
            </Box>

            <Typography variant="caption" sx={{ color: '#20BFE5', fontWeight: 700, fontSize: '0.65rem', display: 'block', mt: 0.5 }}>
              FOUNDER: {cardholderName}
            </Typography>
          </Box>
        </Box>

        {/* Disclaimer Notice: Explicit DEMO Design Preview Notice */}
        <Box sx={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', pt: 1 }}>
          <Typography variant="caption" sx={{ color: 'rgba(248, 113, 113, 0.9)', fontSize: '0.62rem', fontWeight: 700, display: 'block', lineHeight: 1.3 }}>
            DEMO PREVIEW ONLY: This is a digital card design concept. No real payment card is issued or activated.
          </Typography>
          <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.45)', fontSize: '0.58rem', display: 'block', mt: 0.3 }}>
            24/7 Concierge Support: 1800-ARBINIK-PAY • support@arbinik.com • www.arbinik.com
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};
