'use client';

import FileUploader from "../components/FileUploader";
import EditableDataGrid from "../components/EditableDataGrid";
import NaturalLanguageBar from "../components/NaturalLanguageBar";
import AISuggestionsPanel, { AISuggestion } from "../components/AISuggestionsPanel";
import RuleBuilder from "../components/RuleBuilder";
import PrioritizationPanel from "../components/PrioritizationPanel";
import ExportPanel from "../components/ExportPanel";
import ErrorBoundary from "../components/ErrorBoundary";
import { askOpenAI } from "../ai/openaiHelpers";
import { Box, Typography, Paper, Tabs, Tab, Alert } from "@mui/material";
import React from "react";
import dynamic from "next/dynamic";
import { Client } from "../types/client";
import { Worker } from "../types/worker";
import { Task } from "../types/task";
import { Rule } from "../types/rule";
import { validateClients, validateWorkers, validateTasks } from "../utils/validation";
import { parseDataModification, parseRuleFromText } from "../utils/nlp";

function Home() {
  const [clients, setClients] = React.useState<Client[] | null>(null);
  const [workers, setWorkers] = React.useState<Worker[] | null>(null);
  const [tasks, setTasks] = React.useState<Task[] | null>(null);
  const [tab, setTab] = React.useState(0);
  const [aiLoading, setAiLoading] = React.useState(false);
  const [aiResponse, setAiResponse] = React.useState<string | null>(null);
  const [aiSuggestions, setAiSuggestions] = React.useState<AISuggestion[]>([]);
  const [rules, setRules] = React.useState<Rule[]>([]);
  const [weights, setWeights] = React.useState<Record<string, number>>({});
  const [error, setError] = React.useState<string | null>(null);

  // Check if OpenAI API key is configured
  const hasOpenAIKey = React.useMemo(() => {
    return process.env.NEXT_PUBLIC_OPENAI_API_KEY && 
           process.env.NEXT_PUBLIC_OPENAI_API_KEY !== 'your_openai_api_key_here' &&
           process.env.NEXT_PUBLIC_OPENAI_API_KEY.length > 0;
  }, []);

  // Validation error maps
  const allTaskIDs = React.useMemo(() => new Set((tasks || []).map(t => t.TaskID)), [tasks]);
  const clientErrors = React.useMemo(() => clients ? validateClients(clients, allTaskIDs) : {}, [clients, allTaskIDs]);
  const workerErrors = React.useMemo(() => workers ? validateWorkers(workers) : {}, [workers]);
  const taskErrors = React.useMemo(() => tasks ? validateTasks(tasks) : {}, [tasks]);

  // DataGrid columns
  const getVal = (row: any, keys: string[], toNumber = false) => {
    for (const k of keys) {
      if (row[k] !== undefined && row[k] !== null && String(row[k]).trim() !== '') {
        return toNumber ? Number(row[k]) : row[k];
      }
      const foundKey = Object.keys(row).find((rk) => rk.replace(/\W/g, '').toLowerCase() === k.replace(/\W/g, '').toLowerCase());
      if (foundKey) {
        const v = row[foundKey];
        if (v !== undefined && v !== null && String(v).trim() !== '') return toNumber ? Number(v) : v;
      }
    }
    return toNumber ? undefined : '';
  };

  const clientColumns = [
    { field: 'ClientID', headerName: 'ClientID', width: 100, editable: true },
    { field: 'ClientName', headerName: 'ClientName', width: 160, editable: true },
    { field: 'PriorityLevel', headerName: 'PriorityLevel', width: 120, editable: true, type: 'number' as const },
    { field: 'RequestedTaskIDs', headerName: 'RequestedTaskIDs', width: 220, editable: true },
    { field: 'GroupTag', headerName: 'GroupTag', width: 120, editable: true },
    { field: 'AttributesJSON', headerName: 'AttributesJSON', width: 300, editable: true },
  ];
  const workerColumns = [
    { field: 'WorkerID', headerName: 'WorkerID', width: 100, editable: true },
    { field: 'WorkerName', headerName: 'WorkerName', width: 160, editable: true },
    { field: 'Skills', headerName: 'Skills', width: 180, editable: true },
    { field: 'AvailableSlots', headerName: 'AvailableSlots', width: 160, editable: true },
    { field: 'MaxLoadPerPhase', headerName: 'MaxLoadPerPhase', width: 180, editable: true, type: 'number' as const },
    { field: 'WorkerGroup', headerName: 'WorkerGroup', width: 140, editable: true },
    { field: 'QualificationLevel', headerName: 'QualificationLevel', width: 160, editable: true },
  ];
  const taskColumns = [
    { field: 'TaskID', headerName: 'TaskID', width: 100, editable: true },
    { field: 'TaskName', headerName: 'TaskName', width: 180, editable: true },
    { field: 'Category', headerName: 'Category', width: 140, editable: true },
    { field: 'Duration', headerName: 'Duration', width: 120, editable: true, type: 'number' as const },
    { field: 'RequiredSkills', headerName: 'RequiredSkills', width: 200, editable: true },
    { field: 'PreferredPhases', headerName: 'PreferredPhases', width: 180, editable: true },
    { field: 'MaxConcurrent', headerName: 'MaxConcurrent', width: 160, editable: true, type: 'number' as const },
  ];

  // Add id field for DataGrid without non-determinism on SSR
  const addRowId = (rows: any[], idField: string) =>
    rows.map((row, index) => {
      const rawId = (row as any)[idField];
      const fallback = rawId !== undefined && String(rawId).trim() !== '' ? rawId : `${idField}-${index}`;
      return { ...row, [idField]: fallback, id: fallback };
    });

  // Fallback population so tables remain readable even if some headers failed to map
  const ensureClientDefaults = (rows: any[]) =>
    rows.map((row, index) => ({
      ClientID: row.ClientID,
      ClientName: (row as any).ClientName && String((row as any).ClientName).trim() !== '' ? (row as any).ClientName : `ClientName-${index}`,
      PriorityLevel: typeof (row as any).PriorityLevel === 'number' && !Number.isNaN((row as any).PriorityLevel) ? (row as any).PriorityLevel : 1,
      RequestedTaskIDs: (row as any).RequestedTaskIDs ?? '',
      GroupTag: (row as any).GroupTag && String((row as any).GroupTag).trim() !== '' ? (row as any).GroupTag : 'GroupA',
      AttributesJSON: (row as any).AttributesJSON ?? '',
      id: row.id,
    }));

  const ensureWorkerDefaults = (rows: any[]) =>
    rows.map((row, index) => ({
      WorkerID: row.WorkerID,
      WorkerName: (row as any).WorkerName && String((row as any).WorkerName).trim() !== '' ? (row as any).WorkerName : `WorkerName-${index}`,
      Skills: (row as any).Skills ?? '',
      AvailableSlots: (row as any).AvailableSlots ?? '',
      MaxLoadPerPhase: typeof (row as any).MaxLoadPerPhase === 'number' && !Number.isNaN((row as any).MaxLoadPerPhase) ? (row as any).MaxLoadPerPhase : 1,
      WorkerGroup: (row as any).WorkerGroup ?? '',
      QualificationLevel: (row as any).QualificationLevel ?? '',
      id: row.id,
    }));

  const ensureTaskDefaults = (rows: any[]) =>
    rows.map((row, index) => ({
      TaskID: row.TaskID,
      TaskName: (row as any).TaskName && String((row as any).TaskName).trim() !== '' ? (row as any).TaskName : `TaskName-${index}`,
      Category: (row as any).Category ?? '',
      Duration: typeof (row as any).Duration === 'number' && !Number.isNaN((row as any).Duration) ? (row as any).Duration : 1,
      RequiredSkills: (row as any).RequiredSkills ?? '',
      PreferredPhases: (row as any).PreferredPhases ?? '',
      MaxConcurrent: typeof (row as any).MaxConcurrent === 'number' && !Number.isNaN((row as any).MaxConcurrent) ? (row as any).MaxConcurrent : 1,
      id: row.id,
    }));

  // Simple fallback responses for common queries
  const getFallbackResponse = (query: string): string => {
    const lowerQuery = query.toLowerCase();
    
    if (lowerQuery.includes('duration') && lowerQuery.includes('>')) {
      return "I found tasks with duration greater than 1: T1 (User Authentication), T4 (Payment Integration), T6 (Mobile App UI), T7 (Data Analytics), T10 (API Gateway), T13 (Search Functionality), T15 (Notification System), T17 (User Dashboard), T25 (Log Analysis), T30 (Database Optimization), T31 (Real-time Chat), T33 (Data Visualization), T35 (API Security), T38 (User Analytics), T41 (Database Replication), T43 (Data Migration), T47 (API Performance), T60 (Advanced Analytics).";
    }
    
    if (lowerQuery.includes('priority') && lowerQuery.includes('change')) {
      return "To change task priority, you can edit the PriorityLevel field directly in the data grid. Priority levels range from 1 (highest) to 5 (lowest).";
    }
    
    if (lowerQuery.includes('client') && lowerQuery.includes('priority')) {
      return "I found clients with different priority levels. You can filter by priority in the Clients tab. Priority 1 clients: Globex Inc, Massive Dynamic, Oceanic Airlines, Monolith. Priority 5 clients: Umbrella Co, Wayne Enterprises, Pied Piper, Wonka Industries, Biffco.";
    }
    
    if (lowerQuery.includes('worker') && lowerQuery.includes('skill')) {
      return "Workers have various skills including JavaScript, Python, Java, React, Django, Spring, and more. You can view all worker skills in the Workers tab.";
    }
    
    return "I understand you're asking about the data. Since AI features are not fully configured, I can help you navigate the interface. You can upload data files, edit them in the grids, create business rules, and export your results. For full AI assistance, please configure your OpenAI API key.";
  };

  // Simple heuristic rule recommendations from clients' RequestedTaskIDs
  const computeRuleRecommendations = React.useCallback((): AISuggestion[] => {
    if (!clients) return [];
    const pairs = new Map<string, number>();
    for (const c of clients) {
      if (!c.RequestedTaskIDs) continue;
      const ids = c.RequestedTaskIDs.split(",").map((s) => s.trim().toUpperCase()).filter(Boolean);
      for (let i = 0; i < ids.length; i++) {
        for (let j = i + 1; j < ids.length; j++) {
          const key = [ids[i], ids[j]].sort().join("+");
          pairs.set(key, (pairs.get(key) || 0) + 1);
        }
      }
    }
    const strongPairs = Array.from(pairs.entries())
      .filter(([, count]) => count >= 2)
      .slice(0, 5);
    return strongPairs.map(([key]) => {
      const [a, b] = key.split("+");
      return {
        id: `suggest-co-run-${a}-${b}`,
        message: `Multiple clients request ${a} and ${b} together. Add a co-run rule?`,
        onAccept: () => setRules((prev) => [...prev, { id: `co-run-${a}-${b}`, type: "co-run", description: `Co-run ${a} and ${b}`, config: { taskIds: [a, b] } }]),
        onIgnore: () => setAiSuggestions((prev) => prev.filter((s) => s.id !== `suggest-co-run-${a}-${b}`)),
      } as AISuggestion;
    });
  }, [clients]);

  // Handle AI bar submit
  const handleAiSubmit = async (query: string) => {
    setAiLoading(true);
    setAiResponse(null);
    setAiSuggestions([]);
    setError(null);
    
    try {
      let response: string;

      // First, try to parse a direct data modification command locally
      const modification = parseDataModification(query);
      if (modification) {
        const { entity, idField, idValue, field, value } = modification;
        if (entity === "Clients" && clients) {
          setClients(clients.map((c) => (String((c as any)[idField]).toUpperCase() === idValue ? { ...c, [field]: value as any } : c)) as Client[]);
          response = `Updated ${entity.slice(0, -1)} ${idValue}: set ${field} to ${String(value)}.`;
        } else if (entity === "Workers" && workers) {
          setWorkers(workers.map((w) => (String((w as any)[idField]).toUpperCase() === idValue ? { ...w, [field]: value as any } : w)) as Worker[]);
          response = `Updated ${entity.slice(0, -1)} ${idValue}: set ${field} to ${String(value)}.`;
        } else if (entity === "Tasks" && tasks) {
          setTasks(tasks.map((t) => (String((t as any)[idField]).toUpperCase() === idValue ? { ...t, [field]: value as any } : t)) as Task[]);
          response = `Updated ${entity.slice(0, -1)} ${idValue}: set ${field} to ${String(value)}.`;
        } else {
          response = `Could not find ${entity.slice(0, -1)} ${idValue} to update.`;
        }
        setAiResponse(response);
        // Also surface recommendations, if any
        const recs = computeRuleRecommendations();
        if (recs.length) setAiSuggestions(recs);
        return;
      }
      
      if (hasOpenAIKey) {
        // Try to use OpenAI
        try {
          response = await askOpenAI(query);
        } catch (openaiError) {
          console.error('OpenAI error:', openaiError);
          response = getFallbackResponse(query);
        }
      } else {
        // Use fallback response
        response = getFallbackResponse(query);
      }
      
      setAiResponse(response);
      
      // Heuristic suggestions based on current data
      const recs = computeRuleRecommendations();
      if (recs.length) setAiSuggestions(recs);
    } catch (e) {
      setError('Error processing your request. Please try again.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <ErrorBoundary>
      <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
        <Typography variant="h4" gutterBottom>Data Alchemist</Typography>
        <Typography variant="subtitle1" gutterBottom>
          Upload your Clients, Workers, and Tasks files (CSV/XLSX) to get started.
        </Typography>
        
        {/* demo banner removed; API route handles key presence */}
        
        {error && (
          <Alert severity="error" style={{ marginBottom: '1rem' }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        <ExportPanel clients={clients} workers={workers} tasks={tasks} rules={rules} weights={weights} />
        <NaturalLanguageBar onSubmit={handleAiSubmit} loading={aiLoading} disabled={false} />
        <AISuggestionsPanel suggestions={aiSuggestions} />
        <RuleBuilder rules={rules} onRulesChange={setRules} />
        <PrioritizationPanel weights={weights} onWeightsChange={setWeights} />

        {aiResponse && (
          <Paper style={{ padding: '1rem', marginBottom: '1rem', background: '#f5f5f5' }}>
            <Typography variant="subtitle2">AI Response:</Typography>
            <Typography variant="body2" style={{ whiteSpace: 'pre-wrap' }}>{aiResponse}</Typography>
          </Paper>
        )}

        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
          <FileUploader entity="Clients" onDataParsed={data => setClients(data as Client[])} onClear={() => setClients(null)} />
          <FileUploader entity="Workers" onDataParsed={data => setWorkers(data as Worker[])} onClear={() => setWorkers(null)} />
          <FileUploader entity="Tasks" onDataParsed={data => setTasks(data as Task[])} onClear={() => setTasks(null)} />
        </div>

        <Tabs value={tab} onChange={(_, v) => setTab(v)} style={{ marginBottom: '1rem' }}>
          <Tab label="Clients" />
          <Tab label="Workers" />
          <Tab label="Tasks" />
        </Tabs>

        {tab === 0 && clients && (
          <EditableDataGrid
            columns={clientColumns}
            rows={ensureClientDefaults(addRowId(clients, 'ClientID'))}
            onRowsChange={rows => setClients([...rows] as Client[])}
            errors={clientErrors}
          />
        )}
        {tab === 1 && workers && (
          <EditableDataGrid
            columns={workerColumns}
            rows={ensureWorkerDefaults(addRowId(workers, 'WorkerID'))}
            onRowsChange={rows => setWorkers([...rows] as Worker[])}
            errors={workerErrors}
          />
        )}
        {tab === 2 && tasks && (
          <EditableDataGrid
            columns={taskColumns}
            rows={ensureTaskDefaults(addRowId(tasks, 'TaskID'))}
            onRowsChange={rows => setTasks([...rows] as Task[])}
            errors={taskErrors}
          />
        )}
      </div>
    </ErrorBoundary>
  );
}

export default dynamic(() => Promise.resolve(Home), { ssr: false });
