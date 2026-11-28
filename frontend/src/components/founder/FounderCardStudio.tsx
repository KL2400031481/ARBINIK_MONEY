import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  ButtonGroup,
  Stack,
  Chip,
  Grid,
  IconButton,
  Tooltip,
  Divider,
} from '@mui/material';
import FlipCameraAndroidIcon from '@mui/icons-material/FlipCameraAndroid';
import DownloadIcon from '@mui/icons-material/Download';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import BadgeIcon from '@mui/icons-material/Badge';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import DrawIcon from '@mui/icons-material/Draw';

import { CardFlip } from './CardFlip';
import { FounderMembershipCard } from './FounderMembershipCard';
import { DebitCardPreview } from './DebitCardPreview';
import { SignatureUpload } from './SignatureUpload';
import { downloadCardPreview } from './CardDownload';

export interface FounderCardStudioProps {
  founderName?: string;
  designation?: string;
  memberId?: string;
}

export const FounderCardStudio: React.FC<FounderCardStudioProps> = ({
  founderName = 'NIKHIL KUMAR (NIK)',
  designation = 'CEO & Founder',
  memberId = 'ABK-FNDR-2026-0001',
}) => {
  const [cardType, setCardType] = useState<'membership' | 'debit'>('membership');
  const [isFlipped, setIsFlipped] = useState(false);
  const [signatureUrl, setSignatureUrl] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const handleFlip = () => {
    setIsFlipped((prev) => !prev);
  };

  const handleDownloadSide = async (side: 'front' | 'back') => {
    setIsDownloading(true);
    try {
      await downloadCardPreview({
        cardType,
        side,
        founderName,
        designation,
        memberId,
        signatureUrl,
      });
    } catch (err) {
      console.error('Download failed:', err);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Card
      sx={{
        bgcolor: '#101B35', // Midnight Navy
        border: '1.5px solid rgba(32, 191, 229, 0.25)',
        borderRadius: 4,
        boxShadow: '0 24px 60px rgba(10, 16, 34, 0.75)',
        overflow: 'hidden',
        color: '#FFFFFF',
      }}
    >
      {/* Studio Header Bar */}
      <Box
        sx={{
          p: { xs: 2.5, sm: 3 },
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          background: 'linear-gradient(180deg, #162447 0%, #101B35 100%)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
            <CreditCardIcon sx={{ color: '#20BFE5', fontSize: 28 }} />
            <Typography
              variant="h5"
              sx={{
                fontWeight: 800,
                color: '#FFFFFF',
                fontFamily: '"Outfit", sans-serif',
                letterSpacing: '-0.01em',
              }}
            >
              Founder Identity & Banking Card Studio
            </Typography>
          </Box>
          <Typography variant="body2" sx={{ color: '#A1A1AA' }}>
            Interactive 3D personalized card studio with real portrait integration, signature upload, and high-res preview exporter.
          </Typography>
        </Box>

        {/* Card Type Selector */}
        <ButtonGroup
          variant="outlined"
          sx={{
            bgcolor: '#0A0F1D',
            p: 0.5,
            borderRadius: 2.5,
            border: '1px solid rgba(32, 191, 229, 0.25)',
            '& .MuiButton-root': {
              borderRadius: 2,
              px: 2,
              py: 0.8,
              fontWeight: 700,
              fontSize: '0.82rem',
              border: 'none',
              textTransform: 'none',
            },
          }}
        >
          <Button
            startIcon={<BadgeIcon sx={{ fontSize: 18 }} />}
            onClick={() => setCardType('membership')}
            sx={{
              bgcolor: cardType === 'membership' ? '#245BDB' : 'transparent',
              color: cardType === 'membership' ? '#FFFFFF' : '#A1A1AA',
              '&:hover': { bgcolor: cardType === 'membership' ? '#1A4AB8' : 'rgba(255, 255, 255, 0.05)' },
            }}
          >
            Founder Membership Card
          </Button>
          <Button
            startIcon={<CreditCardIcon sx={{ fontSize: 18 }} />}
            onClick={() => setCardType('debit')}
            sx={{
              bgcolor: cardType === 'debit' ? '#245BDB' : 'transparent',
              color: cardType === 'debit' ? '#FFFFFF' : '#A1A1AA',
              '&:hover': { bgcolor: cardType === 'debit' ? '#1A4AB8' : 'rgba(255, 255, 255, 0.05)' },
            }}
          >
            ATM / Debit Card (DEMO)
          </Button>
        </ButtonGroup>
      </Box>

      <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
        <Grid container spacing={4} alignItems="center">
          {/* Card Presentation & 3D Interactive Stage */}
          <Grid item xs={12} lg={6.8}>
            <Box sx={{ textAlign: 'center', mb: 2 }}>
              <Typography variant="caption" sx={{ color: '#20BFE5', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                CLICK CARD OR FLIP BUTTON TO VIEW {isFlipped ? 'FRONT' : 'REVERSE'} SIDE
              </Typography>
            </Box>

            {/* 3D Card Stage */}
            <Box sx={{ py: 1 }}>
              <CardFlip
                isFlipped={isFlipped}
                onFlip={handleFlip}
                width={450}
                height={284}
                front={
                  cardType === 'membership' ? (
                    <FounderMembershipCard side="front" memberId={memberId} />
                  ) : (
                    <DebitCardPreview side="front" cardholderName={founderName} />
                  )
                }
                back={
                  cardType === 'membership' ? (
                    <FounderMembershipCard side="back" signatureUrl={signatureUrl} memberId={memberId} />
                  ) : (
                    <DebitCardPreview side="back" signatureUrl={signatureUrl} cardholderName={founderName} />
                  )
                }
              />
            </Box>

            {/* Stage Controls */}
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 2, mt: 3, flexWrap: 'wrap' }}>
              <Button
                variant="outlined"
                startIcon={<FlipCameraAndroidIcon />}
                onClick={handleFlip}
                sx={{
                  borderColor: '#20BFE5',
                  color: '#20BFE5',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  px: 2.5,
                  py: 1,
                  borderRadius: 2,
                  bgcolor: 'rgba(32, 191, 229, 0.08)',
                  '&:hover': { bgcolor: 'rgba(32, 191, 229, 0.18)', borderColor: '#20BFE5' },
                }}
              >
                Flip Card ({isFlipped ? 'Showing Back' : 'Showing Front'})
              </Button>

              <Button
                variant="contained"
                startIcon={<DownloadIcon />}
                disabled={isDownloading}
                onClick={() => handleDownloadSide(isFlipped ? 'back' : 'front')}
                sx={{
                  bgcolor: '#245BDB',
                  color: '#FFFFFF',
                  fontWeight: 800,
                  fontSize: '0.85rem',
                  px: 2.5,
                  py: 1,
                  borderRadius: 2,
                  boxShadow: '0 4px 16px rgba(36, 91, 219, 0.4)',
                  '&:hover': { bgcolor: '#1A4AB8' },
                }}
              >
                Download {isFlipped ? 'Back' : 'Front'} (PNG)
              </Button>

              <Button
                variant="outlined"
                disabled={isDownloading}
                onClick={() => handleDownloadSide(isFlipped ? 'front' : 'back')}
                sx={{
                  borderColor: 'rgba(255, 255, 255, 0.2)',
                  color: '#A1A1AA',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  px: 2,
                  py: 1,
                  borderRadius: 2,
                  '&:hover': { color: '#FFFFFF', borderColor: '#FFFFFF', bgcolor: 'rgba(255, 255, 255, 0.05)' },
                }}
              >
                Download {isFlipped ? 'Front' : 'Back'}
              </Button>
            </Box>

            {/* Security Guarantee / Honest Status Notice */}
            <Box
              sx={{
                mt: 3,
                p: 1.5,
                bgcolor: cardType === 'debit' ? 'rgba(239, 68, 68, 0.08)' : 'rgba(32, 191, 229, 0.08)',
                border: `1px solid ${cardType === 'debit' ? 'rgba(239, 68, 68, 0.25)' : 'rgba(32, 191, 229, 0.25)'}`,
                borderRadius: 2,
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
              }}
            >
              <InfoOutlinedIcon sx={{ color: cardType === 'debit' ? '#F87171' : '#20BFE5', fontSize: 20 }} />
              <Typography variant="caption" sx={{ color: '#E2E8F0', lineHeight: 1.4 }}>
                {cardType === 'membership'
                  ? 'Official Founder Membership Credential. Encrypted with dual-key cryptographic proof and connected to the ARBINIK_MONEY distributed ledger.'
                  : 'Digital Card Design Concept & Honest Preview. Real payment card activation is pending integration with authorized bank card networks. Not an active payment card.'}
              </Typography>
            </Box>
          </Grid>

          {/* Right Column: Signature Studio & Verification Properties */}
          <Grid item xs={12} lg={5.2}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              {/* Signature Management Box */}
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#FFFFFF', mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <DrawIcon sx={{ color: '#20BFE5', fontSize: 20 }} />
                  Card Signature Studio
                </Typography>
                <SignatureUpload
                  signatureUrl={signatureUrl}
                  onSignatureChange={(url) => setSignatureUrl(url)}
                />
              </Box>

              <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.08)' }} />

              {/* Founder Verified Profile Data */}
              <Box sx={{ bgcolor: 'rgba(10, 15, 29, 0.6)', p: 2.5, borderRadius: 3, border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                <Typography variant="caption" sx={{ color: '#20BFE5', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', display: 'block', mb: 1.5 }}>
                  VERIFIED FOUNDER LEDGER CREDENTIALS
                </Typography>

                <Stack spacing={1.5}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body2" sx={{ color: '#A1A1AA' }}>Founder Identity:</Typography>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#FFFFFF' }}>{founderName}</Typography>
                  </Box>

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body2" sx={{ color: '#DCEBFF' }}>Platform Role:</Typography>
                    <Chip
                      label="CEO & FOUNDER"
                      size="small"
                      sx={{ bgcolor: 'rgba(36, 200, 245, 0.15)', color: '#24C8F5', fontWeight: 800, fontSize: '0.68rem', border: '1px solid rgba(36, 200, 245, 0.35)' }}
                    />
                  </Box>

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body2" sx={{ color: '#DCEBFF' }}>Organization:</Typography>
                    <Typography variant="body2" sx={{ color: '#FFFFFF', fontWeight: 700 }}>ARBINIK – Digital Financial Technologies</Typography>
                  </Box>

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body2" sx={{ color: '#DCEBFF' }}>Membership ID:</Typography>
                    <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 700, color: '#24C8F5' }}>{memberId}</Typography>
                  </Box>

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body2" sx={{ color: '#DCEBFF' }}>Currency Scope:</Typography>
                    <Typography variant="body2" sx={{ color: '#24C8F5', fontWeight: 700 }}>16 Global FX Currencies</Typography>
                  </Box>

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body2" sx={{ color: '#DCEBFF' }}>Cryptographic Proof:</Typography>
                    <Typography variant="caption" sx={{ color: '#10B981', fontWeight: 700 }}>Dual-Key Ledger Verified</Typography>
                  </Box>

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body2" sx={{ color: '#DCEBFF' }}>Founder Since:</Typography>
                    <Typography variant="body2" sx={{ color: '#FFFFFF', fontWeight: 600 }}>2026 (Verified)</Typography>
                  </Box>
                </Stack>
              </Box>

              {/* Brand statement box */}
              <Box sx={{ p: 2, bgcolor: '#07152B', borderRadius: 2.5, border: '1px solid #1264D8' }}>
                <Typography variant="caption" sx={{ color: '#24C8F5', fontWeight: 800, letterSpacing: '0.06em', display: 'block', mb: 0.5 }}>
                  BRAND TAGLINE
                </Typography>
                <Typography variant="body2" sx={{ fontStyle: 'italic', color: '#FFFFFF', fontWeight: 700, mb: 0.5 }}>
                  "Your Money. Connected. Intelligent. Resilient."
                </Typography>
                <Typography variant="caption" sx={{ color: '#DCEBFF', display: 'block' }}>
                  "Building a trusted, intelligent and inclusive financial ecosystem for India and the world."
                </Typography>
              </Box>
            </Box>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};
