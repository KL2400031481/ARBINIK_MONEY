import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  TextField,
  Button,
  Grid,
  CircularProgress,
  Alert,
} from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import { useNavigate } from 'react-router-dom';
import { globalPayApi, RecipientLookupResponse } from '../../api/globalPayApi';

export const WalletTransferPage: React.FC = () => {
  const navigate = useNavigate();
  const [walletNumber, setWalletNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [recipient, setRecipient] = useState<RecipientLookupResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletNumber.trim()) return;

    setLoading(true);
    setErrorMsg(null);
    setRecipient(null);

    try {
      const data = await globalPayApi.lookupRecipient(walletNumber.trim().toUpperCase());
      setRecipient(data);
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setErrorMsg(axiosErr.response?.data?.message || 'Wallet not found with this number');
    } finally {
      setLoading(false);
    }
  };

  const handleProceed = () => {
    if (recipient) {
      navigate('/global-pay/send', {
        state: { destWalletNumber: recipient.walletNumber },
      });
    }
  };

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, color: '#F8FAFC', fontFamily: '"Outfit", sans-serif', letterSpacing: '-0.02em' }}>
          Wallet Number Transfer
        </Typography>
        <Typography variant="body2" sx={{ color: '#94A3B8' }}>
          Instantly verify and send funds directly to any ARBINIK wallet identifier worldwide.
        </Typography>
      </Box>

      <Grid container spacing={3.5} justifyContent="center">
        <Grid item xs={12} md={7}>
          <Card sx={{ bgcolor: '#142B49', border: '1px solid #263B55', borderRadius: 4, p: { xs: 3, sm: 4 } }}>
            <form onSubmit={handleLookup}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
                <AccountBalanceWalletIcon sx={{ color: '#60A5FA', fontSize: 28 }} />
                <Typography variant="h6" sx={{ fontWeight: 800, color: '#F8FAFC', fontFamily: '"Outfit", sans-serif' }}>
                  Verify Recipient Wallet
                </Typography>
              </Box>

              {errorMsg && (
                <Alert severity="error" sx={{ mb: 2.5, bgcolor: 'rgba(239, 68, 68, 0.1)', color: '#F87171', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
                  {errorMsg}
                </Alert>
              )}

              <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 600, display: 'block', mb: 1 }}>
                RECIPIENT WALLET NUMBER
              </Typography>
              <TextField
                fullWidth
                size="medium"
                placeholder="e.g. ARB-W-USD-TEST001 or ARB-W-INR-TEST001"
                value={walletNumber}
                onChange={(e) => {
                  setWalletNumber(e.target.value.toUpperCase());
                  setRecipient(null);
                }}
                sx={{
                  mb: 3,
                  '& .MuiOutlinedInput-root': {
                    bgcolor: '#080F1C',
                    color: '#F8FAFC',
                    fontFamily: 'monospace',
                    fontSize: '1.1rem',
                    '& fieldset': { borderColor: '#263B55' },
                    '&:hover fieldset': { borderColor: '#60A5FA' },
                    '&.Mui-focused fieldset': { borderColor: '#60A5FA' },
                  },
                }}
              />

              <Button
                fullWidth
                size="large"
                type="submit"
                variant="contained"
                disabled={loading || !walletNumber.trim()}
                sx={{
                  bgcolor: '#60A5FA',
                  color: '#080F1C',
                  fontWeight: 800,
                  py: 1.3,
                  '&:hover': { bgcolor: '#3B82F6' },
                }}
              >
                {loading ? <CircularProgress size={24} sx={{ color: '#080F1C' }} /> : 'Verify Wallet ID'}
              </Button>
            </form>

            {recipient && (
              <Box
                sx={{
                  mt: 3.5,
                  p: 3,
                  borderRadius: 3,
                  bgcolor: 'rgba(34, 197, 94, 0.08)',
                  border: '1px solid rgba(34, 197, 94, 0.3)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2,
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <CheckCircleOutlineIcon sx={{ color: '#22C55E', fontSize: 32 }} />
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#F8FAFC' }}>
                      {recipient.recipientName}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#94A3B8', fontFamily: 'monospace' }}>
                      {recipient.walletNumber} • {recipient.country}
                    </Typography>
                  </Box>
                </Box>

                <Button
                  fullWidth
                  variant="contained"
                  endIcon={<ArrowForwardIcon />}
                  onClick={handleProceed}
                  sx={{
                    bgcolor: '#22C55E',
                    color: '#080F1C',
                    fontWeight: 800,
                    py: 1.2,
                    '&:hover': { bgcolor: '#16A34A' },
                  }}
                >
                  Proceed to Send Funds ({recipient.currency})
                </Button>
              </Box>
            )}
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};
