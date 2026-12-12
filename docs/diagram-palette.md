# Ludens Agent Blog — Diagram & Chart Palette

A cohesive color specification anchored to the blog's light (`#F6F8FC`) and dark (`#070C15`) editorial themes, designed for flowcharts, architecture diagrams, benchmarks, and inline SVGs.

All tokens are also exposed as CSS custom properties (`--viz-*`) in `src/styles/global.css`, so inline SVGs automatically adapt when switching between light and dark modes.

---

## 1. Canvas, Surface & Connectors

| Role | CSS Token | Light Mode | Dark Mode | Usage |
| :--- | :--- | :--- | :--- | :--- |
| Page Canvas | `--bg` | `#F6F8FC` | `#070C15` | Outer page background |
| Diagram Surface | `--viz-surface` | `#FFFFFF` | `#0E1828` | Chart / diagram container card |
| Neutral Node Fill | `--viz-node` | `#EDF2FA` | `#152338` | Default box / neutral step |
| Grid & Axis Line | `--viz-grid` | `#DCE5F4` | `#1F314D` | Chart gridlines, subtle dividers |
| Edge / Arrow | `--viz-edge` | `#7D8DA6` | `#7085A6` | Flowchart arrows, connectors |
| Primary Ink | `--ink` | `#182436` | `#ECF2FF` | Node titles, values, headings |
| Secondary Label | `--muted` | `#5A6A82` | `#9EB0CB` | Axis ticks, subtitles, edge labels |

---

## 2. Six-Color Categorical Series (Charts & Flowchart Roles)

Ordered by visual priority; calibrated for clear separation and color-vision friendliness:

| # | Name | Flowchart / Semantic Role | Light Stroke / Fill / Border | Dark Stroke / Fill / Border |
| :-: | :--- | :--- | :--- | :--- |
| 1 | **Ludens Cobalt** | Core system / Contract / Primary series | `#427BE9` / `#EBF2FD` / `#8BB0F4` | `#77A7FF` / `#132645` / `#3B68B8` |
| 2 | **Harbor Teal** | World adapter / Input / Success | `#1D9A8A` / `#E7F6F4` / `#79CEC2` | `#4CC9B8` / `#0F2D2C` / `#287A70` |
| 3 | **Orbit Indigo** | Agent / Planner / Reasoning | `#6D62DF` / `#F0EEFD` / `#ADA5F1` | `#9E95FF` / `#1D1C42` / `#584EB8` |
| 4 | **Signal Amber** | Caution / Latency / Highlight | `#D4821C` / `#FDF4E7` / `#EBB976` | `#F0AD52` / `#312311` / `#996722` |
| 5 | **Coral Vermilion** | Failure / Bottleneck / Guardrail | `#D6575C` / `#FDEEF0` / `#EB9EA1` | `#F28488` / `#33171B` / `#9E4448` |
| 6 | **Slate Steel** | Baseline / Logs / Archived | `#667996` / `#EEF2F7` / `#B4C2D6` | `#8EA2C0` / `#172233` / `#475A77` |

---

## 3. Ready-to-Use Tool Snippets

### Mermaid (`%%{init}%%` — Light Mode)

```mermaid
%%{init: {
  'theme': 'base',
  'themeVariables': {
    'background': '#FFFFFF',
    'primaryColor': '#EBF2FD',
    'primaryBorderColor': '#427BE9',
    'primaryTextColor': '#182436',
    'secondaryColor': '#E7F6F4',
    'secondaryBorderColor': '#1D9A8A',
    'secondaryTextColor': '#182436',
    'tertiaryColor': '#F0EEFD',
    'tertiaryBorderColor': '#6D62DF',
    'tertiaryTextColor': '#182436',
    'lineColor': '#7D8DA6',
    'fontFamily': 'Plus Jakarta Sans, sans-serif'
  }
}}%%
flowchart LR
  A[World Snapshot] --> B[Typed Contract]
  B --> C[Agent Planner]
  C --> D[Evidence Log]
```

### Mermaid (`%%{init}%%` — Dark Mode)

```json
{
  "theme": "base",
  "themeVariables": {
    "background": "#0E1828",
    "primaryColor": "#132645",
    "primaryBorderColor": "#77A7FF",
    "primaryTextColor": "#ECF2FF",
    "secondaryColor": "#0F2D2C",
    "secondaryBorderColor": "#4CC9B8",
    "secondaryTextColor": "#ECF2FF",
    "tertiaryColor": "#1D1C42",
    "tertiaryBorderColor": "#9E95FF",
    "tertiaryTextColor": "#ECF2FF",
    "lineColor": "#7085A6"
  }
}
```

### Matplotlib / Seaborn / Plotly / ECharts Array

```python
# Light mode series (for white / #F6F8FC background)
LUDENS_LIGHT = ["#427BE9", "#1D9A8A", "#6D62DF", "#D4821C", "#D6575C", "#667996"]

# Dark mode series (for #070C15 / #0E1828 background)
LUDENS_DARK  = ["#77A7FF", "#4CC9B8", "#9E95FF", "#F0AD52", "#F28488", "#8EA2C0"]
```

### Excalidraw / Figma Quick Rule

- **Never use saturated solid fills on flowchart nodes** — use the soft tinted fill (`*-fill`) + crisp `1.5px` stroke (`--viz-*` or `*-border`) + primary ink (`#182436` / `#ECF2FF`).
- **Keep 70%+ of a diagram neutral** (`--viz-node` + `--viz-edge`) and reserve **Ludens Cobalt (`#427BE9` / `#77A7FF`)** for the single primary path or key metric you want the reader's eye to land on first.
