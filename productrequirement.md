# Subtick — Product Requirements

An iOS todo app built around tasks and subtasks, with reminders that keep nudging you until the work is actually done.

## Overview

Subtick is a hierarchical todo app. The home screen lists top-level **tasks**. Tapping a task opens 
it to reveal its **subtasks**, which are themselves tickable. A parent task auto-completes only when every one of its subtasks is complete — no manual rollup required.

## Functional Requirements

### Home Screen

- Vertical list of tasks.
- Each task row consists of:
  - A checkbox on the left.
  - A title to its right.
- Tasks are presented as rounded, card-style rows.

### Task Detail View

- Opening a task reveals its subtasks inline.
- Each subtask row mirrors the task row: checkbox + title.
- Subtasks are individually tickable.

### Auto-Completion & Reordering

- When **all** subtasks of a task are checked, the parent task is automatically marked complete.
- Completed tasks move to the **bottom** of the home screen list, keeping active work at the top.

### Subtask Details

- Each subtask has a mandatory title and checkbox.
- Optionally, a subtask can carry extra context:
  - **Notes / details** — free-form text for anything that doesn't fit in the title.
  - **Location** — an address or map-picked point, used for location-based reminders (and displayed on the subtask).
- All optional fields are hidden when empty so simple subtasks stay simple.

### Reminders (per subtask)

Each subtask can have a reminder attached. Three modes are supported:

1. **One-time reminder** — fires at a fixed date/time selected by the user.
2. **Recurring reminder** — fires on a repeating schedule and **keeps firing until the subtask is marked complete**.
3. **Location-based reminder** — fires when the user arrives at (or leaves) a user-selected location. Requires the subtask to have a location attached.

Reminders are configured per-subtask (not per parent task).

### Search

- Global search across **all** items: tasks, subtasks, notes/details, and locations.
- Results include completed items as well as active ones.

### Calendar View

- A calendar screen visualizes items by **due date**.
- Tapping a date shows the tasks/subtasks due that day.
- Users can switch between month and week views.

### Home Screen Widget

- iOS home screen widget surfacing current/upcoming tasks at a glance.
- Tapping the widget deep-links into the relevant task.

### Theming

- **Dark mode only.** Subtick does not ship a light theme — dark is the single, intentional visual identity.

## Design Aesthetics

1. **Minimal yet modern** — clean aesthetics with generous whitespace and strong typography. No decoration for its own sake.
2. **Smooth and fast animations** — every interaction responds with spring-based, GPU-accelerated motion. Never janky, never blocking.
3. **Dark colors and gradients** — layered dark backgrounds with subtle gradients; accent gradients on interactive elements (checkboxes, CTAs).
4. **Celebratory completions** — when a subtask is ticked, a small celebratory animation plays (confetti burst + spring scale). When a full task completes, the celebration is larger and more pronounced (bigger burst, success haptic).

## Data Model

- **Task**
  - `id`
  - `title`
  - `isComplete` (derived from subtasks)
  - `dueDate?`
  - `subtasks: [Subtask]`
- **Subtask**
  - `id`
  - `title`
  - `isComplete`
  - `details?` (free-form notes)
  - `location?`
  - `dueDate?`
  - `reminder?`
- **Location**
  - `label`
  - `latitude`, `longitude`
  - `radius` (for geofenced reminders)
- **Reminder**
  - `type`: `oneTime` | `recurring` | `location`
  - `fireAt` (for `oneTime`)
  - `schedule` (for `recurring`, e.g. interval or rule)
  - `trigger` (for `location`: `onArrival` | `onDeparture`)

## Platform

- iOS.
