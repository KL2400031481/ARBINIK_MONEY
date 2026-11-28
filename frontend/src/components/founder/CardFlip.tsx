import React from 'react';
import { Box } from '@mui/material';

export interface CardFlipProps {
  isFlipped: boolean;
  onFlip?: () => void;
  front: React.ReactNode;
  back: React.ReactNode;
  width?: number | string;
  height?: number | string;
}

export const CardFlip: React.FC<CardFlipProps> = ({
  isFlipped,
  onFlip,
  front,
  back,
  width = 440,
  height = 278,
}) => {
  return (
    <Box
      sx={{
        perspective: '1200px',
        width: '100%',
        maxWidth: width,
        height,
        mx: 'auto',
        userSelect: 'none',
      }}
    >
      <Box
        onClick={onFlip}
        sx={{
          position: 'relative',
          width: '100%',
          height: '100%',
          transition: 'transform 0.65s cubic-bezier(0.4, 0.2, 0.2, 1)',
          transformStyle: 'preserve-3d',
          transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
          cursor: onFlip ? 'pointer' : 'default',
        }}
      >
        {/* Front Side */}
        <Box
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            borderRadius: 4,
            top: 0,
            left: 0,
          }}
        >
          {front}
        </Box>

        {/* Back Side */}
        <Box
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
            borderRadius: 4,
            top: 0,
            left: 0,
          }}
        >
          {back}
        </Box>
      </Box>
    </Box>
  );
};
