import type { RuleItem } from "../types";

export interface IRulesService {
  getRules(): Promise<RuleItem[]>;
  addRule(description: string): Promise<RuleItem>;
  updateRule(id: number, description: string): Promise<boolean>;
  deleteRule(id: number): Promise<boolean>;
  resetToDefaults(): Promise<RuleItem[]>;
}
