import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  IconButton,
  Tooltip,
  Chip,
  Button,
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import SendIcon from '@mui/icons-material/Send';
import QrCode2Icon from '@mui/icons-material/QrCode2';
import CurrencyExchangeIcon from '@mui/icons-material/CurrencyExchange';
import AcUnitIcon from '@mui/icons-material/AcUnit';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import { Wallet } from '../../api/walletApi';
import { formatMoney } from '../../api/client';
import { useNotification } from '../../context/NotificationContext';

interface MultiCurrencyWalletCardProps {
  wallet: Wallet;
  onSend: (wallet: Wallet) => void;
  onReceive: (wallet: Wallet) => void;
  onConvert: (wallet: Wallet) => void;
  onToggleStatus: (wallet: Wallet) => void;
  onDeposit?: (wallet: Wallet) => void;
}

interface CurrencyMeta {
  name: string;
  symbol: string;
  accent: string;
  subtleAccentBg: string;
  badgeBorder: string;
}

const CURRENCY_CONFIG: Record<string, CurrencyMeta> = {
  INR: {
    name: 'Indian Rupee',
    symbol: '₹',
    accent: '#00F298', // Vivid Emerald Green
    subtleAccentBg: 'rgba(0, 242, 152, 0.15)',
    badgeBorder: 'rgba(0, 242, 152, 0.4)',
  },
  USD: {
    name: 'US Dollar',
    symbol: '$',
    accent: '#10B981', // Emerald Green
    subtleAccentBg: 'rgba(16, 185, 129, 0.15)',
    badgeBorder: 'rgba(16, 185, 129, 0.4)',
  },
  EUR: {
    name: 'Euro',
    symbol: '€',
    accent: '#8B5CF6', // Electric Navy Purple
    subtleAccentBg: 'rgba(139, 92, 246, 0.15)',
    badgeBorder: 'rgba(139, 92, 246, 0.4)',
  },
  GBP: {
    name: 'British Pound',
    symbol: '£',
    accent: '#38BDF8', // Cyan Blue
    subtleAccentBg: 'rgba(56, 189, 248, 0.15)',
    badgeBorder: 'rgba(56, 189, 248, 0.4)',
  },
  AED: {
    name: 'UAE Dirham',
    symbol: 'د.إ',
    accent: '#A78BFA', // Soft Purple
    subtleAccentBg: 'rgba(167, 139, 250, 0.15)',
    badgeBorder: 'rgba(167, 139, 250, 0.4)',
  },
  JPY: {
    name: 'Japanese Yen',
    symbol: '¥',
    accent: '#F472B6', // Orchid Pink
    subtleAccentBg: 'rgba(244, 114, 182, 0.15)',
    badgeBorder: 'rgba(244, 114, 182, 0.4)',
  },
};

export const MultiCurrencyWalletCard: React.FC<MultiCurrencyWalletCardProps> = ({
  wallet,
  onSend,
  onReceive,
  onConvert,
  onToggleStatus,
  onDeposit,
}) => {
  const { showSuccess } = useNotification();
  const config = CURRENCY_CONFIG[wallet.currency] || {
    name: wallet.currency,
    symbol: wallet.currency.charAt(0),
    accent: '#60A5FA',
    subtleAccentBg: 'rgba(96, 165, 250, 0.12)',
    badgeBorder: 'rgba(96, 165, 250, 0.3)',
  };
  const isFrozen = wallet.status === 'FROZEN';

  const copyWalletNumber = () => {
    navigator.clipboard.writeText(wallet.walletNumber);
    showSuccess(`Wallet ID copied: ${wallet.walletNumber}`);
  };

  return (
    <Card
      sx={{
        borderRadius: '16px',
        bgcolor: '#142B49', // Premium banking Card background: #142B49
        background: 'linear-gradient(180deg, #183354 0%, #142B49 100%)',
        border: '1px solid #263B55', // Border: #263B55
        borderTop: `3px solid ${config.accent}`, // Currency accent indicator line
        boxShadow: '0 8px 24px rgba(4, 15, 28, 0.45)',
        height: '100%',
        minHeight: '280px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        transition: 'all 0.25s ease-in-out',
        position: 'relative',
        overflow: 'hidden',
        boxSizing: 'border-box',
        '&:hover': {
          transform: 'translateY(-3px)',
          boxShadow: '0 12px 30px rgba(4, 15, 28, 0.65)',
          borderColor: config.accent,
        },
      }}
    >
      <CardContent
        sx={{
          p: { xs: '18px !important', sm: '22px !important' }, // Balanced internal padding
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          justifyContent: 'space-between',
          gap: 2,
          boxSizing: 'border-box',
        }}
      >
        {/* SECTION 1: HEADER (Currency Icon, Name, Active Status, Freeze Toggle) */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          {/* Left: Icon & Name */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: '12px',
                bgcolor: config.subtleAccentBg,
                border: `1px solid ${config.badgeBorder}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: '1.25rem',
                color: config.accent,
                flexShrink: 0,
              }}
            >
              {config.symbol}
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant="subtitle1"
                sx={{
                  fontWeight: 700,
                  color: '#F8FAFC', // Primary text: #F8FAFC
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  lineHeight: 1.2,
                }}
              >
                {config.name}
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: '#94A3B8', // Secondary text: #94A3B8
                  fontWeight: 600,
                  letterSpacing: '0.04em',
                  display: 'block',
                }}
              >
                {wallet.currency} WALLET
              </Typography>
            </Box>
          </Box>

          {/* Right: Status badge & Freeze toggle */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
            <Chip
              label={wallet.status}
              size="small"
              icon={
                isFrozen ? (
                  <AcUnitIcon sx={{ fontSize: '13px !important', color: '#EF4444' }} />
                ) : (
                  <CheckCircleOutlineIcon sx={{ fontSize: '13px !important', color: '#22C55E' }} />
                )
              }
              sx={{
                bgcolor: isFrozen ? 'rgba(239, 68, 68, 0.12)' : 'rgba(34, 197, 94, 0.12)',
                color: isFrozen ? '#EF4444' : '#22C55E', // Success: #22C55E
                fontWeight: 700,
                fontSize: '0.7rem',
                height: '24px',
                border: `1px solid ${isFrozen ? 'rgba(239, 68, 68, 0.3)' : 'rgba(34, 197, 94, 0.3)'}`,
              }}
            />
            <Tooltip title={isFrozen ? 'Unfreeze Wallet' : 'Freeze Wallet'}>
              <IconButton
                size="small"
                onClick={() => onToggleStatus(wallet)}
                sx={{
                  width: 28,
                  height: 28,
                  borderRadius: '8px',
                  border: '1px solid #263B55',
                  bgcolor: 'rgba(255, 255, 255, 0.03)',
                  color: isFrozen ? '#EF4444' : '#94A3B8',
                  '&:hover': {
                    bgcolor: 'rgba(255, 255, 255, 0.08)',
                    color: isFrozen ? '#F87171' : '#F8FAFC',
                    borderColor: isFrozen ? '#EF4444' : '#60A5FA',
                  },
                }}
              >
                <AcUnitIcon sx={{ fontSize: 14 }} />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>

        {/* SECTION 2: BALANCE & WALLET ID */}
        <Box sx={{ my: 'auto', py: 1 }}>
          <Typography
            variant="caption"
            sx={{
              color: '#94A3B8', // Secondary text: #94A3B8
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              fontWeight: 600,
              display: 'block',
              mb: 0.5,
              fontSize: '0.72rem',
            }}
          >
            AVAILABLE BALANCE
          </Typography>

          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              fontFamily: '"Outfit", sans-serif',
              letterSpacing: '-0.02em',
              color: '#F8FAFC', // Primary text: #F8FAFC
              lineHeight: 1.15,
              wordBreak: 'break-word',
            }}
          >
            {formatMoney(wallet.availableBalance, wallet.currency)}
          </Typography>

          {wallet.reservedBalance > 0 && (
            <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block', mt: 0.5, fontSize: '0.72rem' }}>
              Reserved: {formatMoney(wallet.reservedBalance, wallet.currency)}
            </Typography>
          )}

          {/* Wallet ID and Add Funds quick button */}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, mt: 1.2 }}>
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.8,
                bgcolor: '#080F1C', // Main background: #080F1C
                border: '1px solid #263B55', // Border: #263B55
                borderRadius: '8px',
                py: 0.35,
                px: 1,
                maxWidth: '100%',
                boxSizing: 'border-box',
              }}
            >
              <Typography
                variant="caption"
                sx={{
                  fontFamily: 'monospace',
                  color: '#94A3B8',
                  fontSize: '0.72rem',
                  letterSpacing: '0.02em',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {wallet.walletNumber}
              </Typography>
              <Tooltip title="Copy Wallet ID">
                <IconButton
                  size="small"
                  onClick={copyWalletNumber}
                  sx={{
                    color: config.accent,
                    p: 0.2,
                    '&:hover': { color: '#F8FAFC' },
                  }}
                >
                  <ContentCopyIcon sx={{ fontSize: 12 }} />
                </IconButton>
              </Tooltip>
            </Box>

            {onDeposit && (
              <Button
                size="small"
                variant="outlined"
                disabled={isFrozen}
                onClick={() => onDeposit(wallet)}
                startIcon={<AddCircleOutlineIcon sx={{ fontSize: '13px !important' }} />}
                sx={{
                  height: '28px',
                  borderRadius: '8px',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  textTransform: 'none',
                  px: 1.2,
                  py: 0,
                  color: '#22C55E',
                  bgcolor: 'rgba(34, 197, 94, 0.08)',
                  borderColor: 'rgba(34, 197, 94, 0.3)',
                  '&:hover': {
                    bgcolor: 'rgba(34, 197, 94, 0.18)',
                    borderColor: '#22C55E',
                  },
                }}
              >
                + Add Money
              </Button>
            )}
          </Box>
        </Box>

        {/* SECTION 3: BUTTON SIZE FIX (Send, Receive, Convert) */}
        {/* Equal widths, 44px height, 12px border radius, 10px gap, 13px font, flexbox/grid layout */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '10px',
            alignItems: 'center',
            pt: 1.8,
            borderTop: '1px solid #263B55', // Border: #263B55
            width: '100%',
            boxSizing: 'border-box',
          }}
        >
          {/* 1. SEND BUTTON */}
          <Button
            variant="contained"
            disabled={isFrozen}
            onClick={() => onSend(wallet)}
            sx={{
              height: '44px',
              minHeight: '44px',
              borderRadius: '12px',
              fontSize: '13px',
              fontWeight: 600,
              textTransform: 'none',
              px: 0.5,
              whiteSpace: 'nowrap',
              minWidth: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              bgcolor: 'rgba(96, 165, 250, 0.12)',
              color: '#60A5FA', // INR / Action Blue accent: #60A5FA
              border: '1px solid rgba(96, 165, 250, 0.3)',
              boxShadow: 'none',
              '&:hover': {
                bgcolor: 'rgba(96, 165, 250, 0.22)',
                borderColor: '#60A5FA',
                boxShadow: '0 4px 12px rgba(96, 165, 250, 0.25)',
              },
              '&:disabled': {
                bgcolor: 'rgba(255, 255, 255, 0.04)',
                color: 'rgba(148, 163, 184, 0.4)',
                borderColor: 'transparent',
              },
            }}
          >
            <SendIcon sx={{ fontSize: 14 }} />
            Send
          </Button>

          {/* 2. RECEIVE BUTTON */}
          <Button
            variant="contained"
            onClick={() => onReceive(wallet)}
            sx={{
              height: '44px',
              minHeight: '44px',
              borderRadius: '12px',
              fontSize: '13px',
              fontWeight: 600,
              textTransform: 'none',
              px: 0.5,
              whiteSpace: 'nowrap',
              minWidth: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              bgcolor: 'rgba(16, 185, 129, 0.12)',
              color: '#10B981', // USD / Emerald accent: #10B981
              border: '1px solid rgba(16, 185, 129, 0.3)',
              boxShadow: 'none',
              '&:hover': {
                bgcolor: 'rgba(16, 185, 129, 0.22)',
                borderColor: '#10B981',
                boxShadow: '0 4px 12px rgba(16, 185, 129, 0.25)',
              },
            }}
          >
            <QrCode2Icon sx={{ fontSize: 15 }} />
            Receive
          </Button>

          {/* 3. CONVERT BUTTON */}
          <Button
            variant="contained"
            disabled={isFrozen}
            onClick={() => onConvert(wallet)}
            sx={{
              height: '44px',
              minHeight: '44px',
              borderRadius: '12px',
              fontSize: '13px',
              fontWeight: 600,
              textTransform: 'none',
              px: 0.5,
              whiteSpace: 'nowrap',
              minWidth: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              bgcolor: 'rgba(245, 185, 66, 0.12)',
              color: '#F5B942', // EUR / Gold accent: #F5B942
              border: '1px solid rgba(245, 185, 66, 0.3)',
              boxShadow: 'none',
              '&:hover': {
                bgcolor: 'rgba(245, 185, 66, 0.22)',
                borderColor: '#F5B942',
                boxShadow: '0 4px 12px rgba(245, 185, 66, 0.25)',
              },
              '&:disabled': {
                bgcolor: 'rgba(255, 255, 255, 0.04)',
                color: 'rgba(148, 163, 184, 0.4)',
                borderColor: 'transparent',
              },
            }}
          >
            <CurrencyExchangeIcon sx={{ fontSize: 14 }} />
            Convert
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};
