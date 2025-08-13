export interface Worker {
  WorkerID: string;
  WorkerName: string;
  Skills: string; // comma-separated or array in UI
  AvailableSlots: string; // comma-separated or array in UI
  MaxLoadPerPhase: number;
  WorkerGroup: string;
  QualificationLevel: string;
}
