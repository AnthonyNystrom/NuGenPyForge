# Property Completeness Plan

Goal: complete widget property definitions across all 6 frameworks, organized into Common / Advanced / Layout collapsible groups in the Property Panel.

## Phase 1 — Type system + UI grouping ✅

- [x] 1.1 Add `category?: "common" | "advanced" | "layout"` to `PropertyDefinition`
- [x] 1.2 PropertyPanel groups properties into 3 collapsible sections
- [x] 1.3 Persist collapsed/expanded state per category in localStorage
- [x] 1.4 Default: Common open, Advanced collapsed, Layout collapsed

## Phase 2 — Categorize existing properties (no functional change) ✅

- [x] 2.1 Inferred via `inferCategory(key)` helper in PropertyPanel — no data file edits needed
- [x] 2.2 Common keys (text/colors/font/etc.), Layout keys (padding/sizing/orientation), else Advanced

## Phase 3 — Add missing properties ✅

- [x] 3.1 Tkinter: button/label/entry got state, image, validate, disabledforeground, etc.
- [x] 3.2 CustomTkinter: image, hover, cursor across button/label/entry
- [x] 3.3 PyQt: enabled, cursor, icon, pixmap, inputMask, clearButtonEnabled across 5 widgets
- [x] 3.4 Kivy: entry got missing `text` + multiline/bold/italic; label got bold/italic/markup; button got bold/italic
- [x] 3.5 wxPython: enabled, tooltip, cursor, style flags across 5 widgets
- [x] 3.6 Toga: TextInput got `validators`

## Phase 4 — Wire new properties through generators ✅

- [x] 4.1 Tkinter: image (PhotoImage), state/cursor/validate flow through generic system
- [x] 4.2 PyQt: enabled, cursor (QCursor), icon (QIcon), pixmap (QPixmap), inputMask, scaledContents, openExternalLinks, cursorPosition
- [x] 4.3 Kivy: text for Entry (CRITICAL), bold, italic, multiline, markup, text_size, font_name, cursor_color
- [x] 4.4 wxPython: enabled, tooltip, cursor (wx.CURSOR_*), style flags (wx.BU_*/TE_*/ALIGN_*)
- [x] 4.5 CustomTkinter: image (CTkImage + PIL), cursor, hover, text_color_disabled

## Phase 5 — Verification ✅

- [x] 5.1 `npm run audit:properties` → 81% overall (730 live, 168 ghost)
- [x] 5.2 `npm run verify:multiform` → 54/54 pass
- [x] 5.3 TypeScript: zero errors
- [ ] 5.4 Manual visual check in running app (pending restart)
