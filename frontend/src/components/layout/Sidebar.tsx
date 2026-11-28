import React, { useState } from 'react';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Box,
  Divider,
  Collapse,
  IconButton,
  Tooltip,
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import SendIcon from '@mui/icons-material/Send';
import CurrencyExchangeIcon from '@mui/icons-material/CurrencyExchange';
import HistoryIcon from '@mui/icons-material/History';
import AssessmentIcon from '@mui/icons-material/Assessment';
import PersonIcon from '@mui/icons-material/Person';
import SecurityIcon from '@mui/icons-material/Security';
import SupervisorAccountIcon from '@mui/icons-material/SupervisorAccount';
import PeopleIcon from '@mui/icons-material/People';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import FactCheckIcon from '@mui/icons-material/FactCheck';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import HealthAndSafetyIcon from '@mui/icons-material/HealthAndSafety';
import SavingsIcon from '@mui/icons-material/Savings';
import PublicIcon from '@mui/icons-material/Public';
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import CalculateIcon from '@mui/icons-material/Calculate';
import SwapCallsIcon from '@mui/icons-material/SwapCalls';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import DrawIcon from '@mui/icons-material/Draw';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import VisibilityIcon from '@mui/icons-material/Visibility';
import TrackChangesIcon from '@mui/icons-material/TrackChanges';
import CodeIcon from '@mui/icons-material/Code';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import SpeedIcon from '@mui/icons-material/Speed';
import NotificationsIcon from '@mui/icons-material/Notifications';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ARBINIK_COLORS, ARBINIK_GRADIENTS, ARBINIK_SHADOWS, ARBINIK_BRAND } from '../../config/designTokens';

interface SidebarProps {
  mobileOpen: boolean;
  onClose: () => void;
  width?: number;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  mobileOpen,
  onClose,
  width = 260,
  collapsed = false,
  onToggleCollapse,
}) => {
  const { isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Collapsible sub-sections
  const [globalPayOpen, setGlobalPayOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(true);

  const handleNavigate = (path: string) => {
    navigate(path);
    onClose();
  };

  // Primary Required Navigation Items (13 Standard Fintech Items)
  const primaryNavItems = [
    { label: 'Overview', path: '/dashboard', icon: <DashboardIcon /> },
    { label: 'My Wallets', path: '/wallets', icon: <AccountBalanceWalletIcon /> },
    { label: 'UPI Payments', path: '/global-pay/scan', icon: <QrCodeScannerIcon /> },
    { label: 'Send Money', path: '/send', icon: <SendIcon /> },
    { label: 'Receive Money', path: '/global-pay/transfer', icon: <SwapCallsIcon /> },
    { label: 'Currency Exchange', path: '/convert', icon: <CurrencyExchangeIcon /> },
    { label: 'Transactions', path: '/transactions', icon: <ReceiptLongIcon /> },
    { label: 'Financial Intelligence', path: '/ai-financial-assistant', icon: <AutoAwesomeIcon sx={{ color: ARBINIK_COLORS.electricBlue }} /> },
    { label: 'Resilience Intelligence', path: '/resilience', icon: <SpeedIcon sx={{ color: ARBINIK_COLORS.emeraldGreen }} /> },
    { label: 'Security Centre', path: '/security', icon: <SecurityIcon /> },
    { label: 'Founder Profile', path: '/about/founder', icon: <WorkspacePremiumIcon sx={{ color: ARBINIK_COLORS.royalGold }} /> },
    { label: 'Settings', path: '/profile', icon: <PersonIcon /> },
    { label: 'Help & Support', path: '/about/technology', icon: <HelpOutlineIcon /> },
  ];

  // ARBINIK Global Pay Sub-Items
  const globalPayNavItems = [
    { label: 'Global Pay Hub', path: '/global-pay', icon: <PublicIcon /> },
    { label: 'Send Globally (16 FX)', path: '/global-pay/send', icon: <SendIcon /> },
    { label: 'Scan & Pay QR', path: '/global-pay/scan', icon: <QrCodeScannerIcon /> },
    { label: 'Wallet Transfer', path: '/global-pay/transfer', icon: <SwapCallsIcon /> },
    { label: 'Beneficiaries', path: '/global-pay/beneficiaries', icon: <PeopleAltIcon /> },
    { label: 'Multi-FX Converter', path: '/global-pay/converter', icon: <CalculateIcon /> },
    { label: 'Global Transfers', path: '/global-pay/history', icon: <HistoryIcon /> },
  ];

  // About ARBINIK & CEO Founder Sub-Items
  const aboutNavItems = [
    { label: 'CEO & Founder Dashboard', path: '/about/founder', icon: <WorkspacePremiumIcon sx={{ color: ARBINIK_COLORS.royalGold }} /> },
    { label: 'Banking Cards Studio', path: '/about/cards', icon: <CreditCardIcon sx={{ color: ARBINIK_COLORS.electricBlue }} /> },
    { label: 'Signature & Documents', path: '/about/signature', icon: <DrawIcon sx={{ color: ARBINIK_COLORS.digitalCyan }} /> },
    { label: 'Platform Achievements', path: '/about/achievements', icon: <EmojiEventsIcon sx={{ color: ARBINIK_COLORS.emeraldGreen }} /> },
    { label: 'Our Vision & Mission', path: '/about/vision', icon: <VisibilityIcon /> },
    { label: 'Technology & Stack', path: '/about/technology', icon: <CodeIcon /> },
  ];

  // Admin Portal Sub-Items
  const adminNavItems = [
    { label: 'Admin Command Center', path: '/admin/dashboard', icon: <SupervisorAccountIcon /> },
    { label: 'User Management', path: '/admin/users', icon: <PeopleIcon /> },
    { label: 'Wallet Monitoring', path: '/admin/wallets', icon: <MonetizationOnIcon /> },
    { label: 'Transaction Monitoring', path: '/admin/transfers', icon: <CompareArrowsIcon /> },
    { label: 'Fraud Alerts & Risk', path: '/admin/fraud', icon: <WarningAmberIcon /> },
    { label: 'Ledger Reconciliation', path: '/admin/reconciliation', icon: <FactCheckIcon /> },
    { label: 'Security Audit Logs', path: '/admin/audit-logs', icon: <ReceiptLongIcon /> },
    { label: 'System Health & SLA', path: '/admin/health', icon: <HealthAndSafetyIcon /> },
  ];

  const renderNavItem = (item: { label: string; path: string; icon: React.ReactNode }) => {
    const active = location.pathname === item.path;
    return (
      <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
        <Tooltip title={collapsed ? item.label : ''} placement="right">
          <ListItemButton
            onClick={() => handleNavigate(item.path)}
            sx={{
              borderRadius: 2,
              py: 1,
              px: collapsed ? 1.5 : 2,
              justifyContent: collapsed ? 'center' : 'flex-start',
              bgcolor: active ? 'rgba(212, 175, 55, 0.12)' : 'transparent',
              color: active ? ARBINIK_COLORS.cloudWhite : ARBINIK_COLORS.silver,
              borderLeft: active ? `3px solid ${ARBINIK_COLORS.royalGold}` : '3px solid transparent',
              boxShadow: active ? '0 0 16px rgba(212, 175, 55, 0.15)' : 'none',
              '&:hover': {
                bgcolor: 'rgba(212, 175, 55, 0.08)',
                color: ARBINIK_COLORS.cloudWhite,
              },
            }}
          >
            <ListItemIcon
              sx={{
                color: active ? ARBINIK_COLORS.royalGold : ARBINIK_COLORS.silver,
                minWidth: collapsed ? 'auto' : 36,
                justifyContent: 'center',
                '& svg': { fontSize: 20 },
              }}
            >
              {item.icon}
            </ListItemIcon>
            {!collapsed && (
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{
                  fontSize: '0.85rem',
                  fontWeight: active ? 700 : 500,
                  letterSpacing: '0.01em',
                }}
              />
            )}
          </ListItemButton>
        </Tooltip>
      </ListItem>
    );
  };

  const content = (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: ARBINIK_COLORS.obsidianBlack,
        color: ARBINIK_COLORS.cloudWhite,
        borderRight: `1px solid ${ARBINIK_COLORS.goldBorder}`,
        overflowY: 'auto',
        overflowX: 'hidden',
        '&::-webkit-scrollbar': { width: 5 },
        '&::-webkit-scrollbar-thumb': { bgcolor: 'rgba(212, 175, 55, 0.2)', borderRadius: 3 },
      }}
    >
      {/* Brand Header */}
      <Box sx={{ p: collapsed ? 1.5 : 2.5, pb: 1, textAlign: collapsed ? 'center' : 'left' }}>
        <Box
          sx={{ display: 'flex', alignItems: 'center', gap: 1.5, cursor: 'pointer', mb: 0.5 }}
          onClick={() => handleNavigate('/dashboard')}
        >
          <Box
            sx={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              background: ARBINIK_GRADIENTS.goldMetallic,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: ARBINIK_SHADOWS.goldGlow,
              flexShrink: 0,
            }}
          >
            <Typography sx={{ fontWeight: 900, fontSize: '1.1rem', color: ARBINIK_COLORS.obsidianBlack }}>
              A
            </Typography>
          </Box>
          {!collapsed && (
            <Box>
              <Typography
                variant="subtitle1"
                sx={{
                  fontWeight: 900,
                  letterSpacing: '0.04em',
                  color: ARBINIK_COLORS.cloudWhite,
                  lineHeight: 1.1,
                }}
              >
                ARBINIK<span style={{ color: ARBINIK_COLORS.vividGreen }}>_MONEY</span>
              </Typography>
              <Typography variant="caption" sx={{ color: ARBINIK_COLORS.silver, fontSize: '0.625rem', letterSpacing: '0.08em' }}>
                DIGITAL FINTECH
              </Typography>
            </Box>
          )}
        </Box>
      </Box>

      {/* Main Navigation List */}
      <Box sx={{ px: 1.2, py: 1, flexGrow: 1 }}>
        {!collapsed && (
          <Typography variant="overline" sx={{ px: 1.5, color: ARBINIK_COLORS.royalGold, fontWeight: 800, letterSpacing: '0.12em', fontSize: '0.65rem' }}>
            FINANCIAL PLATFORM
          </Typography>
        )}
        <List sx={{ p: 0, mt: 0.5 }}>
          {primaryNavItems.map((item) => renderNavItem(item))}
        </List>

        <Divider sx={{ my: 1.5, borderColor: 'rgba(212, 175, 55, 0.15)' }} />

        {/* Global Pay Section (Collapsible) */}
        {!collapsed ? (
          <Box>
            <ListItemButton
              onClick={() => setGlobalPayOpen(!globalPayOpen)}
              sx={{ borderRadius: 2, px: 1.5, py: 0.8, color: ARBINIK_COLORS.silver, '&:hover': { bgcolor: 'rgba(255,255,255,0.04)' } }}
            >
              <ListItemIcon sx={{ color: ARBINIK_COLORS.royalGold, minWidth: 32 }}>
                <PublicIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText
                primary="Global Pay (16 FX)"
                primaryTypographyProps={{ fontSize: '0.8rem', fontWeight: 700, color: ARBINIK_COLORS.royalGold }}
              />
              {globalPayOpen ? <ExpandLess sx={{ color: ARBINIK_COLORS.silver, fontSize: 18 }} /> : <ExpandMore sx={{ color: ARBINIK_COLORS.silver, fontSize: 18 }} />}
            </ListItemButton>
            <Collapse in={globalPayOpen} timeout="auto" unmountOnExit>
              <List component="div" disablePadding sx={{ pl: 1 }}>
                {globalPayNavItems.map((item) => renderNavItem(item))}
              </List>
            </Collapse>
          </Box>
        ) : (
          <Tooltip title="Global Pay Hub" placement="right">
            <ListItemButton onClick={() => handleNavigate('/global-pay')} sx={{ justifyContent: 'center', py: 1, borderRadius: 2 }}>
              <ListItemIcon sx={{ minWidth: 'auto', color: ARBINIK_COLORS.royalGold }}>
                <PublicIcon fontSize="small" />
              </ListItemIcon>
            </ListItemButton>
          </Tooltip>
        )}

        {/* About ARBINIK Section (Founder & Vision) */}
        {!collapsed ? (
          <Box sx={{ mt: 1 }}>
            <ListItemButton
              onClick={() => setAboutOpen(!aboutOpen)}
              sx={{ borderRadius: 2, px: 1.5, py: 0.8, color: ARBINIK_COLORS.silver, '&:hover': { bgcolor: 'rgba(255,255,255,0.04)' } }}
            >
              <ListItemIcon sx={{ color: ARBINIK_COLORS.royalGold, minWidth: 32 }}>
                <WorkspacePremiumIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText
                primary="About ARBINIK_MONEY"
                primaryTypographyProps={{ fontSize: '0.8rem', fontWeight: 700, color: ARBINIK_COLORS.silver }}
              />
              {aboutOpen ? <ExpandLess sx={{ color: ARBINIK_COLORS.silver, fontSize: 18 }} /> : <ExpandMore sx={{ color: ARBINIK_COLORS.silver, fontSize: 18 }} />}
            </ListItemButton>
            <Collapse in={aboutOpen} timeout="auto" unmountOnExit>
              <List component="div" disablePadding sx={{ pl: 1 }}>
                {aboutNavItems.map((item) => renderNavItem(item))}
              </List>
            </Collapse>
          </Box>
        ) : (
          <Tooltip title="Founder Profile & Vision" placement="right">
            <ListItemButton onClick={() => handleNavigate('/about/founder')} sx={{ justifyContent: 'center', py: 1, borderRadius: 2 }}>
              <ListItemIcon sx={{ minWidth: 'auto', color: ARBINIK_COLORS.royalGold }}>
                <WorkspacePremiumIcon fontSize="small" />
              </ListItemIcon>
            </ListItemButton>
          </Tooltip>
        )}

        {/* Admin Command Center (if admin) */}
        {isAdmin && (
          <Box sx={{ mt: 1.5 }}>
            <Divider sx={{ my: 1.5, borderColor: 'rgba(220, 53, 69, 0.25)' }} />
            {!collapsed ? (
              <Box>
                <ListItemButton
                  onClick={() => setAdminOpen(!adminOpen)}
                  sx={{ borderRadius: 2, px: 1.5, py: 0.8, color: ARBINIK_COLORS.silver, '&:hover': { bgcolor: 'rgba(255,255,255,0.04)' } }}
                >
                  <ListItemIcon sx={{ color: ARBINIK_COLORS.crimsonRed, minWidth: 32 }}>
                    <SupervisorAccountIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Admin Command"
                    primaryTypographyProps={{ fontSize: '0.8rem', fontWeight: 700, color: ARBINIK_COLORS.crimsonRed }}
                  />
                  {adminOpen ? <ExpandLess sx={{ color: ARBINIK_COLORS.silver, fontSize: 18 }} /> : <ExpandMore sx={{ color: ARBINIK_COLORS.silver, fontSize: 18 }} />}
                </ListItemButton>
                <Collapse in={adminOpen} timeout="auto" unmountOnExit>
                  <List component="div" disablePadding sx={{ pl: 1 }}>
                    {adminNavItems.map((item) => renderNavItem(item))}
                  </List>
                </Collapse>
              </Box>
            ) : (
              <Tooltip title="Admin Command Center" placement="right">
                <ListItemButton onClick={() => handleNavigate('/admin/dashboard')} sx={{ justifyContent: 'center', py: 1, borderRadius: 2 }}>
                  <ListItemIcon sx={{ minWidth: 'auto', color: ARBINIK_COLORS.crimsonRed }}>
                    <SupervisorAccountIcon fontSize="small" />
                  </ListItemIcon>
                </ListItemButton>
              </Tooltip>
            )}
          </Box>
        )}
      </Box>

      {/* Collapse Toggle Footer */}
      {onToggleCollapse && (
        <Box sx={{ p: 1, borderTop: `1px solid ${ARBINIK_COLORS.goldBorder}`, textAlign: 'center' }}>
          <IconButton
            size="small"
            onClick={onToggleCollapse}
            sx={{
              color: ARBINIK_COLORS.silver,
              '&:hover': { color: ARBINIK_COLORS.royalGold, bgcolor: 'rgba(212, 175, 55, 0.1)' },
            }}
          >
            {collapsed ? <ChevronRightIcon /> : <ChevronLeftIcon />}
          </IconButton>
        </Box>
      )}
    </Box>
  );

  return (
    <Box component="nav" sx={{ width: { md: width }, flexShrink: { md: 0 } }}>
      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: 280,
            bgcolor: ARBINIK_COLORS.obsidianBlack,
            backgroundImage: 'none',
          },
        }}
      >
        {content}
      </Drawer>

      {/* Desktop Permanent Drawer */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width,
            bgcolor: ARBINIK_COLORS.obsidianBlack,
            backgroundImage: 'none',
            borderRight: `1px solid ${ARBINIK_COLORS.goldBorder}`,
            transition: 'width 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
          },
        }}
        open
      >
        {content}
      </Drawer>
    </Box>
  );
};
