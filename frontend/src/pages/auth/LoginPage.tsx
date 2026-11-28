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
  Chip,
} from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import SecurityIcon from '@mui/icons-material/Security';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { ARBINIK_COLORS, ARBINIK_GRADIENTS, ARBINIK_SHADOWS, ARBINIK_BRAND } from '../../config/designTokens';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { login } = useAuth();
  const { showSuccess } = useNotification();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/dashboard';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg('Please enter both email and password');
      return;
    }
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await login({ email, password });
      showSuccess('Authentication successful. Welcome to ARBINIK.');
      navigate(from, { replace: true });
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setErrorMsg(axiosErr.response?.data?.message || 'Invalid credentials or account is suspended.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoFill = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('SecurePassword123!');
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
      }}
    >
      <Card
        sx={{
          maxWidth: 450,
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
            p: 4,
            textAlign: 'center',
            borderBottom: '1px solid rgba(212, 175, 55, 0.2)',
          }}
        >
          {/* ARBINIK Royal Gold Emblem */}
          <Box
            sx={{
              width: 58,
              height: 58,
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
                fontSize: '1.8rem',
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
            {ARBINIK_BRAND.tagline}
          </Typography>
          <Typography variant="caption" sx={{ color: ARBINIK_COLORS.royalGold, display: 'block', mt: 0.5, fontWeight: 600 }}>
            "{ARBINIK_BRAND.statement}"
          </Typography>
        </Box>

        <CardContent sx={{ p: 4 }}>
          <Typography variant="h5" sx={{ fontWeight: 800, color: ARBINIK_COLORS.cloudWhite, mb: 0.5, fontFamily: '"Outfit", sans-serif' }}>
            Sign In Securely
          </Typography>
          <Typography variant="body2" sx={{ color: ARBINIK_COLORS.silver, mb: 3 }}>
            Access your multi-currency accounts and distributed financial ledger.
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
            <TextField
              fullWidth
              label="Account Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              margin="normal"
              required
              autoComplete="email"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <EmailOutlinedIcon sx={{ color: ARBINIK_COLORS.royalGold }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  bgcolor: ARBINIK_COLORS.obsidianBlack,
                  borderRadius: 2,
                  '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.1)' },
                  '&:hover fieldset': { borderColor: ARBINIK_COLORS.royalGold },
                  '&.Mui-focused fieldset': { borderColor: ARBINIK_COLORS.royalGold },
                },
              }}
            />

            <TextField
              fullWidth
              label="Master Password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              margin="normal"
              required
              autoComplete="current-password"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockOutlinedIcon sx={{ color: ARBINIK_COLORS.royalGold }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" sx={{ color: ARBINIK_COLORS.silver }}>
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  bgcolor: ARBINIK_COLORS.obsidianBlack,
                  borderRadius: 2,
                  '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.1)' },
                  '&:hover fieldset': { borderColor: ARBINIK_COLORS.royalGold },
                  '&.Mui-focused fieldset': { borderColor: ARBINIK_COLORS.royalGold },
                },
              }}
            />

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
              {submitting ? 'Authenticating...' : 'Sign In Securely'}
            </Button>
          </form>

          {/* Quick autofill helper */}
          <Box
            sx={{
              mt: 2,
              p: 2,
              bgcolor: ARBINIK_COLORS.obsidianBlack,
              borderRadius: 2,
              border: '1px dashed rgba(212, 175, 55, 0.3)',
            }}
          >
            <Typography variant="caption" sx={{ color: ARBINIK_COLORS.silver, fontWeight: 600, display: 'block', mb: 1 }}>
              Quick Fill Demo Accounts:
            </Typography>
            <Box sx={{ display: 'flex', gap: 1.2 }}>
              <Chip
                label="Client Demo (Nikhil)"
                size="small"
                onClick={() => handleDemoFill('nikhil.kumar@arbinik.com')}
                sx={{
                  cursor: 'pointer',
                  fontWeight: 700,
                  bgcolor: 'rgba(212, 175, 55, 0.15)',
                  color: ARBINIK_COLORS.royalGold,
                  border: '1px solid rgba(212, 175, 55, 0.35)',
                  '&:hover': { bgcolor: 'rgba(212, 175, 55, 0.3)' },
                }}
              />
              <Chip
                label="Admin Ops Demo"
                size="small"
                onClick={() => handleDemoFill('admin@arbinik.com')}
                sx={{
                  cursor: 'pointer',
                  fontWeight: 700,
                  bgcolor: 'rgba(22, 163, 106, 0.15)',
                  color: ARBINIK_COLORS.emeraldGreen,
                  border: '1px solid rgba(22, 163, 106, 0.35)',
                  '&:hover': { bgcolor: 'rgba(22, 163, 106, 0.3)' },
                }}
              />
            </Box>
          </Box>

          <Box sx={{ mt: 3, textAlign: 'center' }}>
            <Typography variant="body2" sx={{ color: ARBINIK_COLORS.silver }}>
              Don't have an account yet?{' '}
              <Link
                component="button"
                variant="body2"
                onClick={() => navigate('/register')}
                underline="hover"
                sx={{ fontWeight: 700, color: ARBINIK_COLORS.royalGold }}
              >
                Create Account
              </Link>
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};
