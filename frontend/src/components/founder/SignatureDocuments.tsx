import React, { useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Stack,
  Chip,
  Button,
  Divider,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  IconButton,
} from '@mui/material';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import DrawIcon from '@mui/icons-material/Draw';
import DescriptionIcon from '@mui/icons-material/Description';
import KeyIcon from '@mui/icons-material/VpnKey';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import DownloadIcon from '@mui/icons-material/Download';
import SecurityIcon from '@mui/icons-material/Security';
import { SignatureUpload } from './SignatureUpload';
import founderSignatureSrc from '../../assets/founder-signature.jpg';
import { ARBINIK_BRAND } from '../../config/designTokens';

export const SignatureDocuments: React.FC = () => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = (text: string, keyName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(keyName);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const corporateDocuments = [
    {
      id: 'DOC-FNDR-01',
      title: 'Certificate of Founder Identification',
      ref: 'ABK-FNDR-2026-0001',
      issuer: 'ARBINIK Digital Financial Technologies',
      date: 'January 15, 2026',
      status: 'VERIFIED',
      hash: 'sha256:7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069',
    },
    {
      id: 'DOC-LDGR-02',
      title: 'Dual-Key Ledger Authority Resolution',
      ref: 'ABK-RES-2026-LEDGER',
      issuer: 'PostgreSQL ACID Financial Ledger Board',
      date: 'February 01, 2026',
      status: 'ACTIVE',
      hash: 'sha256:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    },
    {
      id: 'DOC-GLOB-03',
      title: 'Global Multi-Currency 16-FX Charter',
      ref: 'ABK-FX-16-CURRENCIES',
      issuer: 'Global Pay International Clearing Gateway',
      date: 'March 10, 2026',
      status: 'AUTHENTICATED',
      hash: 'sha256:ca978112ca1bbdcafac231b39a23dc4da786eff8147c4e72b9807785afee48bb',
    },
    {
      id: 'DOC-SRE-04',
      title: 'System Resilience & Fault-Tolerance SLA Protocol',
      ref: 'ABK-SRE-9999-SLA',
      issuer: 'Prometheus & Grafana Reliability Engineering',
      date: 'April 02, 2026',
      status: 'MONITORED',
      hash: 'sha256:18ac3e7343f016890c510e93f935261169d9e3f565436429830faf0934f4f8e4',
    },
  ];

  return (
    <Box sx={{ color: '#FFFFFF' }}>
      {/* CEO Signature Showcase & Upload Studio */}
      <Card
        sx={{
          bgcolor: '#0B1F3A',
          border: '1.5px solid rgba(36, 200, 245, 0.25)',
          borderRadius: 4,
          mb: 4,
          p: { xs: 2.5, sm: 3.5 },
          boxShadow: '0 16px 40px rgba(7, 21, 43, 0.8)',
        }}
      >
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} justifyContent="space-between" alignItems={{ xs: 'flex-start', md: 'center' }} sx={{ mb: 2.5 }}>
          <Box>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.8 }}>
              <Chip
                icon={<DrawIcon sx={{ fontSize: '14px !important', color: '#24C8F5' }} />}
                label="OFFICIAL SIGNATURE REGISTRY"
                size="small"
                sx={{
                  bgcolor: 'rgba(36, 200, 245, 0.12)',
                  color: '#24C8F5',
                  fontWeight: 800,
                  fontSize: '0.72rem',
                  border: '1px solid rgba(36, 200, 245, 0.35)',
                }}
              />
              <Chip
                icon={<CheckCircleIcon sx={{ fontSize: '13px !important', color: '#10B981' }} />}
                label="VERIFIED FOR CARDS"
                size="small"
                sx={{
                  bgcolor: 'rgba(16, 185, 129, 0.15)',
                  color: '#10B981',
                  fontWeight: 800,
                  fontSize: '0.72rem',
                  border: '1px solid rgba(16, 185, 129, 0.35)',
                }}
              />
            </Stack>
            <Typography variant="h5" sx={{ fontWeight: 800, fontFamily: '"Outfit", sans-serif', color: '#FFFFFF' }}>
              CEO & Founder Authorized Signature
            </Typography>
            <Typography variant="body2" sx={{ color: '#DCEBFF', mt: 0.3 }}>
              Official signature of Nikhil Kumar, authorized for ARBINIK_MONEY Founder Membership and Global Debit Card issuance.
            </Typography>
          </Box>
        </Stack>

        <Grid container spacing={3} alignItems="center">
          {/* Official Signature Frame */}
          <Grid item xs={12} md={6}>
            <Box
              sx={{
                p: 3,
                bgcolor: '#07152B',
                borderRadius: 3,
                border: '1.5px solid rgba(36, 200, 245, 0.3)',
                boxShadow: 'inset 0 2px 10px rgba(0, 0, 0, 0.5)',
                textAlign: 'center',
              }}
            >
              <Typography variant="caption" sx={{ color: '#DCEBFF', fontWeight: 700, letterSpacing: '0.08em', display: 'block', mb: 1.5 }}>
                REGISTERED SIGNATURE SPECIMEN
              </Typography>

              {/* White Signature Plaque */}
              <Box
                sx={{
                  width: '100%',
                  height: 120,
                  bgcolor: '#FFFFFF',
                  borderRadius: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  position: 'relative',
                  border: '1px solid rgba(36, 200, 245, 0.4)',
                  boxShadow: '0 4px 16px rgba(0, 0, 0, 0.25)',
                }}
              >
                <Box
                  component="img"
                  src={founderSignatureSrc}
                  alt="Nikhil Kumar — Official CEO Signature"
                  sx={{
                    width: 220,
                    height: 220,
                    objectFit: 'contain',
                    transform: 'rotate(-90deg) scale(1.15)',
                    mixBlendMode: 'multiply',
                    filter: 'contrast(180%) brightness(105%)',
                    userSelect: 'none',
                    pointerEvents: 'none',
                  }}
                />
              </Box>

              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 1.5 }}>
                <Typography variant="caption" sx={{ color: '#FFFFFF', fontWeight: 700 }}>
                  Signatory: Nikhil Kumar (NIK)
                </Typography>
                <Typography variant="caption" sx={{ color: '#24C8F5', fontWeight: 700 }}>
                  CEO & Founder
                </Typography>
              </Stack>
            </Box>
          </Grid>

          {/* Signature Upload / Replace Tool */}
          <Grid item xs={12} md={6}>
            <Box>
              <Typography variant="subtitle2" sx={{ color: '#FFFFFF', fontWeight: 700, mb: 1 }}>
                Update or Replace Signature
              </Typography>
              <Typography variant="body2" sx={{ color: '#DCEBFF', fontSize: '0.82rem', mb: 2 }}>
                Upload a transparent PNG scan of your handwritten signature to override the default on your digital card previews. Stored securely in your local browser registry.
              </Typography>
              <SignatureUpload compact={true} />
            </Box>
          </Grid>
        </Grid>
      </Card>

      {/* Corporate Verification & Legal Documents */}
      <Card
        sx={{
          bgcolor: '#0B1F3A',
          border: '1px solid rgba(36, 200, 245, 0.2)',
          borderRadius: 4,
          p: { xs: 2.5, sm: 3 },
          boxShadow: '0 12px 32px rgba(7, 21, 43, 0.7)',
        }}
      >
        <Box sx={{ mb: 2 }}>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
            <DescriptionIcon sx={{ color: '#24C8F5', fontSize: 22 }} />
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#FFFFFF', fontFamily: '"Outfit", sans-serif' }}>
              Verified Corporate Identity & Architectural Documents
            </Typography>
          </Stack>
          <Typography variant="body2" sx={{ color: '#DCEBFF', fontSize: '0.85rem' }}>
            Cryptographically sealed and signed records validating project governance under Nikhil Kumar.
          </Typography>
        </Box>

        <TableContainer component={Paper} elevation={0} sx={{ bgcolor: '#07152B', borderRadius: 2.5, border: '1px solid rgba(255, 255, 255, 0.08)' }}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ '& th': { color: '#24C8F5', fontWeight: 800, borderBottom: '1px solid rgba(36, 200, 245, 0.2)' } }}>
                <TableCell>DOCUMENT TITLE</TableCell>
                <TableCell>REFERENCE ID</TableCell>
                <TableCell>ISSUING AUTHORITY</TableCell>
                <TableCell>DATE</TableCell>
                <TableCell>STATUS</TableCell>
                <TableCell align="right">SHA-256 HASH</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {corporateDocuments.map((doc) => (
                <TableRow
                  key={doc.id}
                  sx={{
                    '& td': { borderBottom: '1px solid rgba(255, 255, 255, 0.05)', color: '#FFFFFF', py: 1.5 },
                    '&:hover': { bgcolor: 'rgba(36, 200, 245, 0.05)' },
                  }}
                >
                  <TableCell sx={{ fontWeight: 700 }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <SecurityIcon sx={{ fontSize: 16, color: '#24C8F5' }} />
                      <Typography variant="body2" sx={{ fontWeight: 700, color: '#FFFFFF' }}>
                        {doc.title}
                      </Typography>
                    </Stack>
                  </TableCell>
                  <TableCell sx={{ fontFamily: 'monospace', color: '#24C8F5', fontWeight: 700 }}>
                    {doc.ref}
                  </TableCell>
                  <TableCell sx={{ color: '#DCEBFF' }}>{doc.issuer}</TableCell>
                  <TableCell sx={{ color: '#DCEBFF' }}>{doc.date}</TableCell>
                  <TableCell>
                    <Chip
                      label={doc.status}
                      size="small"
                      sx={{
                        bgcolor: 'rgba(16, 185, 129, 0.15)',
                        color: '#10B981',
                        border: '1px solid rgba(16, 185, 129, 0.3)',
                        fontWeight: 800,
                        fontSize: '0.65rem',
                      }}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Stack direction="row" spacing={0.5} justifyContent="flex-end" alignItems="center">
                      <Typography variant="caption" sx={{ fontFamily: 'monospace', color: '#64748B', maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {doc.hash.substring(0, 16)}...
                      </Typography>
                      <Tooltip title={copiedKey === doc.id ? 'Copied!' : 'Copy SHA-256 Hash'}>
                        <IconButton size="small" onClick={() => handleCopy(doc.hash, doc.id)} sx={{ color: copiedKey === doc.id ? '#10B981' : '#DCEBFF' }}>
                          {copiedKey === doc.id ? <CheckCircleIcon fontSize="inherit" /> : <ContentCopyIcon fontSize="inherit" />}
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Box>
  );
};
