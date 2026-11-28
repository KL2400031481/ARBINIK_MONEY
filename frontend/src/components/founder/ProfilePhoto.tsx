import React from 'react';
import { Box, SxProps, Theme } from '@mui/material';
import founderPhoto from '../../assets/founder-nikhil-kumar.jpg';

export interface ProfilePhotoProps {
  variant?: 'hero' | 'card' | 'avatar' | 'badge';
  width?: number | string;
  height?: number | string;
  borderRadius?: number | string;
  showBorder?: boolean;
  borderColor?: string;
  showGlow?: boolean;
  sx?: SxProps<Theme>;
}

export const ProfilePhoto: React.FC<ProfilePhotoProps> = ({
  variant = 'hero',
  width,
  height,
  borderRadius,
  showBorder = true,
  borderColor = '#20BFE5', // Digital Cyan
  showGlow = true,
  sx = {},
}) => {
  // Preset dimensions based on variant
  const getDimensions = () => {
    switch (variant) {
      case 'card':
        return {
          w: width || 88,
          h: height || 108,
          r: borderRadius || 8,
          border: '1.5px solid rgba(32, 191, 229, 0.45)',
          glow: '0 0 14px rgba(32, 191, 229, 0.25)',
        };
      case 'avatar':
        return {
          w: width || 56,
          h: height || 56,
          r: borderRadius || '50%',
          border: '2px solid #20BFE5',
          glow: '0 0 12px rgba(32, 191, 229, 0.35)',
        };
      case 'badge':
        return {
          w: width || 72,
          h: height || 88,
          r: borderRadius || 10,
          border: '2px solid rgba(36, 91, 219, 0.5)',
          glow: '0 4px 16px rgba(16, 27, 53, 0.5)',
        };
      case 'hero':
      default:
        return {
          w: width || '100%',
          h: height || { xs: 340, sm: 380, md: 430 },
          r: borderRadius || 16,
          border: '2px solid rgba(32, 191, 229, 0.35)',
          glow: '0 16px 40px rgba(16, 27, 53, 0.7), 0 0 30px rgba(32, 191, 229, 0.15)',
        };
    }
  };

  const dims = getDimensions();

  return (
    <Box
      sx={{
        position: 'relative',
        display: 'inline-block',
        width: dims.w,
        height: dims.h,
        borderRadius: dims.r,
        overflow: 'hidden',
        border: showBorder ? (borderColor ? `2px solid ${borderColor}` : dims.border) : 'none',
        boxShadow: showGlow ? dims.glow : 'none',
        bgcolor: '#101B35', // Midnight Navy backdrop
        ...sx,
      }}
    >
      <Box
        component="img"
        src={founderPhoto}
        alt="Nikhil Kumar — Founder, ARBINIK_MONEY"
        sx={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'center 15%', // Precise crop centering face
          display: 'block',
          userSelect: 'none',
        }}
      />
    </Box>
  );
};
