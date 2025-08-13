'use client';

import React, { useState } from 'react';
import { Box, Paper, Typography, Button, Stack, TextField, MenuItem, IconButton } from '@mui/material';
import { Rule, RuleType } from '../types/rule';
import { parseRuleFromText } from '../utils/nlp';

const ruleTypes: { value: RuleType; label: string }[] = [
  { value: 'co-run', label: 'Co-run (Tasks run together)' },
  { value: 'slot-restriction', label: 'Slot Restriction' },
  { value: 'load-limit', label: 'Load Limit' },
  { value: 'phase-window', label: 'Phase Window' },
  { value: 'pattern-match', label: 'Pattern Match' },
  { value: 'precedence-override', label: 'Precedence Override' },
];

interface RuleBuilderProps {
  rules: Rule[];
  onRulesChange: (rules: Rule[]) => void;
}

const RuleBuilder: React.FC<RuleBuilderProps> = ({ rules, onRulesChange }) => {
  const [type, setType] = useState<RuleType>('co-run');
  const [description, setDescription] = useState('');
  const [config, setConfig] = useState<any>({});
  const [plainInput, setPlainInput] = useState('');

  const handleAddRule = () => {
    if (!description) return;
    const deterministicId = `${type}-${description.replace(/\s+/g, '-').toLowerCase()}-${rules.length + 1}`;
    onRulesChange([
      ...rules,
      {
        id: deterministicId,
        type,
        description,
        config,
      },
    ]);
    setDescription('');
    setConfig({});
  };

  const handleDelete = (id: string) => {
    onRulesChange(rules.filter(r => r.id !== id));
  };

  const handlePlainAdd = () => {
    if (!plainInput) return;
    const parsed = parseRuleFromText(plainInput);
    if (parsed) {
      onRulesChange([
        ...rules,
        parsed.rule,
      ]);
      setPlainInput('');
      return;
    }
    // Fallback to pattern-match when parsing fails
    const fallbackId = `pattern-match-${plainInput.replace(/\s+/g, '-').toLowerCase()}-${rules.length + 1}`;
    onRulesChange([
      ...rules,
      {
        id: fallbackId,
        type: 'pattern-match',
        description: plainInput,
        config: {},
      },
    ]);
    setPlainInput('');
  };

  return (
    <Paper sx={{ p: 2, mb: 2 }}>
      <Typography variant="h6" gutterBottom>Rule Builder</Typography>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} mb={2}>
        <TextField
          select
          label="Rule Type"
          value={type}
          onChange={e => setType(e.target.value as RuleType)}
          sx={{ minWidth: 180 }}
        >
          {ruleTypes.map(rt => (
            <MenuItem key={rt.value} value={rt.value}>{rt.label}</MenuItem>
          ))}
        </TextField>
        <TextField
          label="Description"
          value={description}
          onChange={e => setDescription(e.target.value)}
          sx={{ minWidth: 220 }}
        />
        <Button variant="contained" onClick={handleAddRule} disabled={!description}>
          Add Rule
        </Button>
      </Stack>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} mb={2}>
        <TextField
          label="Type a rule in plain English"
          value={plainInput}
          onChange={e => setPlainInput(e.target.value)}
          sx={{ minWidth: 320 }}
        />
        <Button variant="outlined" onClick={handlePlainAdd} disabled={!plainInput}>
          Add from Text
        </Button>
      </Stack>
      <Typography variant="subtitle1" gutterBottom>Current Rules</Typography>
      <Stack spacing={1}>
        {rules.map(rule => (
          <Paper key={rule.id} sx={{ p: 1, display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant="body2" sx={{ flex: 1 }}>{rule.description} ({rule.type})</Typography>
            <Button size="small" variant="outlined" color="error" onClick={() => handleDelete(rule.id)}>
              Delete
            </Button>
          </Paper>
        ))}
      </Stack>
    </Paper>
  );
};

export default RuleBuilder;
