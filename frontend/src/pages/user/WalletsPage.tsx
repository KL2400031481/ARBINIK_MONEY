import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Button,
  Card,
  CircularProgress,
  IconButton,
  Tooltip,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import RefreshIcon from '@mui/icons-material/Refresh';
import { useNavigate } from 'react-router-dom';
import { walletApi, Wallet } from '../../api/walletApi';
import { useNotification } from '../../context/NotificationContext';
import { MultiCurrencyWalletCard } from '../../components/wallet/MultiCurrencyWalletCard';
import { CreateWalletModal } from '../../components/wallet/CreateWalletModal';
import { ReceiveMoneyModal } from '../../components/wallet/ReceiveMoneyModal';
import { AddMoneyModal } from '../../components/wallet/AddMoneyModal';
import { ARBINIK_COLORS, ARBINIK_GRADIENTS, ARBINIK_SHADOWS } from '../../config/designTokens';

export const WalletsPage: React.FC = () => {
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [loading, setLoading] = useState(true);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [receiveModalOpen, setReceiveModalOpen] = useState(false);
  const [depositModalOpen, setDepositModalOpen] = useState(false);
  const [depositWallet, setDepositWallet] = useState<Wallet | null>(null);
  const [selectedWallet, setSelectedWallet] = useState<Wallet | null>(null);

  const { showError, showSuccess } = useNotification();
  const navigate = useNavigate();

  const fetchWallets = async () => {
    setLoading(true);
    try {
      const data = await walletApi.listWallets();
      setWallets(data);
    } catch {
      showError('Failed to fetch digital wallets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWallets();
  }, []);

  const handleWalletCreated = (newWallet: Wallet) => {
    setWallets((prev) => [...prev, newWallet]);
  };

  const handleSend = (wallet: Wallet) => {
    navigate('/send', { state: { sourceWalletNumber: wallet.walletNumber, currency: wallet.currency } });
  };

  const handleReceive = (wallet: Wallet) => {
    setSelectedWallet(wallet);
    setReceiveModalOpen(true);
  };

  const handleConvert = (wallet: Wallet) => {
    navigate('/convert', { state: { sourceWalletNumber: wallet.walletNumber, currency: wallet.currency } });
  };

  const handleToggleStatus = async (wallet: Wallet) => {
    const nextStatus = wallet.status === 'ACTIVE' ? 'FROZEN' : 'ACTIVE';
    try {
      const updated = await walletApi.updateWalletStatus(wallet.id, { status: nextStatus });
      setWallets((prev) => prev.map((w) => (w.id === wallet.id ? updated : w)));
      showSuccess(`Wallet ${wallet.walletNumber} is now ${nextStatus}`);
    } catch {
      showError('Failed to update wallet status');
    }
  };

  const handleOpenDeposit = (wallet?: Wallet) => {
    if (wallet) {
      setSelectedWallet(wallet);
      setDepositWallet(wallet);
    } else {
      const inrWallet = wallets.find((w) => w.currency === 'INR') || wallets[0] || null;
      setDepositWallet(inrWallet);
    }
    setDepositModalOpen(true);
  };

  const handleDepositSuccess = (updatedWallet: Wallet) => {
    setWallets((prev) => prev.map((w) => (w.id === updatedWallet.id ? updatedWallet : w)));
    showSuccess(`Deposit successful! New balance: ${updatedWallet.currency} ${((updatedWallet.availableBalance) / 100).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: '#F8FAFC', fontFamily: '"Outfit", sans-serif', letterSpacing: '-0.02em' }}>
            Digital Wallets
          </Typography>
          <Typography variant="body2" sx={{ color: '#94A3B8' }}>
            Multi-currency accounts backed by authoritative double-entry ledger liability sub-ledgers.
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          <Tooltip title="Refresh Wallets">
            <IconButton
              onClick={fetchWallets}
              sx={{
                bgcolor: ARBINIK_COLORS.navyPurple,
                border: `1px solid ${ARBINIK_COLORS.goldBorder}`,
                color: ARBINIK_COLORS.vividGreen,
                '&:hover': { bgcolor: 'rgba(0, 242, 152, 0.12)', borderColor: ARBINIK_COLORS.vividGreen },
              }}
            >
              <RefreshIcon />
            </IconButton>
          </Tooltip>

          <Button
            variant="contained"
            startIcon={<AddCircleOutlineIcon />}
            onClick={() => handleOpenDeposit()}
            sx={{
              background: 'linear-gradient(135deg, #10B981 0%, #34D399 100%)',
              color: ARBINIK_COLORS.obsidianBlack,
              fontWeight: 800,
              boxShadow: '0 4px 14px rgba(16, 185, 129, 0.3)',
              '&:hover': {
                background: 'linear-gradient(135deg, #059669 0%, #10B981 100%)',
              },
            }}
          >
            Add Money
          </Button>

          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setCreateModalOpen(true)}
            sx={{
              background: ARBINIK_GRADIENTS.greenMetallic,
              color: ARBINIK_COLORS.obsidianBlack,
              fontWeight: 800,
              boxShadow: ARBINIK_SHADOWS.goldGlow,
              '&:hover': {
                boxShadow: ARBINIK_SHADOWS.goldGlowStrong,
              },
            }}
          >
            Create Currency Wallet
          </Button>
        </Box>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress sx={{ color: '#60A5FA' }} />
        </Box>
      ) : wallets.length === 0 ? (
        <Card sx={{ p: 6, textAlign: 'center', borderRadius: 4, bgcolor: '#142B49', border: '1px dashed #263B55' }}>
          <Typography variant="h5" sx={{ fontWeight: 800, color: '#F8FAFC', mb: 1 }}>
            No wallets active
          </Typography>
          <Typography variant="body2" sx={{ color: '#94A3B8', mb: 3 }}>
            Open your first digital currency wallet to begin sending, receiving and converting funds.
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setCreateModalOpen(true)}
            sx={{
              bgcolor: '#60A5FA',
              color: '#080F1C',
              fontWeight: 700,
            }}
          >
            Open Wallet Now
          </Button>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {wallets.map((wallet) => (
            <Grid item xs={12} sm={6} md={4} key={wallet.id}>
              <MultiCurrencyWalletCard
                wallet={wallet}
                onSend={handleSend}
                onReceive={handleReceive}
                onConvert={handleConvert}
                onToggleStatus={handleToggleStatus}
                onDeposit={handleOpenDeposit}
              />
            </Grid>
          ))}
        </Grid>
      )}

      <CreateWalletModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onWalletCreated={handleWalletCreated}
        existingCurrencies={wallets.map((w) => w.currency)}
      />

      <ReceiveMoneyModal
        open={receiveModalOpen}
        onClose={() => setReceiveModalOpen(false)}
        wallet={selectedWallet}
      />

      <AddMoneyModal
        open={depositModalOpen}
        onClose={() => setDepositModalOpen(false)}
        wallet={depositWallet}
        onSuccess={handleDepositSuccess}
      />
    </Box>
  );
};
