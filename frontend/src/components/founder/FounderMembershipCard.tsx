import React from 'react';
import { Box, Typography, Stack, Chip } from '@mui/material';
import { QRCodeSVG } from 'qrcode.react';
import { ProfilePhoto } from './ProfilePhoto';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import SecurityIcon from '@mui/icons-material/Security';
import PublicIcon from '@mui/icons-material/Public';
import arbinikLogoSrc from '../../assets/arbinik-logo.jpg';
import founderSignatureSrc from '../../assets/founder-signature.jpg';

export interface FounderMembershipCardProps {
  side: 'front' | 'back';
  signatureUrl?: string | null;
  memberId?: string;
}

export const FounderMembershipCard: React.FC<FounderMembershipCardProps> = ({
  side,
  signatureUrl = null,
  memberId = 'ABK-FNDR-2026-0001',
}) => {
  const cardStyle = {
    width: '100%',
    height: '100%',
    borderRadius: 4,
    p: { xs: 2.5, sm: 3.5 },
    bgcolor: '#101B35', // Midnight Navy
    backgroundImage: `
      radial-gradient(ellipse at 85% 15%, rgba(36, 91, 219, 0.45) 0%, transparent 60%),
      radial-gradient(ellipse at 15% 90%, rgba(32, 191, 229, 0.2) 0%, transparent 50%),
      linear-gradient(135deg, #0A1022 0%, #101B35 55%, #1A3268 100%)
    `,
    border: '1.5px solid rgba(32, 191, 229, 0.35)',
    boxShadow: '0 20px 48px rgba(10, 16, 34, 0.8), 0 0 24px rgba(32, 191, 229, 0.15)',
    position: 'relative' as const,
    overflow: 'hidden' as const,
    display: 'flex',
    flexDirection: 'column' as const,
    justifyContent: 'space-between',
    color: '#FFFFFF',
  };

  // Subtle security micro-pattern overlay
  const patternOverlay = (
    <Box
      sx={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        opacity: 0.04,
        pointerEvents: 'none',
        backgroundImage: `radial-gradient(#20BFE5 1px, transparent 1px)`,
        backgroundSize: '12px 12px',
      }}
    />
  );

  if (side === 'front') {
    return (
      <Box sx={cardStyle}>
        {patternOverlay}

        {/* Top Bar: Brand Logo & Membership Category */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', position: 'relative', zIndex: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                width: 42,
                height: 42,
                borderRadius: 2,
                overflow: 'hidden',
                border: '1.5px solid #20BFE5',
                boxShadow: '0 0 12px rgba(32, 191, 229, 0.35)',
                bgcolor: '#0A0F1D',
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
                  fontSize: { xs: '1rem', sm: '1.2rem' },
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
                  color: '#20BFE5',
                  fontSize: '0.65rem',
                  letterSpacing: '0.14em',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  display: 'block',
                }}
              >
                FOUNDER MEMBERSHIP
              </Typography>
            </Box>
          </Box>

          <Chip
            icon={<VerifiedUserIcon sx={{ fontSize: '13px !important', color: '#20BFE5' }} />}
            label="TIER 1"
            size="small"
            sx={{
              bgcolor: 'rgba(32, 191, 229, 0.15)',
              color: '#20BFE5',
              border: '1px solid rgba(32, 191, 229, 0.4)',
              fontWeight: 800,
              fontSize: '0.7rem',
              letterSpacing: '0.08em',
            }}
          />
        </Box>

        {/* Center: Cryptographic Ledger Key Badge & Identifier */}
        <Box sx={{ my: 'auto', position: 'relative', zIndex: 1 }}>
          <Typography
            variant="caption"
            sx={{
              color: 'rgba(255, 255, 255, 0.6)',
              fontSize: '0.65rem',
              letterSpacing: '0.12em',
              fontWeight: 700,
              textTransform: 'uppercase',
              display: 'block',
              mb: 0.3,
            }}
          >
            MEMBERSHIP IDENTIFIER
          </Typography>
          <Typography
            variant="h5"
            sx={{
              fontFamily: '"JetBrains Mono", monospace',
              fontWeight: 800,
              color: '#20BFE5',
              letterSpacing: '0.06em',
              fontSize: { xs: '1.05rem', sm: '1.25rem' },
              textShadow: '0 0 12px rgba(32, 191, 229, 0.3)',
            }}
          >
            {memberId}
          </Typography>

          {/* Global Multi-Currency Connectivity Notice */}
          <Box sx={{ mt: 1, p: 0.8, bgcolor: 'rgba(36, 200, 245, 0.08)', borderRadius: 1.5, border: '1px solid rgba(36, 200, 245, 0.25)' }}>
            <Typography variant="caption" sx={{ color: '#24C8F5', fontWeight: 800, fontSize: '0.6rem', letterSpacing: '0.04em', display: 'block' }}>
              🌍 GLOBAL MULTI-CURRENCY VALIDITY
            </Typography>
            <Typography variant="caption" sx={{ color: '#DCEBFF', fontSize: '0.55rem', fontWeight: 600, display: 'block' }}>
              Valid for all 16 connected currencies in ARBINIK_MONEY across globally connected regions
            </Typography>
          </Box>
        </Box>

        {/* Bottom Bar: Founder Name & Designation */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', position: 'relative', zIndex: 1 }}>
          <Box>
            <Typography
              variant="caption"
              sx={{
                color: 'rgba(255, 255, 255, 0.55)',
                fontSize: '0.65rem',
                letterSpacing: '0.1em',
                fontWeight: 700,
                textTransform: 'uppercase',
                display: 'block',
                mb: 0.2,
              }}
            >
              EXECUTIVE FOUNDER
            </Typography>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 800,
                color: '#FFFFFF',
                fontSize: { xs: '1.1rem', sm: '1.3rem' },
                fontFamily: '"Outfit", sans-serif',
                letterSpacing: '0.02em',
                lineHeight: 1.1,
              }}
            >
              NIKHIL KUMAR (NIK)
            </Typography>
            <Typography
              variant="caption"
              sx={{
                color: '#20BFE5',
                fontWeight: 700,
                fontSize: '0.75rem',
                letterSpacing: '0.06em',
              }}
            >
              CEO & FOUNDER • ARBINIK_MONEY
            </Typography>
          </Box>

          <Box sx={{ textAlign: 'right' }}>
            <Typography
              variant="caption"
              sx={{
                color: 'rgba(255, 255, 255, 0.5)',
                fontSize: '0.6rem',
                display: 'block',
                fontWeight: 600,
              }}
            >
              ISSUED: 2026
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.2 }}>
              <SecurityIcon sx={{ fontSize: 13, color: '#20BFE5' }} />
              <Typography variant="caption" sx={{ color: '#FFFFFF', fontSize: '0.65rem', fontWeight: 700 }}>
                DUAL-KEY VERIFIED
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>
    );
  }

  // BACK SIDE OF FOUNDER MEMBERSHIP CARD
  return (
    <Box sx={cardStyle}>
      {patternOverlay}

      {/* Top Banner */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', pb: 1, position: 'relative', zIndex: 1 }}>
        <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.65)', fontWeight: 700, fontSize: '0.7rem', letterSpacing: '0.06em' }}>
          ARBINIK_MONEY EXECUTIVE VERIFICATION
        </Typography>
        <Typography variant="caption" sx={{ color: '#20BFE5', fontWeight: 800, fontSize: '0.7rem', letterSpacing: '0.08em' }}>
          OFFICIAL FOUNDER
        </Typography>
      </Box>

      {/* Center Body: Original Photograph + Signature + QR Code */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, my: 'auto', position: 'relative', zIndex: 1 }}>
        {/* Original Founder Photograph Portrait */}
        <Box sx={{ flexShrink: 0 }}>
          <ProfilePhoto
            variant="card"
            width={84}
            height={104}
            borderRadius={2.5}
            borderColor="#20BFE5"
          />
        </Box>

        {/* Center Details & Signature */}
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#FFFFFF', fontSize: '0.9rem', lineHeight: 1.1 }}>
            NIKHIL KUMAR (NIK)
          </Typography>
          <Typography variant="caption" sx={{ color: '#20BFE5', fontWeight: 700, fontSize: '0.7rem', display: 'block', mb: 1 }}>
            CEO & FOUNDER • ARBINIK_MONEY
          </Typography>

          {/* Signature Strip */}
          <Box sx={{ mb: 0.5 }}>
            <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: '0.6rem', fontWeight: 700, letterSpacing: '0.05em', display: 'block', mb: 0.3 }}>
              AUTHORIZED CEO SIGNATURE
            </Typography>
            <Box
              sx={{
                height: 38,
                bgcolor: '#FFFFFF',
                borderRadius: 1.2,
                px: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                border: '1px solid rgba(32, 191, 229, 0.3)',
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
          </Box>
        </Box>

        {/* Verification QR Code */}
        <Box
          sx={{
            flexShrink: 0,
            p: 0.8,
            bgcolor: 'rgba(255, 255, 255, 0.08)',
            border: '1px solid rgba(32, 191, 229, 0.4)',
            borderRadius: 2,
            textAlign: 'center',
          }}
        >
          <QRCodeSVG
            value={`https://arbinik.com/verify/founder/nikhil-kumar?ref=${memberId}`}
            size={52}
            bgColor="transparent"
            fgColor="#FFFFFF"
            level="M"
          />
          <Typography variant="caption" sx={{ color: '#20BFE5', fontSize: '0.55rem', fontWeight: 800, display: 'block', mt: 0.3 }}>
            VERIFY
          </Typography>
        </Box>
      </Box>

      {/* Bottom Footer: Official Support Details */}
      <Box sx={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', pt: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative', zIndex: 1 }}>
        <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: '0.62rem' }}>
          Portal: www.arbinik.com • Desk: 1800-ARBINIK-PAY
        </Typography>
        <Typography variant="caption" sx={{ color: '#20BFE5', fontSize: '0.62rem', fontWeight: 700 }}>
          LEDGER PROOF: ACTIVE
        </Typography>
      </Box>
    </Box>
  );
};
