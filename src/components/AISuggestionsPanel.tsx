'use client';

import React from 'react';
import { Box, Paper, Typography, Button, Stack } from '@mui/material';

export interface AISuggestion {
  id: string;
  message: string;
  onAccept?: () => void;
  onIgnore?: () => void;
}

interface AISuggestionsPanelProps {
  suggestions: AISuggestion[];
}

const AISuggestionsPanel: React.FC<AISuggestionsPanelProps> = ({ suggestions }) => {
  if (!suggestions.length) return null;
  return (
    <Paper sx={{ p: 2, mb: 2, background: '#eef7ff', border: '1px solid #ddeeff' }}>
      <Typography variant="subtitle1" gutterBottom>AI Suggestions</Typography>
      <Stack spacing={2}>
        {suggestions.map(s => (
          <Box key={s.id} display="flex" alignItems="center" gap={2}>
            <Typography variant="body2" sx={{ flex: 1 }}>{s.message}</Typography>
            {s.onAccept && <Button size="small" variant="contained" color="primary" onClick={s.onAccept}>Accept</Button>}
            {s.onIgnore && <Button size="small" variant="outlined" color="secondary" onClick={s.onIgnore}>Ignore</Button>}
          </Box>
        ))}
      </Stack>
    </Paper>
  );
};

export default AISuggestionsPanel;
