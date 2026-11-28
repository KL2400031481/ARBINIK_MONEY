import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Grid,
} from '@mui/material';
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner';
import SendIcon from '@mui/icons-material/Send';
import QrCode2Icon from '@mui/icons-material/QrCode2';
import { useNavigate } from 'react-router-dom';
import { QRCodeScannerModal } from '../../components/globalpay/QRCodeScannerModal';
import { QRResolveResponse } from '../../api/globalPayApi';

export const ScanAndPayPage: React.FC = () => {
  const navigate = useNavigate();
  const [scannerOpen, setScannerOpen] = useState(false);

  const handleWalletResolved = (resolved: QRResolveResponse) => {
    if (resolved.walletNumber) {
      navigate('/global-pay/send', {
        state: { destWalletNumber: resolved.walletNumber },
      });
    }
  };

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, color: '#F8FAFC', fontFamily: '"Outfit", sans-serif', letterSpacing: '-0.02em' }}>
          Scan & Pay
        </Typography>
        <Typography variant="body2" sx={{ color: '#94A3B8' }}>
          Scan any ARBINIK recipient QR code to automatically identify the destination wallet, currency, and country for instant settlement.
        </Typography>
      </Box>

      <Grid container spacing={3.5} justifyContent="center">
        <Grid item xs={12} md={8}>
          <Card
            sx={{
              bgcolor: '#142B49',
              border: '1px solid #263B55',
              borderRadius: 4,
              p: { xs: 3, sm: 5 },
              textAlign: 'center',
              boxShadow: '0 12px 40px rgba(0, 0, 0, 0.45)',
            }}
          >
            <Box
              sx={{
                width: 90,
                height: 90,
                borderRadius: '50%',
                bgcolor: 'rgba(16, 185, 129, 0.12)',
                border: '2px solid rgba(16, 185, 129, 0.3)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#10B981',
                mb: 3,
              }}
            >
              <QrCodeScannerIcon sx={{ fontSize: 44 }} />
            </Box>

            <Typography variant="h5" sx={{ fontWeight: 800, color: '#F8FAFC', mb: 1, fontFamily: '"Outfit", sans-serif' }}>
              Scan Recipient Payment QR
            </Typography>
            <Typography variant="body2" sx={{ color: '#94A3B8', maxWidth: 480, mx: 'auto', mb: 4, lineHeight: 1.6 }}>
              Supports all ARBINIK wallet payment QR formats across INR, USD, GBP, and EUR. Decodes wallet ID, owner name, and currency in real-time.
            </Typography>

            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                size="large"
                startIcon={<QrCodeScannerIcon />}
                onClick={() => setScannerOpen(true)}
                sx={{
                  bgcolor: '#10B981',
                  color: '#080F1C',
                  fontWeight: 800,
                  px: 4,
                  py: 1.4,
                  fontSize: '1rem',
                  boxShadow: '0 4px 18px rgba(16, 185, 129, 0.35)',
                  '&:hover': { bgcolor: '#059669' },
                }}
              >
                Launch QR Scanner
              </Button>

              <Button
                variant="outlined"
                size="large"
                startIcon={<SendIcon />}
                onClick={() => navigate('/global-pay/send')}
                sx={{
                  color: '#60A5FA',
                  borderColor: '#263B55',
                  fontWeight: 700,
                  px: 3,
                  '&:hover': { borderColor: '#60A5FA', bgcolor: 'rgba(96, 165, 250, 0.08)' },
                }}
              >
                Enter Wallet Manually
              </Button>
            </Box>
          </Card>
        </Grid>
      </Grid>

      <QRCodeScannerModal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onWalletResolved={handleWalletResolved}
      />
    </Box>
  );
};
