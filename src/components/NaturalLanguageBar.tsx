'use client';

import { TextField, Button, Box, Typography, Paper } from "@mui/material";
import React, { useState, useEffect } from "react";

interface NaturalLanguageBarProps {
  onSubmit: (query: string) => void;
  loading?: boolean;
  disabled?: boolean;
}

export default function NaturalLanguageBar({ onSubmit, loading = false, disabled = false }: NaturalLanguageBarProps) {
  const [hasMounted, setHasMounted] = useState(false);
  useEffect(() => setHasMounted(true), []);
  const [query, setQuery] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim() && !disabled) {
      onSubmit(query.trim());
      setQuery("");
    }
  };

  if (!hasMounted) return null;
  return (
    <Paper component="form" onSubmit={handleSubmit} elevation={1} sx={{ p: 2, mb: 2 }}>
      <Typography variant="h6" gutterBottom>
        Ask AI Assistant
      </Typography>
      <Box display="flex" gap={1}>
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Ask questions or give commands in plain English (e.g., 'Show all tasks with duration > 2', 'Change Task T1 priority to 3')"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          disabled={disabled || loading}
          size="small"
          sx={{
            '& .MuiOutlinedInput-notchedOutline': { borderColor: '#dddddd' },
            '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#bdbdbd' },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#90caf9' },
          }}
        />
        <Button
          type="submit"
          variant="contained"
          disabled={disabled || loading || !query.trim()}
          sx={{ minWidth: 110 }}
        >
          {loading ? "Thinking..." : "Ask AI"}
        </Button>
      </Box>
    </Paper>
  );
}
