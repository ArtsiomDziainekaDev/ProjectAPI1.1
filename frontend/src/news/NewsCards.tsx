import React from 'react';
import { Box, Button, Card, CardContent, Chip, Typography } from '@mui/material';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { formatTimeAgo, tagColor, tagTextColor, type NewsItem } from './newsFormat';

function NewsTags({ item }: { item: NewsItem }) {
  return (
    <>
      {item.tags.slice(0, 2).map((tag) => (
        <Chip
          key={tag}
          label={tag}
          size="small"
          sx={{
            bgcolor: tagColor(tag),
            color: tagTextColor(tag),
            fontWeight: 700,
            fontSize: '0.68rem',
            height: 22,
          }}
        />
      ))}
    </>
  );
}

export function ImportantNewsCard({ item, index }: { item: NewsItem; index: number }) {
  return (
    <Card
      sx={{
        flex: 1,
        p: 2.5,
        background: 'linear-gradient(135deg, rgba(233,30,140,0.12) 0%, rgba(124,77,255,0.08) 100%)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(233,30,140,0.15)',
        cursor: 'pointer',
        '&:hover': {
          transform: 'translateY(-3px)',
          boxShadow: '0 12px 40px rgba(0,0,0,0.3)',
          border: '1px solid rgba(233,30,140,0.25)',
        },
        transition: 'all 0.3s ease',
        animation: `fadeInUp 0.5s ease-out ${0.1 * (index + 1)}s both`,
      }}
      onClick={() => item.url && window.open(item.url, '_blank')}
    >
      <CardContent sx={{ p: '0 !important' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
          <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
            <NewsTags item={item} />
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <AccessTimeIcon sx={{ fontSize: 13, color: 'rgba(255,255,255,0.4)' }} />
            <Typography sx={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)' }}>
              {formatTimeAgo(item.publishedAt)}
            </Typography>
          </Box>
        </Box>
        <Typography sx={{ fontWeight: 700, fontSize: '1.05rem', mb: 1, lineHeight: 1.3 }}>{item.title}</Typography>
        <Typography sx={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.55)', mb: 1.5, lineHeight: 1.5 }}>
          {item.summary}
        </Typography>
        <Typography sx={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.3)' }}>Source: {item.source}</Typography>
      </CardContent>
    </Card>
  );
}

export function LatestNewsCard({ item, index }: { item: NewsItem; index: number }) {
  return (
    <Card
      sx={{
        p: 2.5,
        background: 'rgba(255, 255, 255, 0.04)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255,255,255,0.06)',
        cursor: 'pointer',
        '&:hover': {
          transform: 'translateX(4px)',
          border: '1px solid rgba(255,255,255,0.12)',
          background: 'rgba(255, 255, 255, 0.06)',
        },
        transition: 'all 0.3s ease',
        animation: `fadeInUp 0.5s ease-out ${0.05 * (index + 1)}s both`,
      }}
      onClick={() => item.url && window.open(item.url, '_blank')}
    >
      <CardContent sx={{ p: '0 !important' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
          <NewsTags item={item} />
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <AccessTimeIcon sx={{ fontSize: 13, color: 'rgba(255,255,255,0.35)' }} />
            <Typography sx={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.35)' }}>
              {formatTimeAgo(item.publishedAt)}
            </Typography>
          </Box>
        </Box>
        <Typography sx={{ fontWeight: 700, fontSize: '1rem', mb: 0.5 }}>{item.title}</Typography>
        <Typography sx={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.5)', mb: 1, lineHeight: 1.5 }}>
          {item.summary}
        </Typography>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography sx={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.3)' }}>Source: {item.source}</Typography>
          <Button
            size="small"
            endIcon={<OpenInNewIcon sx={{ fontSize: '14px !important' }} />}
            sx={{
              color: '#e91e8c',
              fontSize: '0.78rem',
              fontWeight: 600,
              textTransform: 'none',
              '&:hover': { background: 'rgba(233,30,140,0.08)' },
            }}
            onClick={(event) => {
              event.stopPropagation();
              if (item.url) window.open(item.url, '_blank');
            }}
          >
            Read More
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
}
