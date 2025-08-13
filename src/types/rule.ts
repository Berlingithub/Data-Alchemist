export type RuleType =
  | 'co-run'
  | 'slot-restriction'
  | 'load-limit'
  | 'phase-window'
  | 'pattern-match'
  | 'precedence-override';

export interface Rule {
  id: string;
  type: RuleType;
  description: string;
  config: any; // Specific config per rule type
  priority?: number;
}
