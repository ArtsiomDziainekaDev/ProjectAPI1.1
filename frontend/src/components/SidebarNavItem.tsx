import React from 'react';
import { ListItem, ListItemButton, ListItemIcon, ListItemText } from '@mui/material';

interface SidebarNavItemProps {
  label: string;
  icon: React.ReactElement;
  active: boolean;
  onClick: () => void;
}

const SidebarNavItem: React.FC<SidebarNavItemProps> = ({ label, icon, active, onClick }) => (
  <ListItem disablePadding sx={{ mb: 0.5 }}>
    <ListItemButton
      onClick={onClick}
      sx={{
        borderRadius: 2.5,
        py: 1.2,
        px: 2,
        background: active ? 'linear-gradient(90deg, #e91e8c 0%, #ff6ec7 100%)' : 'transparent',
        boxShadow: active ? '0 4px 15px rgba(233, 30, 140, 0.3)' : 'none',
        '&:hover': {
          background: active
            ? 'linear-gradient(90deg, #e91e8c 0%, #ff6ec7 100%)'
            : 'rgba(255, 255, 255, 0.06)',
        },
        transition: 'all 0.2s ease',
      }}
    >
      <ListItemIcon
        sx={{
          color: active ? '#fff' : 'rgba(255,255,255,0.6)',
          minWidth: 36,
          '& .MuiSvgIcon-root': { fontSize: '1.2rem' },
        }}
      >
        {icon}
      </ListItemIcon>
      <ListItemText
        primary={label}
        primaryTypographyProps={{
          fontSize: '0.88rem',
          fontWeight: active ? 600 : 400,
          color: active ? '#fff' : 'rgba(255,255,255,0.7)',
        }}
      />
    </ListItemButton>
  </ListItem>
);

export default SidebarNavItem;
