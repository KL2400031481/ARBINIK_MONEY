import React from 'react';
import { Card, CardContent, Typography, Box, Avatar } from '@mui/material';

interface StatCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: React.ReactNode;
  iconBgColor?: string;
  iconColor?: string;
  trend?: {
    value: string;
    isPositive: boolean;
  };
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  iconBgColor = 'rgba(251, 113, 133, 0.15)',
  iconColor = '#FB7185',
  trend,
}) => {
  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        borderRadius: 3.5,
        bgcolor: '#142B49',
        border: '1px solid #263B55',
        boxShadow: '0 8px 24px rgba(4, 15, 28, 0.45)',
        transition: 'all 0.25s ease-in-out',
        '&:hover': {
          transform: 'translateY(-3px)',
          borderColor: '#60A5FA',
          boxShadow: '0 12px 30px rgba(4, 15, 28, 0.65)',
        },
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Typography
            variant="body2"
            sx={{
              fontWeight: 700,
              color: '#94A3B8',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              fontSize: '0.75rem',
            }}
          >
            {title}
          </Typography>
          <Avatar
            sx={{
              bgcolor: iconBgColor,
              color: iconColor,
              width: 44,
              height: 44,
              borderRadius: 2.5,
              border: '1px solid rgba(255, 255, 255, 0.08)',
              boxShadow: `0 0 12px ${iconBgColor}`,
            }}
          >
            {icon}
          </Avatar>
        </Box>

        <Typography
          variant="h4"
          sx={{
            fontWeight: 800,
            color: '#F8FAFC',
            mb: 0.5,
            fontFamily: '"Outfit", sans-serif',
            letterSpacing: '-0.02em',
          }}
        >
          {value}
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
          {trend && (
            <Typography
              variant="caption"
              sx={{
                fontWeight: 800,
                color: trend.isPositive ? '#00F298' : '#F43F5E',
                bgcolor: trend.isPositive ? 'rgba(0, 242, 152, 0.15)' : 'rgba(244, 63, 94, 0.15)',
                border: `1px solid ${trend.isPositive ? 'rgba(0, 242, 152, 0.3)' : 'rgba(244, 63, 94, 0.3)'}`,
                px: 1,
                py: 0.3,
                borderRadius: 1,
              }}
            >
              {trend.isPositive ? `+${trend.value}` : `-${trend.value}`}
            </Typography>
          )}
          {subtitle && (
            <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 500 }}>
              {subtitle}
            </Typography>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};
