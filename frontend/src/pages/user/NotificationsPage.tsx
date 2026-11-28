import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Chip,
  Button,
  Tabs,
  Tab,
  IconButton,
  Divider,
} from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import SecurityIcon from '@mui/icons-material/Security';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import { useNavigate } from 'react-router-dom';
import { ARBINIK_COLORS, ARBINIK_GRADIENTS, ARBINIK_SHADOWS } from '../../config/designTokens';
import { useNotification } from '../../context/NotificationContext';

interface AppNotification {
  id: string;
  title: string;
  desc: string;
  time: string;
  type: 'success' | 'warning' | 'info' | 'security';
  read: boolean;
  link?: string;
}

const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'n1',
    title: 'INR Deposit Confirmed',
    desc: '₹50,000.00 credited via IMPS/UPI fast clearing directly into your Primary INR Wallet.',
    time: '12 minutes ago',
    type: 'success',
    read: false,
    link: '/wallets',
  },
  {
    id: 'n2',
    title: 'AI Intelligence: Budget Alert',
    desc: 'Dining & Entertainment spending reached 78% of your monthly allocation. Tap to view AI recommendations.',
    time: '2 hours ago',
    type: 'warning',
    read: false,
    link: '/ai-financial-assistant',
  },
  {
    id: 'n3',
    title: 'New Device Login Detected',
    desc: 'Secure session authenticated from Chrome on Windows (103.212.x.x). If this was not you, lock your credentials.',
    time: '5 hours ago',
    type: 'security',
    read: false,
    link: '/security',
  },
  {
    id: 'n4',
    title: 'Cross-Currency FX Rate Alert',
    desc: 'GBP to INR mid-market treasury rate reached ₹108.45. Institutional zero-markup conversion is now active.',
    time: '1 day ago',
    type: 'info',
    read: true,
    link: '/convert',
  },
  {
    id: 'n5',
    title: 'Autonomous Ledger Audit Passed',
    desc: 'Daily double-entry journal balance verification executed with zero discrepancies across all currency sub-ledgers.',
    time: '2 days ago',
    type: 'success',
    read: true,
    link: '/resilience',
  },
];

export const NotificationsPage: React.FC = () => {
  const navigate = useNavigate();
  const { showSuccess } = useNotification();
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [tabValue, setTabValue] = useState<'ALL' | 'UNREAD' | 'SECURITY'>('ALL');

  const filtered = notifications.filter((n) => {
    if (tabValue === 'UNREAD') return !n.read;
    if (tabValue === 'SECURITY') return n.type === 'security';
    return true;
  });

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showSuccess('All notifications marked as read.');
  };

  const clearAll = () => {
    setNotifications([]);
    showSuccess('Notifications cleared.');
  };

  const markAsRead = (id: string, link?: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    if (link) navigate(link);
  };

  const getIcon = (type: AppNotification['type']) => {
    switch (type) {
      case 'success':
        return <CheckCircleOutlineIcon sx={{ color: ARBINIK_COLORS.emeraldGreen }} />;
      case 'warning':
        return <WarningAmberIcon sx={{ color: ARBINIK_COLORS.royalGold }} />;
      case 'security':
        return <SecurityIcon sx={{ color: ARBINIK_COLORS.crimsonRed }} />;
      default:
        return <AutoAwesomeIcon sx={{ color: ARBINIK_COLORS.electricBlue }} />;
    }
  };

  return (
    <Box sx={{ maxWidth: 860, mx: 'auto', color: ARBINIK_COLORS.cloudWhite, pb: 8 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
            <NotificationsIcon sx={{ color: ARBINIK_COLORS.royalGold, fontSize: 32 }} />
            <Typography variant="h4" sx={{ fontWeight: 800, color: ARBINIK_COLORS.cloudWhite, fontFamily: '"Outfit", sans-serif', letterSpacing: '-0.02em' }}>
              Notifications & Security Alerts
            </Typography>
          </Box>
          <Typography variant="body2" sx={{ color: ARBINIK_COLORS.silver }}>
            Live financial updates, AI budget alerts, session security notices, and ledger settlements.
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<DoneAllIcon />}
            onClick={markAllAsRead}
            sx={{
              borderColor: 'rgba(212, 175, 55, 0.4)',
              color: ARBINIK_COLORS.royalGold,
              fontWeight: 700,
              '&:hover': { borderColor: ARBINIK_COLORS.royalGold, bgcolor: 'rgba(212, 175, 55, 0.1)' },
            }}
          >
            Mark All Read
          </Button>
          <Button
            variant="outlined"
            size="small"
            startIcon={<DeleteOutlineIcon />}
            onClick={clearAll}
            sx={{
              borderColor: 'rgba(220, 53, 69, 0.4)',
              color: '#F87171',
              fontWeight: 700,
              '&:hover': { borderColor: '#F87171', bgcolor: 'rgba(220, 53, 69, 0.1)' },
            }}
          >
            Clear All
          </Button>
        </Box>
      </Box>

      {/* Filter Tabs */}
      <Card sx={{ bgcolor: ARBINIK_COLORS.midnightBlue, border: '1px solid rgba(212, 175, 55, 0.2)', borderRadius: 3, boxShadow: ARBINIK_SHADOWS.cardElevated }}>
        <Box sx={{ borderBottom: '1px solid rgba(255, 255, 255, 0.08)', px: 2 }}>
          <Tabs
            value={tabValue}
            onChange={(_, val) => setTabValue(val)}
            textColor="inherit"
            sx={{
              '& .MuiTabs-indicator': { bgcolor: ARBINIK_COLORS.royalGold, height: 3 },
              '& .MuiTab-root': {
                color: ARBINIK_COLORS.silver,
                fontWeight: 700,
                fontSize: '0.9rem',
                textTransform: 'none',
                minWidth: 100,
                '&.Mui-selected': { color: ARBINIK_COLORS.royalGold },
              },
            }}
          >
            <Tab label={`All (${notifications.length})`} value="ALL" />
            <Tab label={`Unread (${notifications.filter((n) => !n.read).length})`} value="UNREAD" />
            <Tab label="Security & Logins" value="SECURITY" />
          </Tabs>
        </Box>

        <CardContent sx={{ p: 0 }}>
          {filtered.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 8 }}>
              <NotificationsIcon sx={{ fontSize: 48, color: ARBINIK_COLORS.silver, opacity: 0.4, mb: 1.5 }} />
              <Typography variant="h6" sx={{ color: ARBINIK_COLORS.cloudWhite, fontWeight: 700 }}>
                No notifications in this category
              </Typography>
              <Typography variant="body2" sx={{ color: ARBINIK_COLORS.silver, mt: 0.5 }}>
                You are completely up to date with all financial activities.
              </Typography>
            </Box>
          ) : (
            <List disablePadding>
              {filtered.map((item, idx) => (
                <React.Fragment key={item.id}>
                  <ListItem
                    onClick={() => markAsRead(item.id, item.link)}
                    sx={{
                      p: 2.5,
                      cursor: 'pointer',
                      bgcolor: item.read ? 'transparent' : 'rgba(212, 175, 55, 0.05)',
                      borderLeft: item.read ? '4px solid transparent' : `4px solid ${ARBINIK_COLORS.royalGold}`,
                      '&:hover': { bgcolor: 'rgba(212, 175, 55, 0.08)' },
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 2,
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 40, mt: 0.5 }}>{getIcon(item.type)}</ListItemIcon>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5, flexWrap: 'wrap', gap: 1 }}>
                          <Typography variant="subtitle1" sx={{ fontWeight: item.read ? 600 : 800, color: ARBINIK_COLORS.cloudWhite }}>
                            {item.title}
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {!item.read && (
                              <Chip
                                label="NEW"
                                size="small"
                                sx={{
                                  bgcolor: 'rgba(212, 175, 55, 0.15)',
                                  color: ARBINIK_COLORS.royalGold,
                                  fontWeight: 800,
                                  fontSize: '0.65rem',
                                  height: 20,
                                  border: '1px solid rgba(212, 175, 55, 0.3)',
                                }}
                              />
                            )}
                            <Typography variant="caption" sx={{ color: ARBINIK_COLORS.silver }}>
                              {item.time}
                            </Typography>
                          </Box>
                        </Box>
                      }
                      secondary={
                        <Typography variant="body2" sx={{ color: ARBINIK_COLORS.silver, lineHeight: 1.5 }}>
                          {item.desc}
                        </Typography>
                      }
                    />
                  </ListItem>
                  {idx < filtered.length - 1 && <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.05)' }} />}
                </React.Fragment>
              ))}
            </List>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};
export default NotificationsPage;
