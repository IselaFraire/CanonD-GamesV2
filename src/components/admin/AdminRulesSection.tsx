import React, { useState, useMemo, useCallback } from "react";
import {
  ShieldAlert,
  Plus,
  RotateCcw,
  Pencil,
  Trash2,
  Check,
  X,
} from "lucide-react";
import { DataTable } from "../ui/DataTable";
import type { DataTableColumn } from "../ui/DataTable";
import { useRulesStore } from "../../store/rulesStore";
import { useUiStore } from "../../store/uiStore";
import type { RuleItem } from "../../types";

interface AdminRulesSectionProps {
  onNotify: (type: "success" | "error", message: string) => void;
}

export const AdminRulesSection: React.FC<AdminRulesSectionProps> = ({
  onNotify,
}) => {
  const { rules, addRule, updateRule, deleteRule, resetToDefaults } =
    useRulesStore();
  const requestConfirm = useUiStore((state) => state.requestConfirm);

  const [isAddRuleOpen, setIsAddRuleOpen] = useState(false);
  const [newRuleDescription, setNewRuleDescription] = useState("");
  const [editingRuleId, setEditingRuleId] = useState<number | null>(null);
  const [editingDescription, setEditingDescription] = useState("");

  const handleCreateRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRuleDescription.trim()) return;

    await addRule(newRuleDescription);
    setNewRuleDescription("");
    setIsAddRuleOpen(false);
    onNotify("success", "Nueva norma agregada con éxito al reglamento.");
  };

  const handleStartEditRule = useCallback((rule: RuleItem) => {
    setEditingRuleId(rule.id);
    setEditingDescription(rule.description);
    setIsAddRuleOpen(false);
  }, []);

  const handleCancelEditRule = useCallback(() => {
    setEditingRuleId(null);
    setEditingDescription("");
  }, []);

  const handleSaveEditRule = useCallback(
    async (ruleId: number) => {
      if (!editingDescription.trim()) {
        onNotify("error", "La descripción de la norma no puede estar vacía.");
        return;
      }

      const success = await updateRule(ruleId, editingDescription);
      if (success) {
        onNotify("success", "Norma del reglamento actualizada con éxito.");
        setEditingRuleId(null);
        setEditingDescription("");
      } else {
        onNotify("error", "No se pudo actualizar la norma.");
      }
    },
    [editingDescription, onNotify, updateRule],
  );

  const handleDeleteRule = useCallback(
    async (ruleId: number) => {
      const confirmDelete = await requestConfirm({
        title: "Eliminar Norma",
        message: "¿Confirmas que deseas eliminar esta norma del reglamento?",
        confirmLabel: "Eliminar",
        cancelLabel: "Cancelar",
        variant: "danger",
      });
      if (!confirmDelete) return;

      const success = await deleteRule(ruleId);
      if (success) {
        onNotify("success", "Norma eliminada del reglamento.");
        if (editingRuleId === ruleId) {
          handleCancelEditRule();
        }
      } else {
        onNotify("error", "No se pudo eliminar la norma seleccionada.");
      }
    },
    [deleteRule, editingRuleId, handleCancelEditRule, onNotify, requestConfirm],
  );

  const handleResetRules = async () => {
    const confirmReset = await requestConfirm({
      title: "Restablecer Reglamento",
      message:
        "¿Deseas restablecer el reglamento a las normas predeterminadas?",
      confirmLabel: "Restablecer",
      cancelLabel: "Cancelar",
      variant: "warning",
    });
    if (!confirmReset) return;

    await resetToDefaults();
    onNotify("success", "Reglamento restaurado a las normas predeterminadas.");
    handleCancelEditRule();
  };

  const columns = useMemo<DataTableColumn<RuleItem>[]>(
    () => [
      {
        key: "number",
        header: "No",
        width: "4rem",
        cellClassName: "align-middle",
        render: (_rule, index) => (
          <span className="text-neon-pink font-bold text-xs">#{index + 1}</span>
        ),
      },
      {
        key: "description",
        header: "Regla",
        cellClassName: "whitespace-normal",
        render: (rule) => {
          const isEditing = editingRuleId === rule.id;
          if (isEditing) {
            return (
              <textarea
                rows={2}
                value={editingDescription}
                onChange={(e) => setEditingDescription(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") handleCancelEditRule();
                }}
                className="w-full px-3 py-1.5 rounded-lg bg-surface-elevated/80 border border-neon-pink/50 text-zinc-100 text-xs outline-none focus:border-neon-pink transition-all resize-none"
              />
            );
          }
          return (
            <p className="text-zinc-200 font-medium leading-relaxed break-words">
              {rule.description}
            </p>
          );
        },
      },
      {
        key: "edit",
        header: "Editar",
        width: "8rem",
        align: "center",
        cellClassName: "align-middle",
        render: (rule) => {
          const isEditing = editingRuleId === rule.id;
          if (isEditing) {
            return (
              <button
                type="button"
                onClick={() => handleSaveEditRule(rule.id)}
                className="py-1 px-2.5 rounded-lg bg-neon-pink hover:bg-neon-pink/80 text-black font-bold uppercase inline-flex items-center gap-1 transition-all cursor-pointer"
                title="Guardar cambios"
              >
                <Check className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Guardar</span>
              </button>
            );
          }
          return (
            <button
              type="button"
              onClick={() => handleStartEditRule(rule)}
              className="py-1 px-2.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white transition-all text-xs font-bold uppercase inline-flex items-center gap-1 cursor-pointer"
              title="Editar regla"
            >
              <Pencil className="w-3.5 h-3.5 text-neon-yellow" />
              <span className="hidden sm:inline">Editar</span>
            </button>
          );
        },
      },
      {
        key: "delete",
        header: "Eliminar",
        width: "9.5rem",
        align: "center",
        headerClassName: "sm:pr-4",
        cellClassName: "align-middle sm:pr-4",
        render: (rule) => {
          const isEditing = editingRuleId === rule.id;
          if (isEditing) {
            return (
              <button
                type="button"
                onClick={handleCancelEditRule}
                className="py-1 px-2.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white transition-all text-xs font-bold uppercase inline-flex items-center gap-1 cursor-pointer"
                title="Cancelar edición"
              >
                <X className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Cancelar</span>
              </button>
            );
          }
          return (
            <button
              type="button"
              onClick={() => handleDeleteRule(rule.id)}
              className="py-1 px-2.5 rounded-lg border border-red-500/30 bg-red-600/10 hover:bg-red-600 text-red-400 hover:text-white transition-all text-xs font-bold uppercase inline-flex items-center gap-1 cursor-pointer"
              title="Eliminar regla"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Eliminar</span>
            </button>
          );
        },
      },
    ],
    [
      editingDescription,
      editingRuleId,
      handleCancelEditRule,
      handleDeleteRule,
      handleSaveEditRule,
      handleStartEditRule,
    ],
  );

  return (
    <div className="bg-surface-card/90 backdrop-blur-md border border-surface-border rounded-2xl overflow-hidden shadow-xl">
      <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10">
        <div className="flex items-center gap-2 text-xs text-white uppercase font-bold">
          <ShieldAlert className="w-4 h-4 text-neon-pink" />
          <span>Reglamento y Normas de Trabajo</span>
        </div>

        <div className="flex items-center justify-end gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => {
              setIsAddRuleOpen((prev) => !prev);
              setEditingRuleId(null);
            }}
            className="py-1.5 px-3 rounded-lg font-bold text-xs uppercase bg-neon-pink/10 hover:bg-neon-pink text-neon-pink hover:text-black border border-neon-pink/50 transition-all flex items-center gap-1.5 cursor-pointer shadow-[0_0_12px_rgba(255,42,119,0.2)] active:scale-95"
          >
            <Plus className="w-3.5 h-3.5" />
            Nueva Regla
          </button>
          <button
            type="button"
            onClick={handleResetRules}
            className="py-1.5 px-2.5 rounded-lg font-bold text-xs uppercase bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white border border-white/10 transition-all flex items-center gap-1 cursor-pointer"
            title="Restablecer reglas por defecto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Restablecer</span>
          </button>
        </div>
      </div>

      {/* Formulario de agregar nueva regla */}
      {isAddRuleOpen && (
        <form
          onSubmit={handleCreateRule}
          className="p-4 bg-neon-pink/5 border-b border-neon-pink/20 space-y-2 animate-fade-in"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-neon-pink flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5" />
              Agregar nueva norma al reglamento
            </span>
          </div>
          <textarea
            required
            rows={2}
            placeholder="Describe la norma obligatoria (ej. No mover los tableros de la cabina...)"
            value={newRuleDescription}
            onChange={(e) => setNewRuleDescription(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-surface-elevated/80 border border-white/10 text-zinc-100 text-xs outline-none focus:border-neon-pink transition-all resize-none placeholder:text-zinc-500"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setIsAddRuleOpen(false);
                setNewRuleDescription("");
              }}
              className="py-1.5 px-5 rounded-lg border border-white/10 text-zinc-400 hover:text-white text-xs cursor-pointer transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="py-1.5 px-5 rounded-lg bg-neon-pink hover:bg-neon-pink/80 text-black font-bold text-xs cursor-pointer transition-all"
            >
              Guardar Regla
            </button>
          </div>
        </form>
      )}

      {/* Tabla Reutilizable de Reglas */}
      <DataTable
        data={rules}
        columns={columns}
        keyExtractor={(rule) => String(rule.id)}
        maxHeightClassName="max-h-[300px]"
        minTableWidthClassName="min-w-[480px]"
        wrapperClassName="overflow-hidden"
        emptyMessage="No hay reglas registradas actualmente. Agrega una nueva norma para que los usuarios la visualicen en la página de reservas."
        paginationItemLabel="reglas"
      />
    </div>
  );
};
