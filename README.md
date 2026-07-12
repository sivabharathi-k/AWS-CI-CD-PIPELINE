# Taskify — To-Do List

A modern, responsive, and accessible To-Do List web app built with pure HTML5, CSS3, and Vanilla JavaScript (ES6). No frameworks. No backend. No persistence.

---

## Features

| Feature | Details |
|---|---|
| ✅ Add Task | Type and press **Enter** or click **Add** |
| ✅ Mark Complete | Click the circle button to toggle done/undone |
| ✅ Delete Task | Click the trash icon to remove a task |
| ✅ Filter Tasks | Switch between **All / Active / Completed** views |
| ✅ Clear Completed | One-click bulk removal of finished tasks |
| ✅ Live Stats | Real-time counters for Total, Active, and Done tasks |
| ✅ Input Validation | Prevents empty or whitespace-only task submission |
| ✅ Responsive | Works on mobile, tablet, and desktop |
| ✅ Animated UI | Smooth entry/exit animations and micro-interactions |
| ✅ Accessible | ARIA labels, roles, live regions, and keyboard navigation |

---

## Technologies Used

- **HTML5** — Semantic markup, ARIA attributes
- **CSS3** — Custom properties, Flexbox, keyframe animations
- **Vanilla JavaScript ES6** — DOM manipulation, event listeners, closures

No libraries. No frameworks. No build tools.

---

## Folder Structure

```
todo-list/
│
├── index.html              ← Main HTML document
│
├── css/
│   └── style.css           ← All styles (CSS variables, layout, animations)
│
├── js/
│   └── script.js           ← All logic (state, DOM, events, helpers)
│
├── assets/
│   └── icons/
│       ├── check-circle.svg
│       ├── plus-circle.svg
│       ├── plus.svg
│       └── clipboard.svg
│
└── README.md               ← You are here
```

---

## How to Run

No server or build step required.

1. **Clone or download** this repository.
2. Open **`todo-list/index.html`** in any modern browser (Chrome, Firefox, Edge, Safari).
3. Start adding tasks!

> **Tip:** Double-click `index.html` in File Explorer / Finder to open it directly.

---

## Project Limitations

- **No data persistence** — All tasks live only in JavaScript memory. Refreshing or closing the browser tab will erase all tasks.
- **No cloud sync** — Tasks exist on one browser tab only.
- **No editing** — Tasks cannot be renamed after creation (by design for simplicity).

These limitations are intentional per the project specification. To add persistence, `localStorage` can be integrated with minimal changes.

---

## Code Quality Notes

- All functions are small, named, and single-responsibility.
- State is a plain array of objects (`tasks[]`).
- CSS is organized with section comments and uses `--custom-properties` for the entire design system.
- JavaScript is `'use strict'` and uses no globals beyond the module scope.

---

*Built with ❤️ using only the web platform.*
