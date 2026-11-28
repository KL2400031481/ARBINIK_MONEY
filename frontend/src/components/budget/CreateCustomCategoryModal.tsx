import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Box,
  Typography,
  Chip,
  CircularProgress,
  IconButton,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import { budgetApi } from '../../api/budgetApi';
import { useNotification } from '../../context/NotificationContext';

interface CreateCustomCategoryModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const CATEGORY_TYPES = [
  { value: 'EXPENSE', label: 'Standard Expense' },
  { value: 'EMI', label: 'EMI / Loan' },
  { value: 'INSURANCE', label: 'Insurance' },
  { value: 'SAVINGS', label: 'Savings & Investment' },
  { value: 'CUSTOM', label: 'Custom Financial Goal' },
];

const PRESET_COLORS = [
  '#60A5FA', // Blue
  '#10B981', // Emerald Green
  '#F59E0B', // Amber
  '#EF4444', // Red
  '#8B5CF6', // Purple
  '#EC4899', // Pink
  '#14B8A6', // Teal
  '#F97316', // Orange
];

export const CreateCustomCategoryModal: React.FC<CreateCustomCategoryModalProps> = ({
  open,
  onClose,
  onSuccess,
}) => {
  const { showSuccess, showError } = useNotification();
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState('');
  const [type, setType] = useState('EXPENSE');
  const [color, setColor] = useState(PRESET_COLORS[0]);
  const [subName, setSubName] = useState('');
  const [subcategories, setSubcategories] = useState<string[]>([]);

  const handleAddSubcategory = () => {
    if (subName.trim() && !subcategories.includes(subName.trim())) {
      setSubcategories([...subcategories, subName.trim()]);
      setSubName('');
    }
  };

  const handleRemoveSubcategory = (index: number) => {
    setSubcategories(subcategories.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showError('Please enter a category name');
      return;
    }

    try {
      setLoading(true);
      await budgetApi.createCategory({
        name: name.trim(),
        type,
        color,
        subcategories: subcategories.length > 0 ? subcategories : undefined,
      });

      showSuccess('Custom category created successfully');
      setName('');
      setSubcategories([]);
      onSuccess();
      onClose();
    } catch (err: any) {
      showError(err.response?.data?.message || 'Failed to create category');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle sx={{ fontWeight: 700 }}>Create Financial Category</DialogTitle>
        <DialogContent dividers>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
            <TextField
              label="Category Name *"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Vacation & Travel, Home Renovation"
              fullWidth
              required
            />

            <TextField
              select
              label="Category Financial Type *"
              value={type}
              onChange={(e) => setType(e.target.value)}
              fullWidth
            >
              {CATEGORY_TYPES.map((t) => (
                <MenuItem key={t.value} value={t.value}>
                  {t.label}
                </MenuItem>
              ))}
            </TextField>

            {/* Color Accent Picker */}
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                Accent Color
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {PRESET_COLORS.map((c) => (
                  <Box
                    key={c}
                    onClick={() => setColor(c)}
                    sx={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      bgcolor: c,
                      cursor: 'pointer',
                      border: color === c ? '3px solid #FFFFFF' : '2px solid transparent',
                      boxShadow: color === c ? '0 0 8px ' + c : 'none',
                      transition: 'all 0.2s',
                    }}
                  />
                ))}
              </Box>
            </Box>

            {/* Subcategories */}
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                Subcategories (Optional)
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, mb: 1.5 }}>
                <TextField
                  size="small"
                  placeholder="e.g. Flight tickets, Hotel booking"
                  value={subName}
                  onChange={(e) => setSubName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSubcategory();
                    }
                  }}
                  fullWidth
                />
                <Button
                  variant="outlined"
                  onClick={handleAddSubcategory}
                  startIcon={<AddIcon />}
                  sx={{ textTransform: 'none', px: 2 }}
                >
                  Add
                </Button>
              </Box>

              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.8 }}>
                {subcategories.map((sub, i) => (
                  <Chip
                    key={i}
                    label={sub}
                    size="small"
                    onDelete={() => handleRemoveSubcategory(i)}
                  />
                ))}
              </Box>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onClose} disabled={loading} color="inherit">
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            startIcon={loading && <CircularProgress size={16} />}
          >
            {loading ? 'Creating...' : 'Create Category'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
