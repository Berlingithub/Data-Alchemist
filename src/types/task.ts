export interface Task {
  TaskID: string;
  TaskName: string;
  Category: string;
  Duration: number;
  RequiredSkills: string; // comma-separated or array in UI
  PreferredPhases: string; // comma-separated or array in UI
  MaxConcurrent: number;
}
