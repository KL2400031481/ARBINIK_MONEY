import React, { useRef, useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  IconButton,
  Tooltip,
  Paper,
  Stack,
  Alert,
} from '@mui/material';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import EditIcon from '@mui/icons-material/Edit';

export const SIGNATURE_STORAGE_KEY = 'arbinik_founder_signature';

export interface SignatureUploadProps {
  signatureUrl?: string | null;
  onSignatureChange?: (signatureUrl: string | null) => void;
  compact?: boolean;
}

export const SignatureUpload: React.FC<SignatureUploadProps> = ({
  signatureUrl: controlledUrl,
  onSignatureChange,
  compact = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [internalUrl, setInternalUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const activeUrl = controlledUrl !== undefined ? controlledUrl : internalUrl;

  // Load from localStorage on mount if not already supplied
  useEffect(() => {
    const saved = localStorage.getItem(SIGNATURE_STORAGE_KEY);
    if (saved) {
      if (onSignatureChange) onSignatureChange(saved);
      setInternalUrl(saved);
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file (PNG, JPG, or SVG).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be under 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      try {
        localStorage.setItem(SIGNATURE_STORAGE_KEY, result);
      } catch {
        // quota exceeded fallback
      }
      if (onSignatureChange) onSignatureChange(result);
      setInternalUrl(result);
    };
    reader.onerror = () => {
      setError('Failed to read signature image.');
    };
    reader.readAsDataURL(file);

    // Reset input so same file can be re-selected if replaced
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemove = () => {
    localStorage.removeItem(SIGNATURE_STORAGE_KEY);
    if (onSignatureChange) onSignatureChange(null);
    setInternalUrl(null);
    setError(null);
  };

  const triggerUpload = () => {
    fileInputRef.current?.click();
  };

  return (
    <Box sx={{ width: '100%' }}>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/png, image/jpeg, image/webp, image/svg+xml"
        style={{ display: 'none' }}
      />

      {error && (
        <Alert severity="error" sx={{ mb: 1.5, py: 0.5, bgcolor: 'rgba(239, 68, 68, 0.1)', color: '#F87171' }}>
          {error}
        </Alert>
      )}

      {activeUrl ? (
        <Paper
          elevation={0}
          sx={{
            p: 2,
            bgcolor: 'rgba(16, 27, 53, 0.7)',
            border: '1px solid rgba(32, 191, 229, 0.3)',
            borderRadius: 2.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexGrow: 1, minWidth: 0 }}>
            {/* Signature Preview Canvas Box */}
            <Box
              sx={{
                width: 140,
                height: 52,
                bgcolor: '#FFFFFF',
                borderRadius: 1.5,
                p: 0.5,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px dashed #20BFE5',
                overflow: 'hidden',
                flexShrink: 0,
              }}
            >
              <Box
                component="img"
                src={activeUrl}
                alt="Uploaded Founder Signature"
                sx={{
                  maxWidth: '100%',
                  maxHeight: '100%',
                  objectFit: 'contain',
                  filter: 'contrast(1.2)',
                }}
              />
            </Box>

            <Box sx={{ minWidth: 0 }}>
              <Stack direction="row" spacing={0.8} alignItems="center">
                <CheckCircleOutlineIcon sx={{ color: '#20BFE5', fontSize: 18 }} />
                <Typography variant="subtitle2" sx={{ color: '#FFFFFF', fontWeight: 700 }}>
                  Signature Active
                </Typography>
              </Stack>
              <Typography variant="caption" noWrap sx={{ color: '#A1A1AA', display: 'block' }}>
                Displayed on the reverse side of all cards
              </Typography>
            </Box>
          </Box>

          <Stack direction="row" spacing={1}>
            <Tooltip title="Replace Signature">
              <Button
                size="small"
                variant="outlined"
                startIcon={<EditIcon sx={{ fontSize: 16 }} />}
                onClick={triggerUpload}
                sx={{
                  borderColor: 'rgba(32, 191, 229, 0.4)',
                  color: '#20BFE5',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  py: 0.6,
                  '&:hover': { borderColor: '#20BFE5', bgcolor: 'rgba(32, 191, 229, 0.1)' },
                }}
              >
                Replace
              </Button>
            </Tooltip>
            <Tooltip title="Remove Signature (revert to placeholder)">
              <IconButton
                size="small"
                onClick={handleRemove}
                sx={{
                  color: '#A1A1AA',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  '&:hover': { color: '#EF4444', borderColor: '#EF4444', bgcolor: 'rgba(239, 68, 68, 0.1)' },
                }}
              >
                <DeleteOutlineIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Stack>
        </Paper>
      ) : (
        <Paper
          elevation={0}
          sx={{
            p: compact ? 2 : 2.5,
            bgcolor: 'rgba(16, 27, 53, 0.5)',
            border: '1.5px dashed rgba(36, 91, 219, 0.4)',
            borderRadius: 2.5,
            textAlign: 'center',
            transition: 'all 0.2s ease',
            '&:hover': { borderColor: '#20BFE5', bgcolor: 'rgba(36, 91, 219, 0.08)' },
          }}
        >
          <Box sx={{ maxWidth: 440, mx: 'auto' }}>
            <Typography variant="subtitle2" sx={{ color: '#FFFFFF', fontWeight: 700, mb: 0.5 }}>
              Founder Signature Upload
            </Typography>
            <Typography variant="body2" sx={{ color: '#A1A1AA', fontSize: '0.8rem', mb: 1.8 }}>
              Upload your original signature image (transparent PNG recommended) to render naturally onto the back of your card. Until uploaded, a clean placeholder reads <strong>SIGNATURE</strong>.
            </Typography>
            <Button
              variant="contained"
              size="small"
              startIcon={<UploadFileIcon />}
              onClick={triggerUpload}
              sx={{
                bgcolor: '#245BDB',
                color: '#FFFFFF',
                fontWeight: 800,
                fontSize: '0.82rem',
                py: 0.8,
                px: 2.5,
                borderRadius: 2,
                boxShadow: '0 4px 16px rgba(36, 91, 219, 0.35)',
                '&:hover': { bgcolor: '#1A4AB8' },
              }}
            >
              Upload Official Signature
            </Button>
          </Box>
        </Paper>
      )}
    </Box>
  );
};
