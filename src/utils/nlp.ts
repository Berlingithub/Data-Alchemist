// Lightweight NLP helpers for deterministic parsing of simple English commands
// - parseRuleFromText: convert a plain-English rule into a structured Rule
// - parseDataModification: extract a direct data modification command

import { Rule, RuleType } from "../types/rule";

export interface ParsedRuleResult {
  rule: Rule;
}

export interface ParsedModificationResult {
  entity: "Clients" | "Workers" | "Tasks";
  idField: "ClientID" | "WorkerID" | "TaskID";
  idValue: string;
  field: string;
  value: string | number;
}

function normalizeWhitespace(input: string): string {
  return input.replace(/\s+/g, " ").trim();
}

function extractIds(text: string): string[] {
  // IDs like T1, C12, W7, etc.
  const matches = text.match(/\b([TCW]\d+)\b/gi);
  return matches ? Array.from(new Set(matches.map((m) => m.toUpperCase()))) : [];
}

export function parseRuleFromText(input: string): ParsedRuleResult | null {
  const text = normalizeWhitespace(input.toLowerCase());

  // 1) Co-run pattern
  // Examples:
  // - "co-run T1 and T2"
  // - "make T1 co-run with T2"
  if (/\bco[- ]?run\b/.test(text)) {
    const ids = extractIds(input);
    if (ids.length >= 2) {
      const type: RuleType = "co-run";
      const description = `Co-run ${ids[0]} and ${ids[1]}`;
      return {
        rule: {
          id: `${type}-${ids.join("-")}`,
          type,
          description,
          config: { taskIds: ids.slice(0, 2) },
        },
      };
    }
  }

  // 2) Slot restriction
  // Examples:
  // - "slot restriction for worker W1 slots 1,3"
  // - "restrict W1 to slots 2 and 4"
  if (/\bslot restriction\b|\brestrict\b/.test(text) && /\bslot|slots\b/.test(text)) {
    const workerMatch = input.match(/\bW(\d+)\b/i);
    const slotsMatch = input.match(/slots?[^\d]*(\d+(?:\s*,\s*\d+)*)/i);
    if (workerMatch && slotsMatch) {
      const workerId = `W${workerMatch[1]}`;
      const slots = slotsMatch[1]
        .split(/\s*,\s*/)
        .map((s) => Number(s))
        .filter((n) => !Number.isNaN(n));
      const type: RuleType = "slot-restriction";
      return {
        rule: {
          id: `${type}-${workerId}-${slots.join("-")}`,
          type,
          description: `Restrict ${workerId} to slots ${slots.join(",")}`,
          config: { workerId, slots },
        },
      };
    }
  }

  // 3) Load limit
  // Examples:
  // - "load limit for worker W1 max 2"
  // - "limit W2 to max 3"
  if (/\bload limit\b|\blimit\b/.test(text) && /\bmax\b/.test(text)) {
    const workerMatch = input.match(/\bW(\d+)\b/i);
    const maxMatch = input.match(/\bmax\s*(\d+)\b/i);
    if (workerMatch && maxMatch) {
      const workerId = `W${workerMatch[1]}`;
      const max = Number(maxMatch[1]);
      const type: RuleType = "load-limit";
      return {
        rule: {
          id: `${type}-${workerId}-${max}`,
          type,
          description: `Limit ${workerId} to max ${max}`,
          config: { workerId, max },
        },
      };
    }
  }

  // 4) Phase window
  // Examples:
  // - "phase window for task T3 phases 2-4"
  if (/\bphase window\b/.test(text) && /\bphases?\b/.test(text)) {
    const taskMatch = input.match(/\bT(\d+)\b/i);
    const rangeMatch = input.match(/phases?\s*(\d+)\s*[-to]+\s*(\d+)/i);
    if (taskMatch && rangeMatch) {
      const taskId = `T${taskMatch[1]}`;
      const start = Number(rangeMatch[1]);
      const end = Number(rangeMatch[2]);
      const type: RuleType = "phase-window";
      return {
        rule: {
          id: `${type}-${taskId}-${start}-${end}`,
          type,
          description: `Allow ${taskId} in phases ${start}-${end}`,
          config: { taskId, startPhase: start, endPhase: end },
        },
      };
    }
  }

  // 5) Precedence override
  // Examples:
  // - "T1 before T2"
  // - "precedence T2 after T1"
  if (/\bbefore\b|\bafter\b|\bprecedence\b/.test(text)) {
    const ids = extractIds(input);
    if (ids.length >= 2) {
      const [a, b] = ids.slice(0, 2);
      if (/\bbefore\b/.test(text)) {
        const type: RuleType = "precedence-override";
        return {
          rule: {
            id: `${type}-${a}-before-${b}`,
            type,
            description: `${a} before ${b}`,
            config: { before: a, after: b },
          },
        };
      }
      if (/\bafter\b/.test(text)) {
        const type: RuleType = "precedence-override";
        return {
          rule: {
            id: `${type}-${a}-after-${b}`,
            type,
            description: `${a} after ${b}`,
            config: { before: b, after: a },
          },
        };
      }
    }
  }

  // 6) Pattern match fallback
  // Examples:
  // - "pattern match tasks containing 'auth'"
  if (/\bpattern\b|\bmatch\b|\bcontaining\b/.test(text)) {
    const quoted = input.match(/['"]([^'"]+)['"]/);
    const pattern = quoted ? quoted[1] : input.trim();
    const type: RuleType = "pattern-match";
    return {
      rule: {
        id: `${type}-${pattern.replace(/\s+/g, "-").toLowerCase()}`,
        type,
        description: `Pattern match: ${pattern}`,
        config: { pattern },
      },
    };
  }

  return null;
}

const ENTITY_MAP: Record<string, ParsedModificationResult["entity"]> = {
  client: "Clients",
  clients: "Clients",
  worker: "Workers",
  workers: "Workers",
  task: "Tasks",
  tasks: "Tasks",
};

const ENTITY_ID_FIELD: Record<ParsedModificationResult["entity"], ParsedModificationResult["idField"]> = {
  Clients: "ClientID",
  Workers: "WorkerID",
  Tasks: "TaskID",
};

const FIELD_SYNONYMS: Record<string, string> = {
  // Clients
  priority: "PriorityLevel",
  prioritylevel: "PriorityLevel",
  group: "GroupTag",
  grouptag: "GroupTag",
  attributes: "AttributesJSON",
  attributesjson: "AttributesJSON",
  requestedtaskids: "RequestedTaskIDs",
  // Tasks
  duration: "Duration",
  requiredskills: "RequiredSkills",
  preferredphases: "PreferredPhases",
  maxconcurrent: "MaxConcurrent",
  taskname: "TaskName",
  // Workers
  maxload: "MaxLoadPerPhase",
  maxloadperphase: "MaxLoadPerPhase",
  skills: "Skills",
  availableslots: "AvailableSlots",
  workergroup: "WorkerGroup",
  qualificationlevel: "QualificationLevel",
};

function coerceValue(field: string, raw: string): string | number {
  const numericFields = new Set([
    "PriorityLevel",
    "Duration",
    "MaxConcurrent",
    "MaxLoadPerPhase",
  ]);
  if (numericFields.has(field)) {
    const n = Number(raw);
    return Number.isNaN(n) ? raw : n;
  }
  return raw;
}

export function parseDataModification(input: string): ParsedModificationResult | null {
  const text = normalizeWhitespace(input.toLowerCase());

  // Generic patterns:
  // - "change task T1 duration to 3"
  // - "set client C1 priority to 2"
  // - "update worker W5 max load per phase to 4"

  const entityMatch = text.match(/\b(client|clients|worker|workers|task|tasks)\b/);
  const idMatch = input.match(/\b([TCW]\d+)\b/i);
  const fieldMatch = text.match(/\b(priority level|priority|duration|max concurrent|max load per phase|max load|skills|available slots|group tag|group|attributes json|attributes|requested task ids|task name|preferred phases|required skills)\b/);
  const toMatch = text.match(/\bto\b\s+([^,.;]+)$/);

  if (!entityMatch || !idMatch || !fieldMatch || !toMatch) return null;

  const entity = ENTITY_MAP[entityMatch[1] as keyof typeof ENTITY_MAP];
  const idValue = idMatch[1].toUpperCase();

  const canonicalFieldKey = fieldMatch[1].replace(/\s+/g, "").toLowerCase();
  const field = FIELD_SYNONYMS[canonicalFieldKey] || canonicalFieldKey;

  const rawValue = toMatch[1].trim().replace(/^['"]|['"]$/g, "");
  const value = coerceValue(field, rawValue);

  return {
    entity,
    idField: ENTITY_ID_FIELD[entity],
    idValue,
    field,
    value,
  };
}


