---
trigger: glob
globs: ["src/components/**/*.tsx", "src/pages/**/*.tsx"]
description: Convenciones de diseño y estado para componentes React
---

# Reglas de Componentes UI

- Usa tipado estricto con interfaces explícitas para todas las `props`.
- No incluyas llamadas directas a `fetch` o `axios` dentro de componentes visuales; delega la lógica a custom hooks.
- Mantén los estilos encapsulados utilizando clases utilitarias estándar.
- Usa Tailwind CSS para los estilos; evita crear hojas CSS separadas salvo casos puntuales.
- Toda fecha mostrada en pantalla o enviada en formularios debe manejarse en formato `DD/MM/YYYY`.
- Mantén los componentes enfocados en una sola responsabilidad; si un archivo supera ~150 líneas, propón dividirlo en subcomponentes o hooks.
- Utiliza íconos de la libreria lucide-react, no implementes íconos planos o de otra librería no especificada.
