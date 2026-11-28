import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  TextField,
  MenuItem,
  Button,
  IconButton,
  CircularProgress,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  InputAdornment,
} from '@mui/material';
import CalculateIcon from '@mui/icons-material/Calculate';
import SwapVertIcon from '@mui/icons-material/SwapVert';
import RefreshIcon from '@mui/icons-material/Refresh';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import SendIcon from '@mui/icons-material/Send';
import { useNavigate } from 'react-router-dom';
import { globalPayApi, AllCurrencyRatesResponse } from '../../api/globalPayApi';
import { useNotification } from '../../context/NotificationContext';

export const AllCurrencyConverterPage: React.FC = () => {
  const navigate = useNavigate();
  const { showError } = useNotification();

  const [fromCurrency, setFromCurrency] = useState('USD');
  const [toCurrency, setToCurrency] = useState('INR');
  const [amountStr, setAmountStr] = useState('100');
  const [ratesData, setRatesData] = useState<AllCurrencyRatesResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchRates = async () => {
    setLoading(true);
    try {
      const data = await globalPayApi.getConverterMatrix();
      setRatesData(data);
    } catch {
      showError('Failed to fetch real-time exchange rates');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRates();
  }, []);

  const handleSwap = () => {
    const temp = fromCurrency;
    setFromCurrency(toCurrency);
    setToCurrency(temp);
  };

  const currenciesList = [
    { code: 'INR', name: 'Indian Rupee', flag: '🇮🇳', symbol: '₹' },
    { code: 'USD', name: 'US Dollar', flag: '🇺🇸', symbol: '$' },
    { code: 'GBP', name: 'British Pound', flag: '🇬🇧', symbol: '£' },
    { code: 'EUR', name: 'Euro', flag: '🇪🇺', symbol: '€' },
  ];

  // Calculate conversion from matrix
  const currentRate = ratesData?.ratesMatrix?.[fromCurrency]?.[toCurrency] || 1;
  const numAmount = parseFloat(amountStr) || 0;
  const convertedAmount = numAmount * currentRate;

  const fromSymbol = currenciesList.find((c) => c.code === fromCurrency)?.symbol || '';
  const toSymbol = currenciesList.find((c) => c.code === toCurrency)?.symbol || '';

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
            <CalculateIcon sx={{ color: '#A78BFA', fontSize: 32 }} />
            <Typography variant="h4" sx={{ fontWeight: 800, color: '#F8FAFC', fontFamily: '"Outfit", sans-serif', letterSpacing: '-0.02em' }}>
              All Currency Converter
            </Typography>
            <Chip
              label="INDICATIVE CALCULATOR"
              size="small"
              sx={{
                bgcolor: 'rgba(167, 139, 250, 0.15)',
                color: '#A78BFA',
                fontWeight: 800,
                fontSize: '0.7rem',
                border: '1px solid rgba(167, 139, 250, 0.3)',
              }}
            />
          </Box>
          <Typography variant="body2" sx={{ color: '#94A3B8' }}>
            Unified real-time exchange rate calculator across INR, USD, GBP, and EUR based on authoritative central bank feeds.
          </Typography>
        </Box>

        <Button
          startIcon={<RefreshIcon />}
          onClick={fetchRates}
          variant="outlined"
          sx={{
            borderColor: '#263B55',
            color: '#60A5FA',
            '&:hover': { borderColor: '#60A5FA', bgcolor: 'rgba(96, 165, 250, 0.08)' },
          }}
        >
          Refresh Rates
        </Button>
      </Box>

      {/* NOTICE: INDICATIVE ONLY */}
      <Box
        sx={{
          p: 2,
          mb: 4,
          borderRadius: 2.5,
          bgcolor: 'rgba(96, 165, 250, 0.08)',
          border: '1px solid rgba(96, 165, 250, 0.25)',
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
        }}
      >
        <InfoOutlinedIcon sx={{ color: '#60A5FA', fontSize: 22 }} />
        <Typography variant="caption" sx={{ color: '#94A3B8', lineHeight: 1.5 }}>
          <strong style={{ color: '#F8FAFC' }}>Indicative Calculation:</strong> This calculator provides real-time conversions for estimation and planning purposes. It does not execute transfers. To send money directly with locked conversion quotes, use{' '}
          <strong
            style={{ color: '#60A5FA', cursor: 'pointer', textDecoration: 'underline' }}
            onClick={() => navigate('/global-pay/send')}
          >
            Send Globally
          </strong>.
        </Typography>
      </Box>

      <Grid container spacing={4}>
        {/* INTERACTIVE CONVERTER CARD */}
        <Grid item xs={12} md={6}>
          <Card sx={{ bgcolor: '#142B49', border: '1px solid #263B55', borderRadius: 4, p: { xs: 2.5, sm: 3.5 } }}>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#F8FAFC', mb: 3, fontFamily: '"Outfit", sans-serif' }}>
              Convert Across Currencies
            </Typography>

            {/* AMOUNT INPUT */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', mb: 1 }}>
                YOU SEND
              </Typography>
              <TextField
                fullWidth
                size="medium"
                type="number"
                value={amountStr}
                onChange={(e) => setAmountStr(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Typography sx={{ color: '#60A5FA', fontWeight: 800 }}>
                        {fromSymbol}
                      </Typography>
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    bgcolor: '#080F1C',
                    color: '#F8FAFC',
                    fontSize: '1.25rem',
                    fontWeight: 700,
                    '& fieldset': { borderColor: '#263B55' },
                    '&:hover fieldset': { borderColor: '#60A5FA' },
                    '&.Mui-focused fieldset': { borderColor: '#60A5FA' },
                  },
                }}
              />
            </Box>

            {/* CURRENCY SELECTORS & SWAP BUTTON */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
              <Box sx={{ flex: 1 }}>
                <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 700, display: 'block', mb: 0.8 }}>
                  FROM
                </Typography>
                <TextField
                  select
                  fullWidth
                  size="small"
                  value={fromCurrency}
                  onChange={(e) => setFromCurrency(e.target.value)}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      bgcolor: '#080F1C',
                      color: '#F8FAFC',
                      '& fieldset': { borderColor: '#263B55' },
                      '&:hover fieldset': { borderColor: '#60A5FA' },
                    },
                  }}
                >
                  {currenciesList.map((c) => (
                    <MenuItem key={c.code} value={c.code}>
                      {c.flag} {c.code} — {c.name}
                    </MenuItem>
                  ))}
                </TextField>
              </Box>

              <IconButton
                onClick={handleSwap}
                sx={{
                  mt: 2.5,
                  bgcolor: '#080F1C',
                  border: '1px solid #263B55',
                  color: '#60A5FA',
                  '&:hover': { bgcolor: 'rgba(96, 165, 250, 0.15)' },
                }}
              >
                <SwapVertIcon />
              </IconButton>

              <Box sx={{ flex: 1 }}>
                <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 700, display: 'block', mb: 0.8 }}>
                  TO
                </Typography>
                <TextField
                  select
                  fullWidth
                  size="small"
                  value={toCurrency}
                  onChange={(e) => setToCurrency(e.target.value)}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      bgcolor: '#080F1C',
                      color: '#F8FAFC',
                      '& fieldset': { borderColor: '#263B55' },
                      '&:hover fieldset': { borderColor: '#60A5FA' },
                    },
                  }}
                >
                  {currenciesList.map((c) => (
                    <MenuItem key={c.code} value={c.code}>
                      {c.flag} {c.code} — {c.name}
                    </MenuItem>
                  ))}
                </TextField>
              </Box>
            </Box>

            {/* CONVERSION RESULT BOX */}
            <Box
              sx={{
                p: 3,
                borderRadius: 3,
                bgcolor: '#080F1C',
                border: '1px solid #263B55',
                textAlign: 'center',
                mb: 3,
              }}
            >
              <Typography variant="caption" sx={{ color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                ESTIMATED RECIPIENT AMOUNT
              </Typography>
              <Typography variant="h3" sx={{ fontWeight: 800, color: '#10B981', fontFamily: '"Outfit", sans-serif', my: 1 }}>
                {toSymbol} {convertedAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </Typography>
              <Typography variant="body2" sx={{ color: '#F59E0B', fontWeight: 600 }}>
                1 {fromCurrency} = {currentRate} {toCurrency}
              </Typography>
            </Box>

            {/* RATE METADATA & ACTIONS */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                Rate Source: {ratesData?.rateSource || 'Central Bank Feed'}
              </Typography>
              <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                Transfer Fee: ₹0.00
              </Typography>
            </Box>

            <Button
              fullWidth
              size="large"
              variant="contained"
              startIcon={<SendIcon />}
              onClick={() => navigate('/global-pay/send')}
              sx={{
                bgcolor: '#60A5FA',
                color: '#080F1C',
                fontWeight: 800,
                py: 1.3,
                boxShadow: '0 4px 18px rgba(96, 165, 250, 0.35)',
                '&:hover': { bgcolor: '#3B82F6' },
              }}
            >
              Send This Amount Now
            </Button>
          </Card>
        </Grid>

        {/* 4-CURRENCY EXCHANGE RATE MATRIX */}
        <Grid item xs={12} md={6}>
          <Card sx={{ bgcolor: '#142B49', border: '1px solid #263B55', borderRadius: 4, p: { xs: 2.5, sm: 3.5 } }}>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#F8FAFC', mb: 1, fontFamily: '"Outfit", sans-serif' }}>
              Live 4-Currency Exchange Matrix
            </Typography>
            <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block', mb: 3 }}>
              Cross-rates across all 16 currency combinations with real-time Banker's rounding.
            </Typography>

            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                <CircularProgress sx={{ color: '#60A5FA' }} />
              </Box>
            ) : (
              <TableContainer component={Paper} sx={{ bgcolor: '#080F1C', border: '1px solid #263B55', borderRadius: 2.5 }}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'rgba(255, 255, 255, 0.04)' }}>
                      <TableCell sx={{ color: '#94A3B8', fontWeight: 800 }}>Base \ Target</TableCell>
                      <TableCell sx={{ color: '#60A5FA', fontWeight: 800 }} align="right">INR (₹)</TableCell>
                      <TableCell sx={{ color: '#10B981', fontWeight: 800 }} align="right">USD ($)</TableCell>
                      <TableCell sx={{ color: '#F59E0B', fontWeight: 800 }} align="right">GBP (£)</TableCell>
                      <TableCell sx={{ color: '#A78BFA', fontWeight: 800 }} align="right">EUR (€)</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {['INR', 'USD', 'GBP', 'EUR'].map((base) => (
                      <TableRow key={base} sx={{ '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.02)' } }}>
                        <TableCell sx={{ color: '#F8FAFC', fontWeight: 800, borderBottomColor: '#1F344F' }}>
                          1 {base}
                        </TableCell>
                        {['INR', 'USD', 'GBP', 'EUR'].map((target) => {
                          const r = ratesData?.ratesMatrix?.[base]?.[target];
                          const isSame = base === target;
                          return (
                            <TableCell
                              key={target}
                              align="right"
                              sx={{
                                color: isSame ? '#64748B' : '#F8FAFC',
                                fontFamily: 'monospace',
                                fontWeight: isSame ? 400 : 700,
                                borderBottomColor: '#1F344F',
                              }}
                            >
                              {r !== undefined ? r.toFixed(r < 1 && r > 0 ? 4 : 2) : '—'}
                            </TableCell>
                          );
                        })}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}

            <Box sx={{ mt: 3, p: 2, borderRadius: 2, bgcolor: '#080F1C', border: '1px solid #1F344F' }}>
              <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block' }}>
                Rates are updated periodically and locked for 15 minutes when initiating an executable quote.
              </Typography>
            </Box>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};
