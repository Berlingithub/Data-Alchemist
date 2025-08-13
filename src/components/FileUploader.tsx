'use client';

import React, { useRef } from 'react';
import { Button, Typography, Box } from '@mui/material';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';

export type EntityType = 'Clients' | 'Workers' | 'Tasks';

interface FileUploaderProps {
  entity: EntityType;
  onDataParsed: (data: any[], fileName: string) => void;
  onClear?: () => void;
}

const FileUploader: React.FC<FileUploaderProps> = ({ entity, onDataParsed, onClear }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = React.useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const ext = file.name.split('.').pop()?.toLowerCase();
    const normalizeRecords = (records: any[]): any[] => {
      const toCanon = (s: string) => s.replace(/^\uFEFF/, '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const trimVal = (v: any) => (typeof v === 'string' ? v.trim() : v);

      const numericTargetsByEntity: Record<EntityType, Set<string>> = {
        Clients: new Set(['PriorityLevel']),
        Workers: new Set(['MaxLoadPerPhase']),
        Tasks: new Set(['Duration', 'MaxConcurrent']),
      };

      const mapByEntity: Record<EntityType, Record<string, string>> = {
        Clients: {
          clientid: 'ClientID', id: 'ClientID',
          clientname: 'ClientName', name: 'ClientName',
          prioritylevel: 'PriorityLevel', priority: 'PriorityLevel',
          requestedtaskids: 'RequestedTaskIDs', requestedtasks: 'RequestedTaskIDs', tasks: 'RequestedTaskIDs',
          grouptag: 'GroupTag', group: 'GroupTag',
          attributesjson: 'AttributesJSON', attributes: 'AttributesJSON', attrs: 'AttributesJSON',
        },
        Workers: {
          workerid: 'WorkerID', id: 'WorkerID',
          workername: 'WorkerName', name: 'WorkerName',
          skills: 'Skills',
          availableslots: 'AvailableSlots', slots: 'AvailableSlots',
          maxloadperphase: 'MaxLoadPerPhase', maxload: 'MaxLoadPerPhase',
          workergroup: 'WorkerGroup', group: 'WorkerGroup',
          qualificationlevel: 'QualificationLevel', qualification: 'QualificationLevel', level: 'QualificationLevel',
        },
        Tasks: {
          taskid: 'TaskID', id: 'TaskID',
          taskname: 'TaskName', name: 'TaskName',
          category: 'Category',
          duration: 'Duration',
          requiredskills: 'RequiredSkills', skills: 'RequiredSkills',
          preferredphases: 'PreferredPhases', phases: 'PreferredPhases',
          maxconcurrent: 'MaxConcurrent',
        },
      };

      const numericTargets = numericTargetsByEntity[entity];
      const fieldMap = mapByEntity[entity];

      return records.map((row) => {
        const out: any = {};
        Object.keys(row || {}).forEach((k) => {
          const canon = toCanon(k);
          const target = fieldMap[canon] || undefined;
          if (!target) return;
          const raw = trimVal((row as any)[k]);
          if (raw === '' || raw === undefined || raw === null) return;
          out[target] = numericTargets.has(target) ? Number(raw) : raw;
        });

        // Fallback: accept exact schema keys if present (no mapping needed)
        if (entity === 'Clients') {
          const exact = {
            ClientID: trimVal((row as any).ClientID),
            ClientName: trimVal((row as any).ClientName),
            PriorityLevel: trimVal((row as any).PriorityLevel),
            RequestedTaskIDs: trimVal((row as any).RequestedTaskIDs),
            GroupTag: trimVal((row as any).GroupTag),
            AttributesJSON: trimVal((row as any).AttributesJSON),
          } as any;
          Object.keys(exact).forEach((k) => {
            const v = exact[k];
            if (v !== undefined && v !== null && String(v) !== '') {
              out[k] = numericTargets.has(k) ? Number(v) : v;
            }
          });
        } else if (entity === 'Workers') {
          const exact = {
            WorkerID: trimVal((row as any).WorkerID),
            WorkerName: trimVal((row as any).WorkerName),
            Skills: trimVal((row as any).Skills),
            AvailableSlots: trimVal((row as any).AvailableSlots),
            MaxLoadPerPhase: trimVal((row as any).MaxLoadPerPhase),
            WorkerGroup: trimVal((row as any).WorkerGroup),
            QualificationLevel: trimVal((row as any).QualificationLevel),
          } as any;
          Object.keys(exact).forEach((k) => {
            const v = exact[k];
            if (v !== undefined && v !== null && String(v) !== '') {
              out[k] = numericTargets.has(k) ? Number(v) : v;
            }
          });
        } else {
          const exact = {
            TaskID: trimVal((row as any).TaskID),
            TaskName: trimVal((row as any).TaskName),
            Category: trimVal((row as any).Category),
            Duration: trimVal((row as any).Duration),
            RequiredSkills: trimVal((row as any).RequiredSkills),
            PreferredPhases: trimVal((row as any).PreferredPhases),
            MaxConcurrent: trimVal((row as any).MaxConcurrent),
          } as any;
          Object.keys(exact).forEach((k) => {
            const v = exact[k];
            if (v !== undefined && v !== null && String(v) !== '') {
              out[k] = numericTargets.has(k) ? Number(v) : v;
            }
          });
        }
        return out;
      });
    };
    if (ext === 'csv') {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        dynamicTyping: true,
        transformHeader: (h: string) => h.replace(/^[\uFEFF\s]+/, '').replace(/[\s]+$/, ''),
        transform: (v: any) => (typeof v === 'string' ? v.trim() : v),
        complete: (results) => {
          onDataParsed(normalizeRecords(results.data as any[]), file.name);
        },
      });
    } else if (ext === 'xlsx') {
      const reader = new FileReader();
      reader.onload = (evt) => {
        const bstr = evt.target?.result;
        if (!bstr) return;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws, { defval: '' });
        onDataParsed(normalizeRecords(data as any[]), file.name);
      };
      reader.readAsBinaryString(file);
    } else {
      alert('Unsupported file type. Please upload a CSV or XLSX file.');
    }
  };

  const handleClear = () => {
    if (inputRef.current) {
      inputRef.current.value = '';
    }
    setFileName(null);
    if (onClear) {
      onClear();
    } else {
      onDataParsed([], '');
    }
  };

  return (
    <Box display="flex" flexDirection="column" alignItems="flex-start" gap={1}>
      <Typography variant="subtitle1">Upload {entity} File (CSV/XLSX):</Typography>
      <input
        ref={inputRef}
        type="file"
        accept=".csv,.xlsx"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />
      <Box display="flex" gap={1}>
        <Button variant="contained" onClick={() => inputRef.current?.click()}>
          Choose File
        </Button>
        <Button variant="outlined" color="secondary" onClick={handleClear} disabled={!fileName}>
          Clear
        </Button>
      </Box>
      {fileName && <Typography variant="body2">Selected: {fileName}</Typography>}
    </Box>
  );
};

export default FileUploader;
