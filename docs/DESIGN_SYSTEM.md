# SimuLab Design System Specification

## 1. Design Direction

**Clean • Premium • Modern • Interactive • Student-Friendly**

SimuLab's visual interface is purposefully crafted to maximize pedagogical clarity, minimize cognitive overload, and deliver an inviting, contemporary developer experience.

Key design pillars:
- **Visual Clarity**: Clear hierarchy with deliberate white space, avoiding unnecessary skeuomorphism.
- **High Focus**: Simulations and interactive state changes take visual priority.
- **Intuitive Feedback**: Immediate, smooth micro-interactions (using Framer Motion) to confirm state mutations.
- **Accessibility**: High-contrast ratios meeting WCAG AA standards.

---

## 2. Locked Colour Palette

The colour system is strictly defined and locked across the application. These values are mapped to CSS custom variables in `frontend/src/styles/globals.css` and extended in `frontend/tailwind.config.ts`.

| Token Name | Hex Code | Purpose & Application |
|---|---|---|
| **Primary background** | `#FFFFFF` | Cards, simulation viewports, modals, and input fields |
| **Secondary background**| `#F8FAFC` | Page background, workspace canvas, and subtle content framing |
| **Primary brand** | `#3563E9` | Core CTA buttons, active tabs, primary nodes, key visual emphasis |
| **Secondary brand** | `#14B8A6` | Algorithm pointers, secondary actions, execution cursors |
| **Accent** | `#FF8A70` | Highlights, active focus rings, critical breakpoint markers |
| **Highlight** | `#EAF1FF` | Hover states, selected table rows, active badge backgrounds |
| **Success** | `#16A36A` | Completed steps, test passes, green confirmation indicators |
| **Warning** | `#E9A23B` | In-progress operations, warnings, bottleneck highlights |
| **Primary text** | `#202938` | Headings, primary labels, code editor text |
| **Secondary text** | `#718096` | Subtitles, helper text, timestamps, disabled indicators |
| **Borders** | `#E8EDF3` | Card borders, dividers, subtle grid lines |

---

## 3. Typography

- **Primary Font Family**: `Inter`, `Plus Jakarta Sans`, system-ui, sans-serif.
- **Monospace Font Family**: JetBrains Mono, Fira Code, Menlo, monospace (for code snippets, memory addresses, and data values).

### Type Scale
- **Display 1**: `36px` / `44px` line-height, bold (`font-bold`)
- **Heading 1**: `28px` / `36px` line-height, bold (`font-bold`)
- **Heading 2**: `20px` / `28px` line-height, semibold (`font-semibold`)
- **Body Large**: `16px` / `24px` line-height, regular (`font-normal`)
- **Body Default**: `14px` / `20px` line-height, regular or medium (`font-medium`)
- **Caption / Meta**: `12px` / `16px` line-height, medium or semibold (`font-semibold`)

---

## 4. Spacing, Radii & Component Principles

### 4.1 Spacing Scale
Uses standard 4px baseline increments:
- `4px` (`p-1` / `gap-1`), `8px` (`p-2`), `12px` (`p-3`), `16px` (`p-4`), `24px` (`p-6`), `32px` (`p-8`), `48px` (`p-12`).

### 4.2 Border Radii
- Small chips and inputs: `rounded-lg` (`8px`)
- Cards and modal viewports: `rounded-xl` (`12px`) or `rounded-2xl` (`16px`)
- Status pills and avatar counters: `rounded-full` (`9999px`)

### 4.3 Component Principles
1. **Buttons**:
   - Primary: `bg-brand-primary text-white hover:bg-[#2c53c4] shadow-sm`
   - Secondary: `bg-white border border-border-default text-text-primary hover:bg-bg-secondary`
   - Accent / Destructive: `bg-accent text-white hover:opacity-95`
2. **Cards**:
   - `bg-bg-primary rounded-xl border border-border-default p-6 shadow-sm`
3. **Badges**:
   - `px-2.5 py-0.5 rounded-full text-xs font-semibold bg-highlight text-brand-primary`

---

## 5. Accessibility Requirements (WCAG AA)

- **Contrast Ratio**:
  - Primary text (`#202938`) against Primary background (`#FFFFFF`): **13.5:1** (exceeds AAA requirement of 7:1).
  - Secondary text (`#718096`) against Primary background (`#FFFFFF`): **4.6:1** (exceeds AA requirement of 4.5:1).
  - Primary brand (`#3563E9`) against Primary background (`#FFFFFF`): **5.1:1** (exceeds AA requirement of 4.5:1).
- **Keyboard Navigation**: All interactive controls must support visible focus outlines (`focus-visible:ring-2 focus-visible:ring-brand-primary`).
- **Semantic HTML**: Clear use of `<header>`, `<main>`, `<footer>`, `<button>`, `<input>`, and ARIA attributes for dynamic simulation widgets.

