'use client';

import React from 'react';
import { Box, Paper, Typography, Button, Stack } from '@mui/material';
import Papa from 'papaparse';
import { Rule } from '../types/rule';

interface ExportPanelProps {
  clients: any[] | null;
  workers: any[] | null;
  tasks: any[] | null;
  rules: Rule[];
  weights: Record<string, number>;
}

const downloadFile = (content: string, filename: string, type: string) => {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

const ExportPanel: React.FC<ExportPanelProps> = ({ clients, workers, tasks, rules, weights }) => {
  const handleExportCSV = (data: any[], name: string) => {
    if (!data) return;
    const csv = Papa.unparse(data);
    downloadFile(csv, `${name}.csv`, 'text/csv');
  };

  const handleExportRules = () => {
    const json = JSON.stringify({ rules, prioritization: weights }, null, 2);
    downloadFile(json, 'rules.json', 'application/json');
  };

  return (
    <Paper sx={{ p: 2, mb: 2 }}>
      <Typography variant="h6" gutterBottom>Export Data & Rules</Typography>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} mb={2}>
        <Button variant="contained" onClick={() => handleExportCSV(clients || [], 'clients')} disabled={!clients}>
          Export Clients CSV
        </Button>
        <Button variant="contained" onClick={() => handleExportCSV(workers || [], 'workers')} disabled={!workers}>
          Export Workers CSV
        </Button>
        <Button variant="contained" onClick={() => handleExportCSV(tasks || [], 'tasks')} disabled={!tasks}>
          Export Tasks CSV
        </Button>
        <Button variant="outlined" color="secondary" onClick={handleExportRules}>
          Export Rules & Prioritization (JSON)
        </Button>
      </Stack>
    </Paper>
  );
};

export default ExportPanel;
