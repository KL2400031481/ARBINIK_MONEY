import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Alert,
  CircularProgress,
  InputAdornment,
  IconButton,
  Link,
  Grid,
  MenuItem,
} from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { ARBINIK_COLORS, ARBINIK_GRADIENTS, ARBINIK_SHADOWS, ARBINIK_BRAND } from '../../config/designTokens';

export const RegisterPage: React.FC = () => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [preferredCurrency, setPreferredCurrency] = useState('INR');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { register } = useAuth();
  const { showSuccess } = useNotification();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName || !lastName || !email || !password) {
      setErrorMsg('Please fill in all required fields');
      return;
    }
    if (password.length < 8) {
      setErrorMsg('Password must be at least 8 characters long');
      return;
    }
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await register({
        firstName,
        lastName,
        email,
        phoneNumber,
        password,
        preferredCurrency,
      });
      showSuccess('Registration successful! Welcome to ARBINIK.');
      navigate('/dashboard', { replace: true });
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setErrorMsg(axiosErr.response?.data?.message || 'Registration failed. Email may already be in use.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: `radial-gradient(ellipse at 50% 15%, rgba(212, 175, 55, 0.12) 0%, ${ARBINIK_COLORS.obsidianBlack} 75%)`,
        p: 2,
        py: 4,
      }}
    >
      <Card
        sx={{
          maxWidth: 540,
          width: '100%',
          borderRadius: 4,
          bgcolor: ARBINIK_COLORS.midnightBlue,
          border: '1px solid rgba(212, 175, 55, 0.3)',
          boxShadow: ARBINIK_SHADOWS.goldGlow,
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            background: ARBINIK_GRADIENTS.cardSurface,
            p: 3.5,
            textAlign: 'center',
            borderBottom: '1px solid rgba(212, 175, 55, 0.2)',
          }}
        >
          {/* Emblem */}
          <Box
            sx={{
              width: 54,
              height: 54,
              borderRadius: '50%',
              background: ARBINIK_GRADIENTS.goldMetallic,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 1.5,
              boxShadow: ARBINIK_SHADOWS.goldGlow,
            }}
          >
            <Typography
              sx={{
                fontFamily: '"Outfit", sans-serif',
                fontWeight: 900,
                fontSize: '1.6rem',
                color: ARBINIK_COLORS.obsidianBlack,
                lineHeight: 1,
              }}
            >
              A
            </Typography>
          </Box>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 900,
              fontFamily: '"Outfit", sans-serif',
              letterSpacing: '0.04em',
              color: ARBINIK_COLORS.cloudWhite,
            }}
          >
            ARBINIK<span style={{ color: ARBINIK_COLORS.vividGreen }}>_MONEY</span>
          </Typography>
          <Typography variant="body2" sx={{ color: ARBINIK_COLORS.silver, mt: 0.5, fontWeight: 500 }}>
            Open Your Institutional Digital Wallet
          </Typography>
        </Box>

        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Typography variant="h5" sx={{ fontWeight: 800, color: ARBINIK_COLORS.cloudWhite, mb: 0.5, fontFamily: '"Outfit", sans-serif' }}>
            Create Account
          </Typography>
          <Typography variant="body2" sx={{ color: ARBINIK_COLORS.silver, mb: 3 }}>
            Join the modern era of intelligent, multi-currency financial infrastructure.
          </Typography>

          {errorMsg && (
            <Alert
              severity="error"
              sx={{
                mb: 3,
                borderRadius: 2,
                bgcolor: 'rgba(220, 53, 69, 0.12)',
                color: '#F87171',
                border: '1px solid rgba(220, 53, 69, 0.3)',
              }}
            >
              {errorMsg}
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="First Name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Last Name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Official Email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Mobile Number (Optional)"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="+91 98765 43210"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  select
                  label="Base Currency"
                  value={preferredCurrency}
                  onChange={(e) => setPreferredCurrency(e.target.value)}
                >
                  <MenuItem value="INR">INR (₹) - Indian Rupee</MenuItem>
                  <MenuItem value="USD">USD ($) - US Dollar</MenuItem>
                  <MenuItem value="EUR">EUR (€) - Euro</MenuItem>
                  <MenuItem value="GBP">GBP (£) - British Pound</MenuItem>
                  <MenuItem value="AED">AED (د.إ) - UAE Dirham</MenuItem>
                  <MenuItem value="JPY">JPY (¥) - Japanese Yen</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Master Password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  helperText="Must be at least 8 characters with letters and numbers"
                  autoComplete="new-password"
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" sx={{ color: ARBINIK_COLORS.silver }}>
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
            </Grid>

            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={submitting}
              startIcon={submitting ? <CircularProgress size={20} color="inherit" /> : null}
              sx={{
                mt: 3,
                mb: 2,
                py: 1.5,
                background: ARBINIK_GRADIENTS.goldMetallic,
                color: ARBINIK_COLORS.obsidianBlack,
                fontSize: '1rem',
                fontWeight: 800,
                borderRadius: 2,
                boxShadow: ARBINIK_SHADOWS.goldGlow,
                '&:hover': {
                  background: ARBINIK_GRADIENTS.goldMetallic,
                  boxShadow: '0 6px 28px rgba(212, 175, 55, 0.5)',
                },
              }}
            >
              {submitting ? 'Creating Account...' : 'Open ARBINIK_MONEY Account'}
            </Button>
          </form>

          <Box sx={{ mt: 2.5, textAlign: 'center' }}>
            <Typography variant="body2" sx={{ color: ARBINIK_COLORS.silver }}>
              Already registered?{' '}
              <Link
                component="button"
                variant="body2"
                onClick={() => navigate('/login')}
                underline="hover"
                sx={{ fontWeight: 700, color: ARBINIK_COLORS.royalGold }}
              >
                Sign In
              </Link>
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};
