import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  TextField,
  Button,
  Avatar,
  Chip,
  CircularProgress,
  Alert,
} from '@mui/material';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import SaveIcon from '@mui/icons-material/Save';
import PublicIcon from '@mui/icons-material/Public';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import { MenuItem } from '@mui/material';
import { useAuth } from '../../context/AuthContext';
import { authApi } from '../../api/authApi';
import { useNotification } from '../../context/NotificationContext';
import { useTimezone } from '../../context/TimezoneContext';

export const ProfilePage: React.FC = () => {
  const { user, refreshProfile } = useAuth();
  const { showSuccess, showError } = useNotification();
  const {
    selectedCountry,
    supportedCountries,
    setCountry,
    timeFormat,
    setTimeFormat,
    dateFormat,
    setDateFormat,
    formatDateTime,
  } = useTimezone();

  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber || '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      await authApi.updateProfile({
        firstName,
        lastName,
        phoneNumber,
      });
      await refreshProfile();
      showSuccess('Profile updated successfully');
      setMessage('Profile updated successfully');
    } catch {
      showError('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const initials = user
    ? `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase()
    : 'U';

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto', color: '#F8FAFC' }}>
      <Typography variant="h4" sx={{ fontWeight: 800, color: '#F8FAFC', fontFamily: '"Outfit", sans-serif', mb: 1, letterSpacing: '-0.02em' }}>
        User Profile
      </Typography>
      <Typography variant="body2" sx={{ color: '#94A3B8', mb: 4 }}>
        Account ownership identity and contact details verified on ARBINIK_MONEY.
      </Typography>

      <Card sx={{ borderRadius: 3.5, mb: 4, bgcolor: '#0F172A', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
        <Box
          sx={{
            p: 4,
            display: 'flex',
            alignItems: 'center',
            gap: 3,
            background: 'linear-gradient(135deg, #1A0D1E 0%, #0F172A 100%)',
            borderBottom: '1px solid rgba(251, 113, 133, 0.2)',
          }}
        >
          <Avatar
            sx={{
              width: 80,
              height: 80,
              background: 'linear-gradient(135deg, #FB7185 0%, #F59E0B 100%)',
              color: '#080C14',
              fontSize: '2rem',
              fontWeight: 900,
              boxShadow: '0 8px 24px rgba(251, 113, 133, 0.4)',
            }}
          >
            {initials}
          </Avatar>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
              <Typography variant="h5" sx={{ fontWeight: 800, fontFamily: '"Outfit", sans-serif', color: '#FFFFFF' }}>
                {user?.firstName} {user?.lastName}
              </Typography>
              <Chip
                icon={<VerifiedUserIcon style={{ color: '#080C14' }} />}
                label="VERIFIED"
                size="small"
                sx={{
                  bgcolor: '#00F298',
                  color: '#080C14',
                  fontWeight: 800,
                  boxShadow: '0 0 12px rgba(0, 242, 152, 0.4)',
                }}
              />
            </Box>
            <Typography variant="body2" sx={{ color: '#94A3B8' }}>
              {user?.email}
            </Typography>
            <Typography variant="caption" sx={{ color: '#64748B', display: 'block', mt: 0.5, fontFamily: 'monospace' }}>
              Client ID: {user?.id}
            </Typography>
          </Box>
        </Box>

        <CardContent sx={{ p: 4 }}>
          {message && (
            <Alert
              severity="success"
              sx={{
                mb: 3,
                borderRadius: 2.5,
                bgcolor: 'rgba(0, 242, 152, 0.15)',
                color: '#00F298',
                border: '1px solid rgba(0, 242, 152, 0.3)',
              }}
            >
              {message}
            </Alert>
          )}

          <form onSubmit={handleSave}>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#F8FAFC', mb: 2.5, fontFamily: '"Outfit", sans-serif' }}>
              Personal & Contact Information
            </Typography>

            <Grid container spacing={2.5}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="First Name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                  sx={{ '& .MuiOutlinedInput-root': { bgcolor: '#080C14', borderRadius: 2.5 } }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Last Name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                  sx={{ '& .MuiOutlinedInput-root': { bgcolor: '#080C14', borderRadius: 2.5 } }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Email Address"
                  value={user?.email || ''}
                  disabled
                  helperText="Primary business email cannot be modified"
                  sx={{ '& .MuiOutlinedInput-root': { bgcolor: '#080C14', borderRadius: 2.5 } }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Phone Number"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  sx={{ '& .MuiOutlinedInput-root': { bgcolor: '#080C14', borderRadius: 2.5 } }}
                />
              </Grid>
            </Grid>

            <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                type="submit"
                variant="contained"
                disabled={saving}
                startIcon={saving ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
                sx={{
                  background: 'linear-gradient(135deg, #FB7185 0%, #F59E0B 100%)',
                  color: '#080C14',
                  fontWeight: 800,
                  px: 4,
                  py: 1.2,
                  boxShadow: '0 4px 18px rgba(251, 113, 133, 0.35)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #F43F5E 0%, #D97706 100%)',
                    boxShadow: '0 6px 24px rgba(251, 113, 133, 0.5)',
                  },
                }}
              >
                {saving ? 'Saving...' : 'Save Profile'}
              </Button>
            </Box>
          </form>
        </CardContent>
      </Card>

      {/* Localization & Timezone Preferences Card */}
      <Card sx={{ borderRadius: 3.5, bgcolor: '#0F172A', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
        <Box
          sx={{
            p: 3,
            background: 'linear-gradient(135deg, #0A192F 0%, #0F172A 100%)',
            borderBottom: '1px solid rgba(96, 165, 250, 0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: 2.5,
                background: 'linear-gradient(135deg, #60A5FA 0%, #10B981 100%)',
                color: '#080C14',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <PublicIcon sx={{ fontSize: 24 }} />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 800, color: '#F8FAFC', fontFamily: '"Outfit", sans-serif' }}>
                Localization & Timezone Preferences
              </Typography>
              <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                Control country-specific timezones, daylight saving handling, and date formatting
              </Typography>
            </Box>
          </Box>
          <Chip
            icon={<AccessTimeIcon sx={{ color: '#38BDF8 !important', fontSize: 16 }} />}
            label={`Live: ${formatDateTime(new Date())}`}
            sx={{
              bgcolor: 'rgba(56, 189, 248, 0.15)',
              color: '#38BDF8',
              border: '1px solid rgba(56, 189, 248, 0.3)',
              fontFamily: '"JetBrains Mono", monospace',
              fontWeight: 700,
            }}
          />
        </Box>

        <CardContent sx={{ p: 4 }}>
          <Grid container spacing={3}>
            {/* Country & Region Selection */}
            <Grid item xs={12} sm={6}>
              <TextField
                select
                fullWidth
                label="Primary Country / Region"
                value={selectedCountry.code}
                onChange={(e) => setCountry(e.target.value)}
                helperText={`IANA Timezone: ${selectedCountry.timezone} (${selectedCountry.tzAbbreviation})`}
                sx={{ '& .MuiOutlinedInput-root': { bgcolor: '#080C14', borderRadius: 2.5 } }}
              >
                {supportedCountries.map((c) => (
                  <MenuItem key={c.code} value={c.code}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <span>{c.flag}</span>
                      <span>{c.name}</span>
                      <Typography variant="caption" sx={{ color: '#64748B', ml: 1 }}>
                        ({c.timezone})
                      </Typography>
                    </Box>
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* Time Format Toggle (12h vs 24h) */}
            <Grid item xs={12} sm={6}>
              <TextField
                select
                fullWidth
                label="Time Display Format"
                value={timeFormat}
                onChange={(e) => setTimeFormat(e.target.value as '12h' | '24h')}
                helperText="12-Hour (AM/PM) or 24-Hour (Military Standard)"
                sx={{ '& .MuiOutlinedInput-root': { bgcolor: '#080C14', borderRadius: 2.5 } }}
              >
                <MenuItem value="12h">12-Hour Format (e.g., 06:30:00 PM IST)</MenuItem>
                <MenuItem value="24h">24-Hour Format (e.g., 18:30:00 BST)</MenuItem>
              </TextField>
            </Grid>

            {/* Date Format Standard */}
            <Grid item xs={12} sm={6}>
              <TextField
                select
                fullWidth
                label="Date Format Standard"
                value={dateFormat}
                onChange={(e) => setDateFormat(e.target.value)}
                helperText="Locale calendar presentation standard"
                sx={{ '& .MuiOutlinedInput-root': { bgcolor: '#080C14', borderRadius: 2.5 } }}
              >
                <MenuItem value="DD/MM/YYYY">DD/MM/YYYY (India, UK, France standard)</MenuItem>
                <MenuItem value="DD.MM.YYYY">DD.MM.YYYY (German standard)</MenuItem>
                <MenuItem value="DD-MM-YYYY">DD-MM-YYYY (Dutch standard)</MenuItem>
                <MenuItem value="MM/DD/YYYY">MM/DD/YYYY (US standard)</MenuItem>
                <MenuItem value="YYYY-MM-DD">YYYY-MM-DD (ISO 8601 standard)</MenuItem>
              </TextField>
            </Grid>

            {/* Financial Ledger Invariant Notice */}
            <Grid item xs={12} sm={6}>
              <Box
                sx={{
                  p: 2,
                  bgcolor: 'rgba(16, 185, 129, 0.08)',
                  border: '1px solid rgba(16, 185, 129, 0.25)',
                  borderRadius: 2.5,
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                  <CalendarMonthIcon sx={{ color: '#10B981', fontSize: 20 }} />
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#34D399' }}>
                    Authoritative Financial Ledger UTC Guarantee
                  </Typography>
                </Box>
                <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                  All financial transactions, ledger postings, outbox events, and audit logs are recorded in immutable UTC on PostgreSQL. Your timezone preference customizes display presentation without rewriting ledger timestamps.
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Box>
  );
};
