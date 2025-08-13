import { Client } from '../types/client';
import { Worker } from '../types/worker';
import { Task } from '../types/task';

export type EntityErrorMap = Record<string, Record<string, string>>; // { rowId: { field: errorMsg } }

export function validateClients(clients: Client[], allTaskIDs: Set<string>): EntityErrorMap {
  const errors: EntityErrorMap = {};
  const seenIDs = new Set<string>();
  clients.forEach((client, idx) => {
    const rowId = client.ClientID || `row${idx}`;
    errors[rowId] = {};
    if (!client.ClientID) errors[rowId].ClientID = 'Missing ClientID';
    if (seenIDs.has(client.ClientID)) errors[rowId].ClientID = 'Duplicate ClientID';
    seenIDs.add(client.ClientID);
    if (!client.ClientName) errors[rowId].ClientName = 'Missing ClientName';
    if (client.PriorityLevel < 1 || client.PriorityLevel > 5) errors[rowId].PriorityLevel = 'PriorityLevel must be 1-5';
    // Validate RequestedTaskIDs
    if (client.RequestedTaskIDs) {
      const ids = client.RequestedTaskIDs.split(',').map(s => s.trim());
      ids.forEach(id => {
        if (id && !allTaskIDs.has(id)) {
          errors[rowId].RequestedTaskIDs = `Unknown TaskID: ${id}`;
        }
      });
    }
    // Validate AttributesJSON
    if (client.AttributesJSON) {
      try {
        JSON.parse(client.AttributesJSON);
      } catch {
        errors[rowId].AttributesJSON = 'Malformed JSON';
      }
    }
    if (Object.keys(errors[rowId]).length === 0) delete errors[rowId];
  });
  return errors;
}

export function validateWorkers(workers: Worker[]): EntityErrorMap {
  const errors: EntityErrorMap = {};
  const seenIDs = new Set<string>();
  workers.forEach((worker, idx) => {
    const rowId = worker.WorkerID || `row${idx}`;
    errors[rowId] = {};
    if (!worker.WorkerID) errors[rowId].WorkerID = 'Missing WorkerID';
    if (seenIDs.has(worker.WorkerID)) errors[rowId].WorkerID = 'Duplicate WorkerID';
    seenIDs.add(worker.WorkerID);
    if (!worker.WorkerName) errors[rowId].WorkerName = 'Missing WorkerName';
    // Validate AvailableSlots (should be numeric list)
    if (worker.AvailableSlots) {
      const slots = worker.AvailableSlots.split(',').map(s => s.trim());
      if (slots.some(s => isNaN(Number(s)))) {
        errors[rowId].AvailableSlots = 'Non-numeric value in AvailableSlots';
      }
    }
    if (worker.MaxLoadPerPhase < 1) errors[rowId].MaxLoadPerPhase = 'MaxLoadPerPhase < 1';
    if (Object.keys(errors[rowId]).length === 0) delete errors[rowId];
  });
  return errors;
}

export function validateTasks(tasks: Task[]): EntityErrorMap {
  const errors: EntityErrorMap = {};
  const seenIDs = new Set<string>();
  tasks.forEach((task, idx) => {
    const rowId = task.TaskID || `row${idx}`;
    errors[rowId] = {};
    if (!task.TaskID) errors[rowId].TaskID = 'Missing TaskID';
    if (seenIDs.has(task.TaskID)) errors[rowId].TaskID = 'Duplicate TaskID';
    seenIDs.add(task.TaskID);
    if (!task.TaskName) errors[rowId].TaskName = 'Missing TaskName';
    if (task.Duration < 1) errors[rowId].Duration = 'Duration < 1';
    if (task.MaxConcurrent < 1) errors[rowId].MaxConcurrent = 'MaxConcurrent < 1';
    if (Object.keys(errors[rowId]).length === 0) delete errors[rowId];
  });
  return errors;
}
