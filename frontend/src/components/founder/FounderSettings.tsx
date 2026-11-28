import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Stack,
  TextField,
  MenuItem,
  FormControlLabel,
  Switch,
  Button,
  Divider,
  Alert,
} from '@mui/material';
import SettingsIcon from '@mui/icons-material/Settings';
import SaveIcon from '@mui/icons-material/Save';
import SecurityIcon from '@mui/icons-material/Security';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';

export const FounderSettings: React.FC = () => {
  const [displayName, setDisplayName] = useState('NIK');
  const [designation, setDesignation] = useState('CEO & Founder');
  const [baseCurrency, setBaseCurrency] = useState('INR');
  const [maskCardNumbers, setMaskCardNumbers] = useState(true);
  const [showContactless, setShowContactless] = useState(true);
  const [retinaExport, setRetinaExport] = useState(true);
  const [slaAlerts, setSlaAlerts] = useState(true);
  const [aiDigest, setAiDigest] = useState(true);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('arbinik_ceo_settings');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.displayName) setDisplayName(parsed.displayName);
        if (parsed.designation) setDesignation(parsed.designation);
        if (parsed.baseCurrency) setBaseCurrency(parsed.baseCurrency);
        if (parsed.maskCardNumbers !== undefined) setMaskCardNumbers(parsed.maskCardNumbers);
        if (parsed.showContactless !== undefined) setShowContactless(parsed.showContactless);
        if (parsed.retinaExport !== undefined) setRetinaExport(parsed.retinaExport);
        if (parsed.slaAlerts !== undefined) setSlaAlerts(parsed.slaAlerts);
        if (parsed.aiDigest !== undefined) setAiDigest(parsed.aiDigest);
      }
    } catch {
      // ignore
    }
  }, []);

  const handleSave = () => {
    const settings = {
      displayName,
      designation,
      baseCurrency,
      maskCardNumbers,
      showContactless,
      retinaExport,
      slaAlerts,
      aiDigest,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem('arbinik_ceo_settings', JSON.stringify(settings));
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3500);
  };

  return (
    <Box sx={{ color: '#FFFFFF' }}>
      <Card
        sx={{
          bgcolor: '#0B1F3A',
          border: '1.5px solid rgba(36, 200, 245, 0.25)',
          borderRadius: 4,
          p: { xs: 2.5, sm: 3.5 },
          boxShadow: '0 16px 40px rgba(7, 21, 43, 0.8)',
          mb: 4,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
          <SettingsIcon sx={{ color: '#24C8F5', fontSize: 26 }} />
          <Typography variant="h5" sx={{ fontWeight: 800, fontFamily: '"Outfit", sans-serif', color: '#FFFFFF' }}>
            CEO & Founder Dashboard Settings
          </Typography>
        </Box>
        <Typography variant="body2" sx={{ color: '#DCEBFF', mb: 3 }}>
          Configure executive identity presentation, card security controls, and telemetry preferences.
        </Typography>

        {savedSuccess && (
          <Alert severity="success" sx={{ mb: 3, bgcolor: 'rgba(16, 185, 129, 0.15)', color: '#10B981', border: '1px solid #10B981' }}>
            Executive preferences updated and saved securely to your browser storage.
          </Alert>
        )}

        <Grid container spacing={3}>
          {/* Identity Presentation Section */}
          <Grid item xs={12} md={6}>
            <Box sx={{ p: 2.5, bgcolor: '#07152B', borderRadius: 3, border: '1px solid rgba(255, 255, 255, 0.08)', height: '100%' }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#24C8F5', mb: 2 }}>
                Executive Identity Display
              </Typography>

              <Stack spacing={2.5}>
                <TextField
                  label="Display Name / Alias"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  fullWidth
                  size="small"
                  helperText="Shortened name displayed on top navigation and card chips"
                  sx={{
                    '& .MuiOutlinedInput-root': { color: '#FFFFFF', bgcolor: 'rgba(255, 255, 255, 0.03)' },
                    '& .MuiInputLabel-root': { color: '#DCEBFF' },
                    '& .MuiFormHelperText-root': { color: '#64748B' },
                  }}
                />

                <TextField
                  label="Designation Title"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  fullWidth
                  size="small"
                  helperText="Official title rendered across leadership profiles and cards"
                  sx={{
                    '& .MuiOutlinedInput-root': { color: '#FFFFFF', bgcolor: 'rgba(255, 255, 255, 0.03)' },
                    '& .MuiInputLabel-root': { color: '#DCEBFF' },
                    '& .MuiFormHelperText-root': { color: '#64748B' },
                  }}
                />

                <TextField
                  select
                  label="Primary Operating Currency"
                  value={baseCurrency}
                  onChange={(e) => setBaseCurrency(e.target.value)}
                  fullWidth
                  size="small"
                  helperText="Default currency for executive balance aggregation"
                  sx={{
                    '& .MuiOutlinedInput-root': { color: '#FFFFFF', bgcolor: 'rgba(255, 255, 255, 0.03)' },
                    '& .MuiInputLabel-root': { color: '#DCEBFF' },
                    '& .MuiFormHelperText-root': { color: '#64748B' },
                  }}
                >
                  <MenuItem value="INR">INR — Indian Rupee (₹)</MenuItem>
                  <MenuItem value="USD">USD — United States Dollar ($)</MenuItem>
                  <MenuItem value="EUR">EUR — Euro (€)</MenuItem>
                  <MenuItem value="GBP">GBP — British Pound (£)</MenuItem>
                  <MenuItem value="AED">AED — UAE Dirham (د.إ)</MenuItem>
                  <MenuItem value="SGD">SGD — Singapore Dollar (S$)</MenuItem>
                </TextField>
              </Stack>
            </Box>
          </Grid>

          {/* Card Privacy & Export Security */}
          <Grid item xs={12} md={6}>
            <Box sx={{ p: 2.5, bgcolor: '#07152B', borderRadius: 3, border: '1px solid rgba(255, 255, 255, 0.08)', height: '100%' }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#24C8F5', mb: 2 }}>
                Digital Card & Security Controls
              </Typography>

              <Stack spacing={1.5}>
                <FormControlLabel
                  control={<Switch checked={maskCardNumbers} onChange={(e) => setMaskCardNumbers(e.target.checked)} color="primary" />}
                  label={
                    <Box>
                      <Typography variant="body2" sx={{ color: '#FFFFFF', fontWeight: 700 }}>
                        Mask Card Numbers
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#DCEBFF' }}>
                        Display masked format (•••• 2026) to prevent credential exposure
                      </Typography>
                    </Box>
                  }
                />

                <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.06)' }} />

                <FormControlLabel
                  control={<Switch checked={showContactless} onChange={(e) => setShowContactless(e.target.checked)} color="primary" />}
                  label={
                    <Box>
                      <Typography variant="body2" sx={{ color: '#FFFFFF', fontWeight: 700 }}>
                        Show Contactless Wave Indicator
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#DCEBFF' }}>
                        Render NFC waves on the debit card front interface
                      </Typography>
                    </Box>
                  }
                />

                <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.06)' }} />

                <FormControlLabel
                  control={<Switch checked={retinaExport} onChange={(e) => setRetinaExport(e.target.checked)} color="primary" />}
                  label={
                    <Box>
                      <Typography variant="body2" sx={{ color: '#FFFFFF', fontWeight: 700 }}>
                        2x Retina Card Export
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#DCEBFF' }}>
                        Render high-resolution (880×556) PNG files upon card download
                      </Typography>
                    </Box>
                  }
                />

                <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.06)' }} />

                <FormControlLabel
                  control={<Switch checked={slaAlerts} onChange={(e) => setSlaAlerts(e.target.checked)} color="primary" />}
                  label={
                    <Box>
                      <Typography variant="body2" sx={{ color: '#FFFFFF', fontWeight: 700 }}>
                        Prometheus 99.99% SLA Telemetry Alerts
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#DCEBFF' }}>
                        Notify on latency spikes or automated ledger reconciliation triggers
                      </Typography>
                    </Box>
                  }
                />
              </Stack>
            </Box>
          </Grid>
        </Grid>

        <Box sx={{ mt: 3.5, display: 'flex', justifyContent: 'flex-end' }}>
          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            onClick={handleSave}
            sx={{
              background: 'linear-gradient(135deg, #1264D8 0%, #24C8F5 100%)',
              color: '#FFFFFF',
              fontWeight: 800,
              px: 4,
              py: 1.2,
              borderRadius: 2.5,
              textTransform: 'none',
              boxShadow: '0 8px 24px rgba(18, 100, 216, 0.4)',
              '&:hover': {
                background: 'linear-gradient(135deg, #24C8F5 0%, #1264D8 100%)',
                boxShadow: '0 12px 28px rgba(36, 200, 245, 0.5)',
              },
            }}
          >
            Save Executive Preferences
          </Button>
        </Box>
      </Card>
    </Box>
  );
};
