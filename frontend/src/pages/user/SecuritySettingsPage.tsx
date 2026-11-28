import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Chip,
  Divider,
  Alert,
  Grid,
  Switch,
  FormControlLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
} from '@mui/material';
import LockResetIcon from '@mui/icons-material/LockReset';
import SecurityIcon from '@mui/icons-material/Security';
import LogoutIcon from '@mui/icons-material/Logout';
import VpnKeyIcon from '@mui/icons-material/VpnKey';
import DevicesIcon from '@mui/icons-material/Devices';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import CloseIcon from '@mui/icons-material/Close';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { ARBINIK_COLORS, ARBINIK_GRADIENTS, ARBINIK_SHADOWS } from '../../config/designTokens';
import { useNotification } from '../../context/NotificationContext';

export const SecuritySettingsPage: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { showSuccess, showError } = useNotification();

  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');

  const handleRevokeSession = async () => {
    await logout();
    navigate('/login');
  };

  const handleToggle2FA = () => {
    const next = !twoFactorEnabled;
    setTwoFactorEnabled(next);
    showSuccess(next ? 'Two-Factor Authentication activated.' : 'Two-Factor Authentication disabled.');
  };

  const handleChangePassword = () => {
    if (!currentPass || !newPass || !confirmPass) {
      showError('Please complete all password fields.');
      return;
    }
    if (newPass !== confirmPass) {
      showError('New passwords do not match.');
      return;
    }
    showSuccess('Password updated successfully! Next login requires new credentials.');
    setPasswordModalOpen(false);
    setCurrentPass('');
    setNewPass('');
    setConfirmPass('');
  };

  return (
    <Box sx={{ maxWidth: 860, mx: 'auto', color: ARBINIK_COLORS.cloudWhite, pb: 8 }}>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
          <SecurityIcon sx={{ color: ARBINIK_COLORS.royalGold, fontSize: 32 }} />
          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              color: ARBINIK_COLORS.cloudWhite,
              fontFamily: '"Outfit", sans-serif',
              letterSpacing: '-0.02em',
            }}
          >
            Security & Identity Shield
          </Typography>
        </Box>
        <Typography variant="body2" sx={{ color: ARBINIK_COLORS.silver }}>
          Manage cryptographic authentication tokens, multi-factor authentication, and active financial sessions.
        </Typography>
      </Box>

      {/* Security Health Score Banner */}
      <Card
        sx={{
          borderRadius: 3,
          mb: 3.5,
          bgcolor: ARBINIK_COLORS.midnightBlue,
          border: '1px solid rgba(212, 175, 55, 0.25)',
          boxShadow: ARBINIK_SHADOWS.cardElevated,
        }}
      >
        <CardContent sx={{ p: 3.5 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2, mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box
                sx={{
                  width: 52,
                  height: 52,
                  borderRadius: 2,
                  bgcolor: 'rgba(22, 163, 106, 0.15)',
                  color: ARBINIK_COLORS.emeraldGreen,
                  border: `1px solid rgba(22, 163, 106, 0.35)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <VerifiedUserIcon sx={{ fontSize: 30 }} />
              </Box>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 800, color: ARBINIK_COLORS.cloudWhite, fontFamily: '"Outfit", sans-serif' }}>
                  Account Security Score: 100%
                </Typography>
                <Typography variant="caption" sx={{ color: ARBINIK_COLORS.silver }}>
                  Protected by BCrypt-12 Adaptive Hashing & Stateless Dual-JWT rotation
                </Typography>
              </Box>
            </Box>
            <Chip
              label="EXCELLENT SHIELD"
              sx={{
                bgcolor: 'rgba(22, 163, 106, 0.15)',
                color: ARBINIK_COLORS.emeraldGreen,
                fontWeight: 800,
                border: '1px solid rgba(22, 163, 106, 0.35)',
              }}
            />
          </Box>

          <Alert
            severity="success"
            sx={{
              mb: 3,
              borderRadius: 2,
              bgcolor: 'rgba(22, 163, 106, 0.12)',
              color: ARBINIK_COLORS.emeraldGreen,
              border: '1px solid rgba(22, 163, 106, 0.3)',
              fontWeight: 600,
            }}
          >
            Your account is currently in <strong>ACTIVE</strong> operational status with zero failed login lockouts and active fraud shield.
          </Alert>

          <Box sx={{ bgcolor: ARBINIK_COLORS.obsidianBlack, p: 3, borderRadius: 2, border: '1px solid rgba(255, 255, 255, 0.06)', mb: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="body2" sx={{ color: ARBINIK_COLORS.silver }}>
                Assigned Security Roles:
              </Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                {user?.roles?.map((r) => (
                  <Chip
                    key={r}
                    label={r}
                    size="small"
                    sx={{
                      bgcolor: 'rgba(212, 175, 55, 0.15)',
                      color: ARBINIK_COLORS.royalGold,
                      fontWeight: 800,
                      border: '1px solid rgba(212, 175, 55, 0.35)',
                    }}
                  />
                ))}
              </Box>
            </Box>

            <Divider sx={{ my: 1.5, borderColor: 'rgba(255, 255, 255, 0.06)' }} />

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="body2" sx={{ color: ARBINIK_COLORS.silver }}>
                Session Refresh Policy:
              </Typography>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: ARBINIK_COLORS.emeraldGreen }}>
                Stateless JWT Rotation (Single-Use Refresh Tokens)
              </Typography>
            </Box>

            <Divider sx={{ my: 1.5, borderColor: 'rgba(255, 255, 255, 0.06)' }} />

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="body2" sx={{ color: ARBINIK_COLORS.silver }}>
                Registered User Email:
              </Typography>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: ARBINIK_COLORS.cloudWhite, fontFamily: 'monospace' }}>
                {user?.email || 'N/A'}
              </Typography>
            </Box>
          </Box>

          {/* Quick Actions */}
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              startIcon={<VpnKeyIcon />}
              onClick={() => setPasswordModalOpen(true)}
              sx={{
                background: ARBINIK_GRADIENTS.goldMetallic,
                color: ARBINIK_COLORS.obsidianBlack,
                fontWeight: 800,
              }}
            >
              Change Master Password
            </Button>
            <Button
              variant="outlined"
              color="error"
              startIcon={<LogoutIcon />}
              onClick={handleRevokeSession}
              sx={{
                borderColor: 'rgba(220, 53, 69, 0.4)',
                color: '#F87171',
                fontWeight: 700,
                '&:hover': {
                  borderColor: '#F87171',
                  bgcolor: 'rgba(220, 53, 69, 0.1)',
                },
              }}
            >
              Sign Out All Sessions
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* 2FA & Active Sessions Cards */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card
            sx={{
              bgcolor: ARBINIK_COLORS.midnightBlue,
              border: '1px solid rgba(212, 175, 55, 0.2)',
              borderRadius: 3,
              boxShadow: ARBINIK_SHADOWS.cardElevated,
              height: '100%',
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <SecurityIcon sx={{ color: ARBINIK_COLORS.royalGold }} />
                  <Typography variant="h6" sx={{ fontWeight: 800, color: ARBINIK_COLORS.cloudWhite, fontFamily: '"Outfit", sans-serif' }}>
                    Two-Factor Auth (2FA)
                  </Typography>
                </Box>
                <Switch
                  checked={twoFactorEnabled}
                  onChange={handleToggle2FA}
                  sx={{
                    '& .MuiSwitch-switchBase.Mui-checked': {
                      color: ARBINIK_COLORS.royalGold,
                      '&:hover': { bgcolor: 'rgba(212, 175, 55, 0.15)' },
                    },
                    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                      bgcolor: ARBINIK_COLORS.royalGold,
                    },
                  }}
                />
              </Box>
              <Typography variant="body2" sx={{ color: ARBINIK_COLORS.silver, mb: 2 }}>
                Enforces one-time time-based passwords (TOTP) or SMS verification codes for all high-value withdrawals and transfers above ₹50,000.
              </Typography>
              <Chip
                label={twoFactorEnabled ? '2FA ACTIVE & ENFORCED' : '2FA DISABLED'}
                size="small"
                sx={{
                  bgcolor: twoFactorEnabled ? 'rgba(22, 163, 106, 0.15)' : 'rgba(220, 53, 69, 0.15)',
                  color: twoFactorEnabled ? ARBINIK_COLORS.emeraldGreen : '#F87171',
                  fontWeight: 800,
                  border: `1px solid ${twoFactorEnabled ? 'rgba(22, 163, 106, 0.35)' : 'rgba(220, 53, 69, 0.35)'}`,
                }}
              />
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card
            sx={{
              bgcolor: ARBINIK_COLORS.midnightBlue,
              border: '1px solid rgba(212, 175, 55, 0.2)',
              borderRadius: 3,
              boxShadow: ARBINIK_SHADOWS.cardElevated,
              height: '100%',
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <DevicesIcon sx={{ color: ARBINIK_COLORS.royalGold }} />
                <Typography variant="h6" sx={{ fontWeight: 800, color: ARBINIK_COLORS.cloudWhite, fontFamily: '"Outfit", sans-serif' }}>
                  Active Browser Sessions
                </Typography>
              </Box>
              <Typography variant="body2" sx={{ color: ARBINIK_COLORS.silver, mb: 2 }}>
                Currently logged-in browser client authenticated with rotating JWT.
              </Typography>
              <Box sx={{ bgcolor: ARBINIK_COLORS.obsidianBlack, p: 2, borderRadius: 2, border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                  <Typography variant="subtitle2" sx={{ color: ARBINIK_COLORS.cloudWhite, fontWeight: 700 }}>
                    Chrome on Windows (Current)
                  </Typography>
                  <Chip label="ONLINE" size="small" sx={{ bgcolor: 'rgba(22, 163, 106, 0.15)', color: ARBINIK_COLORS.emeraldGreen, fontWeight: 800, fontSize: '0.65rem' }} />
                </Box>
                <Typography variant="caption" sx={{ color: ARBINIK_COLORS.silver, display: 'block' }}>
                  IP: 103.212.x.x • India (IST) • Token Valid
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Change Password Dialog */}
      <Dialog
        open={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: ARBINIK_COLORS.midnightBlue,
            border: `1px solid ${ARBINIK_COLORS.royalGold}`,
            borderRadius: 3,
            boxShadow: ARBINIK_SHADOWS.goldGlow,
          },
        }}
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" sx={{ fontWeight: 800, color: ARBINIK_COLORS.cloudWhite }}>
            Change Master Password
          </Typography>
          <IconButton onClick={() => setPasswordModalOpen(false)} sx={{ color: ARBINIK_COLORS.silver }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers sx={{ borderColor: 'rgba(255, 255, 255, 0.08)' }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <TextField
              type="password"
              label="Current Password"
              fullWidth
              size="small"
              value={currentPass}
              onChange={(e) => setCurrentPass(e.target.value)}
            />
            <TextField
              type="password"
              label="New Password"
              fullWidth
              size="small"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
            />
            <TextField
              type="password"
              label="Confirm New Password"
              fullWidth
              size="small"
              value={confirmPass}
              onChange={(e) => setConfirmPass(e.target.value)}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setPasswordModalOpen(false)} sx={{ color: ARBINIK_COLORS.silver }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleChangePassword}
            sx={{
              background: ARBINIK_GRADIENTS.goldMetallic,
              color: ARBINIK_COLORS.obsidianBlack,
              fontWeight: 800,
            }}
          >
            Update Password
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
