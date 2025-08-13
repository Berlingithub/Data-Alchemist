'use client';

import React, { useState } from 'react';
import { Box, Paper, Typography, Slider, Button, Stack, MenuItem, Select } from '@mui/material';

const criteriaList = [
  { key: 'PriorityLevel', label: 'Priority Level' },
  { key: 'RequestedTaskIDs', label: 'Requested Task IDs' },
  { key: 'Completion', label: 'Task Completion' },
  { key: 'SkillMatch', label: 'Skill Match' },
  { key: 'LoadBalance', label: 'Load Balance' },
];

const presetProfiles: Record<string, Record<string, number>> = {
  'Maximize Fulfillment': {
    PriorityLevel: 80,
    RequestedTaskIDs: 60,
    Completion: 100,
    SkillMatch: 80,
    LoadBalance: 40,
  },
  'Fair Distribution': {
    PriorityLevel: 50,
    RequestedTaskIDs: 50,
    Completion: 50,
    SkillMatch: 50,
    LoadBalance: 100,
  },
};

interface PrioritizationPanelProps {
  weights: Record<string, number>;
  onWeightsChange: (weights: Record<string, number>) => void;
}

const PrioritizationPanel: React.FC<PrioritizationPanelProps> = ({ weights, onWeightsChange }) => {
  const [selectedProfile, setSelectedProfile] = useState<string>('');

  const handleSliderChange = (key: string, value: number) => {
    onWeightsChange({ ...weights, [key]: value });
  };

  const handleProfileChange = (profile: string) => {
    setSelectedProfile(profile);
    if (profile && presetProfiles[profile]) {
      onWeightsChange({ ...presetProfiles[profile] });
    }
  };

  return (
    <Paper sx={{ p: 2, mb: 2 }}>
      <Typography variant="h6" gutterBottom>Prioritization & Weights</Typography>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} mb={2} alignItems="center">
        <Typography variant="body2">Preset Profile:</Typography>
        <Select
          value={selectedProfile}
          onChange={e => handleProfileChange(e.target.value)}
          displayEmpty
          sx={{ minWidth: 180 }}
        >
          <MenuItem value="">Custom</MenuItem>
          {Object.keys(presetProfiles).map(profile => (
            <MenuItem key={profile} value={profile}>{profile}</MenuItem>
          ))}
        </Select>
      </Stack>
      <Stack spacing={2}>
        {criteriaList.map(crit => (
          <Box key={crit.key} display="flex" alignItems="center" gap={2}>
            <Typography sx={{ minWidth: 140 }}>{crit.label}</Typography>
            <Slider
              value={weights[crit.key] || 0}
              onChange={(_, v) => handleSliderChange(crit.key, v as number)}
              min={0}
              max={100}
              step={1}
              valueLabelDisplay="auto"
              sx={{ flex: 1 }}
            />
            <Typography sx={{ minWidth: 32 }}>{weights[crit.key] || 0}</Typography>
          </Box>
        ))}
      </Stack>
    </Paper>
  );
};

export default PrioritizationPanel;
