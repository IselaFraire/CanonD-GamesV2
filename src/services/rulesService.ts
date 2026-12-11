import type { IRulesService } from "./IRulesService";
import type { RuleItem } from "../types";
import { RULES_DATA } from "../data/infoData";

const RULES_STORAGE_KEY = "canond_rules_data";
const LEGACY_RULES_STORAGE_KEY = "canond-rules-storage";

function readStoredRules(): RuleItem[] {
  try {
    const raw = localStorage.getItem(RULES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }

    const legacyRaw = localStorage.getItem(LEGACY_RULES_STORAGE_KEY);
    if (legacyRaw) {
      const legacyParsed = JSON.parse(legacyRaw);
      const legacyRules = legacyParsed?.state?.rules;
      if (Array.isArray(legacyRules)) {
        localStorage.setItem(RULES_STORAGE_KEY, JSON.stringify(legacyRules));
        return legacyRules;
      }
    }

    return [...RULES_DATA];
  } catch {
    return [...RULES_DATA];
  }
}

function writeStoredRules(rules: RuleItem[]): void {
  try {
    localStorage.setItem(RULES_STORAGE_KEY, JSON.stringify(rules));
  } catch (err) {
    console.error("Error guardando reglamento en localStorage:", err);
  }
}

export class MockRulesService implements IRulesService {
  async getRules(): Promise<RuleItem[]> {
    return readStoredRules();
  }

  async addRule(description: string): Promise<RuleItem> {
    const current = readStoredRules();
    const nextId =
      current.length > 0 ? Math.max(...current.map((r) => r.id)) + 1 : 1;
    const newRule: RuleItem = {
      id: nextId,
      description: description.trim(),
    };
    const updated = [...current, newRule];
    writeStoredRules(updated);
    return newRule;
  }

  async updateRule(id: number, description: string): Promise<boolean> {
    const current = readStoredRules();
    const exists = current.some((r) => r.id === id);
    if (!exists) return false;

    const updated = current.map((r) =>
      r.id === id ? { ...r, description: description.trim() } : r,
    );
    writeStoredRules(updated);
    return true;
  }

  async deleteRule(id: number): Promise<boolean> {
    const current = readStoredRules();
    const exists = current.some((r) => r.id === id);
    if (!exists) return false;

    const updated = current.filter((r) => r.id !== id);
    writeStoredRules(updated);
    return true;
  }

  async resetToDefaults(): Promise<RuleItem[]> {
    const defaults = [...RULES_DATA];
    writeStoredRules(defaults);
    return defaults;
  }
}

class LazyFirebaseRulesService implements IRulesService {
  private delegatePromise?: Promise<IRulesService>;

  private getDelegate(): Promise<IRulesService> {
    this.delegatePromise ??= import("./firebase/firebaseRulesService").then(
      ({ FirebaseRulesService }) => new FirebaseRulesService(),
    );
    return this.delegatePromise;
  }

  async getRules(): Promise<RuleItem[]> {
    return (await this.getDelegate()).getRules();
  }

  async addRule(description: string): Promise<RuleItem> {
    return (await this.getDelegate()).addRule(description);
  }

  async updateRule(id: number, description: string): Promise<boolean> {
    return (await this.getDelegate()).updateRule(id, description);
  }

  async deleteRule(id: number): Promise<boolean> {
    return (await this.getDelegate()).deleteRule(id);
  }

  async resetToDefaults(): Promise<RuleItem[]> {
    return (await this.getDelegate()).resetToDefaults();
  }
}

export const rulesService: IRulesService =
  import.meta.env.VITE_DATA_PROVIDER === "firebase"
    ? new LazyFirebaseRulesService()
    : new MockRulesService();
