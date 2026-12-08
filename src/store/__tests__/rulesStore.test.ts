import { beforeEach, describe, expect, it } from "vitest";
import { RULES_DATA } from "../../data/infoData";
import { useRulesStore } from "../rulesStore";

describe("useRulesStore (servicio asíncrono)", () => {
  beforeEach(async () => {
    localStorage.clear();
    await useRulesStore.getState().resetToDefaults();
  });

  it("inicializa y carga las reglas predeterminadas del local", async () => {
    await useRulesStore.getState().fetchRules();
    expect(useRulesStore.getState().isInitialized).toBe(true);
    expect(useRulesStore.getState().rules).toEqual(RULES_DATA);
  });

  it("agrega, actualiza y elimina reglas de forma asíncrona", async () => {
    const created = await useRulesStore
      .getState()
      .addRule("  Limpiar suela antes de subir al pad  ");

    expect(created.description).toBe("Limpiar suela antes de subir al pad");
    expect(useRulesStore.getState().rules).toContainEqual(created);

    const updated = await useRulesStore
      .getState()
      .updateRule(created.id, "Usar calzado deportivo limpio");
    expect(updated).toBe(true);
    expect(
      useRulesStore.getState().rules.find((r) => r.id === created.id)
        ?.description,
    ).toBe("Usar calzado deportivo limpio");

    await expect(
      useRulesStore.getState().updateRule(99999, "Inexistente"),
    ).resolves.toBe(false);

    const deleted = await useRulesStore.getState().deleteRule(created.id);
    expect(deleted).toBe(true);
    expect(
      useRulesStore.getState().rules.find((r) => r.id === created.id),
    ).toBeUndefined();

    await expect(useRulesStore.getState().deleteRule(99999)).resolves.toBe(
      false,
    );
  });

  it("migra reglas heredadas desde canond-rules-storage si existen", async () => {
    localStorage.clear();
    localStorage.setItem(
      "canond-rules-storage",
      JSON.stringify({
        state: {
          rules: [{ id: 1, description: "Regla migrada" }],
        },
      }),
    );

    await useRulesStore.getState().fetchRules();
    expect(useRulesStore.getState().rules).toEqual([
      { id: 1, description: "Regla migrada" },
    ]);
  });
});
