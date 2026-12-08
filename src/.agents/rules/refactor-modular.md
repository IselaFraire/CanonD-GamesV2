---
trigger: model_decision
description: Aplica esta regla cuando el usuario pida refactorizar archivos grandes, modularizar código o dividir componentes monolíticos.
---

# Guía de Refactorización Modular

1. Identifica responsabilidades separadas (lógica de datos, estado de UI, utilidades puras) antes de mover código.
2. Extrae cada responsabilidad en módulos pequeños con nombres descriptivos.
3. Conserva intactos los contratos de entrada/salida (props, firmas de funciones y formatos de datos).
4. Al terminar, lista qué archivo se dividió, qué nuevos módulos se crearon y verifica que no queden imports rotos.
