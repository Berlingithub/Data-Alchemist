export interface Client {
  ClientID: string;
  ClientName: string;
  PriorityLevel: number;
  RequestedTaskIDs: string; // comma-separated or array in UI
  GroupTag: string;
  AttributesJSON: string;
}
