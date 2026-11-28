import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Box,
  Avatar,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Chip,
  Divider,
  InputBase,
  Badge,
  Popover,
  List,
  ListItem,
  Button,
  Tooltip,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import SearchIcon from '@mui/icons-material/Search';
import NotificationsIcon from '@mui/icons-material/Notifications';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import TranslateIcon from '@mui/icons-material/Translate';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import SecurityIcon from '@mui/icons-material/Security';
import LogoutIcon from '@mui/icons-material/Logout';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ShieldIcon from '@mui/icons-material/Shield';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import SendIcon from '@mui/icons-material/Send';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { HeaderLiveClock } from './HeaderLiveClock';
import { CountrySelector } from './CountrySelector';
import { ARBINIK_COLORS, ARBINIK_GRADIENTS, ARBINIK_SHADOWS, ARBINIK_BRAND } from '../../config/designTokens';
import founderPhoto from '../../assets/founder-nikhil-kumar.jpg';

interface NavbarProps {
  onToggleSidebar: () => void;
  onOpenHelp?: () => void;
}

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  type: 'info' | 'success' | 'warning';
  read: boolean;
  link?: string;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar, onOpenHelp }) => {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  // Profile Menu State
  const [profileAnchorEl, setProfileAnchorEl] = useState<null | HTMLElement>(null);

  // Notification Popover State
  const [notifAnchorEl, setNotifAnchorEl] = useState<null | HTMLElement>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: 'n-1',
      title: 'Ledger Reconciled',
      message: 'Multi-currency ledger entries balanced across PostgreSQL journals.',
      time: '10m ago',
      type: 'success',
      read: false,
      link: '/transactions',
    },
    {
      id: 'n-2',
      title: 'AI Smart Budget Alert',
      message: 'Education budget limit optimization available in Financial Intelligence.',
      time: '1h ago',
      type: 'info',
      read: false,
      link: '/ai-financial-assistant',
    },
    {
      id: 'n-3',
      title: 'Zero Latency Sync',
      message: 'Prometheus metrics scraper synchronized at 15s interval.',
      time: '2h ago',
      type: 'info',
      read: true,
      link: '/resilience',
    },
  ]);

  // Global Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchAnchorEl, setSearchAnchorEl] = useState<null | HTMLElement>(null);

  // Language state (local toggle)
  const [lang, setLang] = useState<'EN' | 'HI'>('EN');

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleProfileOpen = (event: React.MouseEvent<HTMLElement>) => {
    setProfileAnchorEl(event.currentTarget);
  };

  const handleProfileClose = () => {
    setProfileAnchorEl(null);
  };

  const handleNotifOpen = (event: React.MouseEvent<HTMLElement>) => {
    setNotifAnchorEl(event.currentTarget);
  };

  const handleNotifClose = () => {
    setNotifAnchorEl(null);
  };

  const markAllNotifsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleLogout = async () => {
    handleProfileClose();
    await logout();
    navigate('/login');
  };

  const toggleLanguage = () => {
    setLang((prev) => (prev === 'EN' ? 'HI' : 'EN'));
  };

  // Search shortcuts
  const searchableRoutes = [
    { label: 'Overview Dashboard', path: '/dashboard', category: 'Module' },
    { label: 'My Wallets (INR, USD, EUR, GBP)', path: '/wallets', category: 'Wallets' },
    { label: 'Transfer & Pay', path: '/send', category: 'Payments' },
    { label: 'Currency Exchange', path: '/convert', category: 'FX' },
    { label: 'Financial Intelligence (AI)', path: '/ai-financial-assistant', category: 'AI' },
    { label: 'Resilience Intelligence (SRE)', path: '/resilience', category: 'Monitoring' },
    { label: 'Transaction History', path: '/transactions', category: 'Ledger' },
    { label: 'Security Centre & Sessions', path: '/security', category: 'Security' },
    { label: 'Founder Profile (Nikhil Kumar)', path: '/about/founder', category: 'About' },
  ];

  const searchResults = searchQuery.trim()
    ? searchableRoutes.filter((r) => r.label.toLowerCase().includes(searchQuery.toLowerCase()))
    : [];

  const initials = user
    ? `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase() || 'U'
    : 'U';

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: ARBINIK_COLORS.obsidianBlack,
        color: ARBINIK_COLORS.cloudWhite,
        borderBottom: `1px solid ${ARBINIK_COLORS.goldBorder}`,
        zIndex: (theme) => theme.zIndex.drawer + 1,
        top: 0,
        boxShadow: ARBINIK_SHADOWS.card,
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between', px: { xs: 2, md: 3 }, minHeight: '68px !important' }}>
        {/* Left: Hamburger & Brand Identity */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <IconButton
            color="inherit"
            edge="start"
            onClick={onToggleSidebar}
            sx={{ mr: 0.5, display: { md: 'none' }, color: ARBINIK_COLORS.royalGold }}
          >
            <MenuIcon />
          </IconButton>

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              cursor: 'pointer',
            }}
            onClick={() => navigate('/dashboard')}
          >
            {/* ARBINIK Royal Gold Emblem */}
            <Box
              sx={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                background: ARBINIK_GRADIENTS.goldMetallic,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: ARBINIK_SHADOWS.goldGlow,
                flexShrink: 0,
              }}
            >
              <Typography
                sx={{
                  fontFamily: '"Outfit", sans-serif',
                  fontWeight: 900,
                  fontSize: '1.25rem',
                  color: ARBINIK_COLORS.obsidianBlack,
                  lineHeight: 1,
                }}
              >
                A
              </Typography>
            </Box>

            <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 900,
                  fontSize: '1.15rem',
                  letterSpacing: '0.04em',
                  color: ARBINIK_COLORS.cloudWhite,
                  lineHeight: 1.1,
                }}
              >
                ARBINIK<span style={{ color: ARBINIK_COLORS.vividGreen }}>_MONEY</span>
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: ARBINIK_COLORS.silver,
                  fontSize: '0.625rem',
                  letterSpacing: '0.12em',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                }}
              >
                Financial Technologies
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* Center: Global Search Bar */}
        <Box
          sx={{
            display: { xs: 'none', lg: 'flex' },
            alignItems: 'center',
            position: 'relative',
            width: '100%',
            maxWidth: 380,
            mx: 2,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              width: '100%',
              bgcolor: ARBINIK_COLORS.deepNavy,
              border: `1px solid ${ARBINIK_COLORS.goldBorder}`,
              borderRadius: 2.5,
              px: 1.5,
              py: 0.6,
              transition: 'all 0.2s',
              '&:focus-within': {
                borderColor: ARBINIK_COLORS.royalGold,
                boxShadow: ARBINIK_SHADOWS.goldGlow,
              },
            }}
          >
            <SearchIcon sx={{ color: ARBINIK_COLORS.royalGold, fontSize: 20, mr: 1 }} />
            <InputBase
              placeholder="Search wallets, transfers, AI insights..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchAnchorEl(e.currentTarget);
              }}
              onFocus={(e) => setSearchAnchorEl(e.currentTarget)}
              sx={{
                color: ARBINIK_COLORS.cloudWhite,
                fontSize: '0.85rem',
                width: '100%',
                '& input::placeholder': { color: ARBINIK_COLORS.silver, opacity: 0.8 },
              }}
            />
          </Box>

          {/* Quick Search Autocomplete Dropdown */}
          <Popover
            open={Boolean(searchAnchorEl && searchQuery.trim() && searchResults.length > 0)}
            anchorEl={searchAnchorEl}
            onClose={() => setSearchAnchorEl(null)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
            transformOrigin={{ vertical: 'top', horizontal: 'left' }}
            PaperProps={{
              sx: {
                width: 380,
                mt: 1,
                bgcolor: ARBINIK_COLORS.deepNavy,
                border: `1px solid ${ARBINIK_COLORS.goldBorder}`,
                borderRadius: 2,
                boxShadow: ARBINIK_SHADOWS.cardElevated,
              },
            }}
          >
            <List dense sx={{ py: 1 }}>
              {searchResults.map((item, idx) => (
                <ListItem
                  key={idx}
                  onClick={() => {
                    navigate(item.path);
                    setSearchQuery('');
                    setSearchAnchorEl(null);
                  }}
                  sx={{
                    px: 2,
                    py: 1,
                    cursor: 'pointer',
                    '&:hover': { bgcolor: 'rgba(212, 175, 55, 0.1)' },
                  }}
                >
                  <ListItemText
                    primary={item.label}
                    secondary={item.category}
                    primaryTypographyProps={{ fontSize: '0.875rem', color: ARBINIK_COLORS.cloudWhite, fontWeight: 600 }}
                    secondaryTypographyProps={{ fontSize: '0.75rem', color: ARBINIK_COLORS.royalGold }}
                  />
                </ListItem>
              ))}
            </List>
          </Popover>
        </Box>

        {/* Right: Country/Timezone, Clock, Language, Notifications, Help, Profile */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 1.5 } }}>
          {/* Indian & Global Country / Timezone Selector */}
          <CountrySelector />

          {/* Live Clock with Timezone Name */}
          <Box sx={{ display: { xs: 'none', xl: 'block' } }}>
            <HeaderLiveClock />
          </Box>

          {/* Language Toggle (EN / हिंदी) */}
          <Tooltip title={`Switch language to ${lang === 'EN' ? 'हिंदी' : 'English'}`}>
            <Button
              size="small"
              onClick={toggleLanguage}
              sx={{
                minWidth: 'auto',
                px: 1.2,
                py: 0.4,
                borderRadius: 2,
                border: `1px solid ${ARBINIK_COLORS.goldBorder}`,
                bgcolor: 'rgba(212, 175, 55, 0.08)',
                color: ARBINIK_COLORS.royalGold,
                fontSize: '0.78rem',
                fontWeight: 700,
                '&:hover': { bgcolor: 'rgba(212, 175, 55, 0.18)' },
              }}
            >
              {lang === 'EN' ? '🇮🇳 हिंदी' : '🇬🇧 EN'}
            </Button>
          </Tooltip>

          {/* Notification Centre */}
          <Tooltip title="Notification Centre">
            <IconButton
              onClick={handleNotifOpen}
              sx={{
                color: ARBINIK_COLORS.silver,
                bgcolor: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                '&:hover': { color: ARBINIK_COLORS.royalGold, bgcolor: 'rgba(212, 175, 55, 0.08)' },
              }}
            >
              <Badge badgeContent={unreadCount} color="error" sx={{ '& .MuiBadge-badge': { bgcolor: ARBINIK_COLORS.crimsonRed, fontWeight: 700 } }}>
                <NotificationsIcon sx={{ fontSize: 20 }} />
              </Badge>
            </IconButton>
          </Tooltip>

          {/* Notifications Popover */}
          <Popover
            open={Boolean(notifAnchorEl)}
            anchorEl={notifAnchorEl}
            onClose={handleNotifClose}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            PaperProps={{
              sx: {
                width: 340,
                mt: 1.5,
                bgcolor: ARBINIK_COLORS.deepNavy,
                border: `1px solid ${ARBINIK_COLORS.goldBorder}`,
                borderRadius: 2.5,
                boxShadow: ARBINIK_SHADOWS.cardElevated,
                overflow: 'hidden',
              },
            }}
          >
            <Box sx={{ p: 2, borderBottom: `1px solid ${ARBINIK_COLORS.goldBorder}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 800, color: ARBINIK_COLORS.royalGold }}>
                Notification Centre
              </Typography>
              {unreadCount > 0 && (
                <Button size="small" onClick={markAllNotifsRead} sx={{ fontSize: '0.7rem', color: ARBINIK_COLORS.silver, p: 0 }}>
                  Mark all read
                </Button>
              )}
            </Box>
            <List dense sx={{ py: 0, maxHeight: 320, overflowY: 'auto' }}>
              {notifications.map((n) => (
                <ListItem
                  key={n.id}
                  onClick={() => {
                    if (n.link) navigate(n.link);
                    handleNotifClose();
                  }}
                  sx={{
                    px: 2,
                    py: 1.5,
                    cursor: 'pointer',
                    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                    bgcolor: n.read ? 'transparent' : 'rgba(212, 175, 55, 0.05)',
                    '&:hover': { bgcolor: 'rgba(212, 175, 55, 0.1)' },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 32 }}>
                    {n.type === 'success' ? (
                      <CheckCircleOutlineIcon sx={{ color: ARBINIK_COLORS.emeraldGreen, fontSize: 18 }} />
                    ) : n.type === 'warning' ? (
                      <WarningAmberIcon sx={{ color: ARBINIK_COLORS.royalGold, fontSize: 18 }} />
                    ) : (
                      <AutoAwesomeIcon sx={{ color: ARBINIK_COLORS.electricBlue, fontSize: 18 }} />
                    )}
                  </ListItemIcon>
                  <ListItemText
                    primary={n.title}
                    secondary={
                      <React.Fragment>
                        <Typography variant="caption" sx={{ color: ARBINIK_COLORS.silver, display: 'block' }}>
                          {n.message}
                        </Typography>
                        <Typography variant="caption" sx={{ color: ARBINIK_COLORS.royalGold, fontSize: '0.68rem', display: 'block', mt: 0.3 }}>
                          {n.time}
                        </Typography>
                      </React.Fragment>
                    }
                    primaryTypographyProps={{ fontSize: '0.85rem', color: ARBINIK_COLORS.cloudWhite, fontWeight: n.read ? 600 : 700 }}
                  />
                </ListItem>
              ))}
            </List>
          </Popover>

          {/* Help Button */}
          <Tooltip title="Help & Support">
            <IconButton
              onClick={() => {
                if (onOpenHelp) onOpenHelp();
                else navigate('/about/technology');
              }}
              sx={{
                color: ARBINIK_COLORS.silver,
                bgcolor: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                '&:hover': { color: ARBINIK_COLORS.royalGold, bgcolor: 'rgba(212, 175, 55, 0.08)' },
              }}
            >
              <HelpOutlineIcon sx={{ fontSize: 20 }} />
            </IconButton>
          </Tooltip>

          {/* User Profile Avatar with Online Status */}
          <Box
            onClick={handleProfileOpen}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.2,
              cursor: 'pointer',
              py: 0.5,
              px: 1,
              borderRadius: 3,
              border: `1px solid ${ARBINIK_COLORS.goldBorder}`,
              bgcolor: 'rgba(20, 33, 61, 0.6)',
              transition: 'all 0.2s',
              '&:hover': {
                borderColor: ARBINIK_COLORS.royalGold,
                boxShadow: ARBINIK_SHADOWS.goldGlow,
              },
            }}
          >
            <Badge
              overlap="circular"
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              variant="dot"
              sx={{
                '& .MuiBadge-badge': {
                  bgcolor: ARBINIK_COLORS.emeraldGreen,
                  color: ARBINIK_COLORS.emeraldGreen,
                  boxShadow: `0 0 0 2px ${ARBINIK_COLORS.obsidianBlack}`,
                },
              }}
            >
              <Avatar
                src={founderPhoto}
                alt="Nikhil Kumar (NIK) — CEO & Founder"
                sx={{
                  width: 34,
                  height: 34,
                  border: '1.5px solid #24C8F5',
                  bgcolor: ARBINIK_COLORS.deepNavy,
                  '& img': {
                    objectPosition: 'center 15%',
                  },
                }}
              >
                NIK
              </Avatar>
            </Badge>

            <Box sx={{ display: { xs: 'none', md: 'block' }, textAlign: 'left' }}>
              <Typography variant="subtitle2" sx={{ fontSize: '0.82rem', fontWeight: 800, lineHeight: 1.2, color: ARBINIK_COLORS.cloudWhite }}>
                NIK
              </Typography>
              <Typography variant="caption" sx={{ fontSize: '0.68rem', color: ARBINIK_COLORS.royalGold, fontWeight: 700, display: 'block' }}>
                CEO & Founder
              </Typography>
            </Box>
          </Box>

          {/* Profile Dropdown Menu */}
          <Menu
            anchorEl={profileAnchorEl}
            open={Boolean(profileAnchorEl)}
            onClose={handleProfileClose}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            PaperProps={{
              sx: {
                width: 250,
                mt: 1.5,
                bgcolor: ARBINIK_COLORS.deepNavy,
                border: `1px solid ${ARBINIK_COLORS.goldBorder}`,
                borderRadius: 2.5,
                boxShadow: ARBINIK_SHADOWS.cardElevated,
              },
            }}
          >
            <Box sx={{ px: 2, py: 1.5, borderBottom: `1px solid ${ARBINIK_COLORS.goldBorder}` }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 800, color: ARBINIK_COLORS.cloudWhite }}>
                Nikhil Kumar (NIK)
              </Typography>
              <Typography variant="caption" sx={{ color: ARBINIK_COLORS.royalGold, fontWeight: 700, display: 'block' }}>
                CEO & Founder • ARBINIK_MONEY
              </Typography>
              <Typography variant="caption" sx={{ color: ARBINIK_COLORS.silver, display: 'block', fontSize: '0.72rem' }}>
                {user?.email || 'nikhil.kumar@arbinik.com'}
              </Typography>
            </Box>

            <MenuItem onClick={() => { handleProfileClose(); navigate('/about/founder'); }} sx={{ py: 1.2 }}>
              <ListItemIcon sx={{ color: ARBINIK_COLORS.royalGold, minWidth: 32 }}>
                <WorkspacePremiumIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText primary="CEO & Founder Dashboard" primaryTypographyProps={{ fontSize: '0.875rem', color: ARBINIK_COLORS.cloudWhite, fontWeight: 700 }} />
            </MenuItem>

            <MenuItem onClick={() => { handleProfileClose(); navigate('/about/cards'); }} sx={{ py: 1.2 }}>
              <ListItemIcon sx={{ color: ARBINIK_COLORS.electricBlue, minWidth: 32 }}>
                <CreditCardIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText primary="Banking Cards Studio" primaryTypographyProps={{ fontSize: '0.875rem', color: ARBINIK_COLORS.cloudWhite }} />
            </MenuItem>

            <MenuItem onClick={() => { handleProfileClose(); navigate('/profile'); }} sx={{ py: 1.2 }}>
              <ListItemIcon sx={{ color: ARBINIK_COLORS.royalGold, minWidth: 32 }}>
                <AccountCircleIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText primary="Profile & Settings" primaryTypographyProps={{ fontSize: '0.875rem', color: ARBINIK_COLORS.cloudWhite }} />
            </MenuItem>

            <MenuItem onClick={() => { handleProfileClose(); navigate('/security'); }} sx={{ py: 1.2 }}>
              <ListItemIcon sx={{ color: ARBINIK_COLORS.royalGold, minWidth: 32 }}>
                <SecurityIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText primary="Security & Sessions" primaryTypographyProps={{ fontSize: '0.875rem', color: ARBINIK_COLORS.cloudWhite }} />
            </MenuItem>

            <MenuItem onClick={() => { handleProfileClose(); navigate('/resilience'); }} sx={{ py: 1.2 }}>
              <ListItemIcon sx={{ color: ARBINIK_COLORS.electricBlue, minWidth: 32 }}>
                <ShieldIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText primary="Resilience Intelligence" primaryTypographyProps={{ fontSize: '0.875rem', color: ARBINIK_COLORS.cloudWhite }} />
            </MenuItem>

            {isAdmin && (
              <MenuItem onClick={() => { handleProfileClose(); navigate('/admin/dashboard'); }} sx={{ py: 1.2 }}>
                <ListItemIcon sx={{ color: ARBINIK_COLORS.emeraldGreen, minWidth: 32 }}>
                  <AdminPanelSettingsIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText primary="Admin Command Center" primaryTypographyProps={{ fontSize: '0.875rem', color: ARBINIK_COLORS.cloudWhite }} />
              </MenuItem>
            )}

            <Divider sx={{ my: 1, borderColor: 'rgba(255, 255, 255, 0.08)' }} />

            <MenuItem onClick={handleLogout} sx={{ py: 1.2, color: ARBINIK_COLORS.crimsonRed }}>
              <ListItemIcon sx={{ color: ARBINIK_COLORS.crimsonRed, minWidth: 32 }}>
                <LogoutIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText primary="Secure Logout" primaryTypographyProps={{ fontSize: '0.875rem', fontWeight: 600 }} />
            </MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
};
