import { create } from "zustand";
import type { RuleItem } from "../types";
import { RULES_DATA } from "../data/infoData";
import { rulesService } from "../services/rulesService";

interface RulesState {
  rules: RuleItem[];
  isLoading: boolean;
  isInitialized: boolean;
  fetchRules: () => Promise<void>;
  addRule: (description: string) => Promise<RuleItem>;
  updateRule: (id: number, description: string) => Promise<boolean>;
  deleteRule: (id: number) => Promise<boolean>;
  resetToDefaults: () => Promise<void>;
}

export const useRulesStore = create<RulesState>()((set) => ({
  rules: [...RULES_DATA],
  isLoading: false,
  isInitialized: false,

  fetchRules: async () => {
    set({ isLoading: true });
    try {
      const loaded = await rulesService.getRules();
      set({ rules: loaded, isInitialized: true });
    } finally {
      set({ isLoading: false });
    }
  },

  addRule: async (description: string) => {
    const created = await rulesService.addRule(description);
    set((state) => ({
      rules: [...state.rules, created],
    }));
    return created;
  },

  updateRule: async (id: number, description: string) => {
    const updated = await rulesService.updateRule(id, description);
    if (updated) {
      const cleanDescription = description.trim();
      set((state) => ({
        rules: state.rules.map((r) =>
          r.id === id ? { ...r, description: cleanDescription } : r,
        ),
      }));
    }
    return updated;
  },

  deleteRule: async (id: number) => {
    const deleted = await rulesService.deleteRule(id);
    if (deleted) {
      set((state) => ({
        rules: state.rules.filter((r) => r.id !== id),
      }));
    }
    return deleted;
  },

  resetToDefaults: async () => {
    const defaults = await rulesService.resetToDefaults();
    set({ rules: defaults });
  },
}));

if (typeof window !== "undefined") {
  useRulesStore
    .getState()
    .fetchRules()
    .catch((err) => {
      console.error("Error inicializando reglamento desde el servicio:", err);
    });
}
