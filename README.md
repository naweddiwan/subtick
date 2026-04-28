# Subtick

An iOS todo app built around tasks and subtasks, with reminders that keep nudging you until work is actually done.

## Overview

Subtick is a hierarchical todo app. The home screen lists top-level **tasks**, each represented as a row with a checkbox and a title. Tapping a task opens it to reveal its **subtasks**, which are themselves tickable. A parent task auto-completes only when every one of its subtasks is complete — no manual rollup required.

## Features

### Home Screen

- Displays a vertical list of tasks.
- Each task row consists of:
  - A checkbox on the left.
  - A heading/title to its right.
- Tasks are presented as rounded, card-style rows.

### Task Detail View

- Opening a task reveals its subtasks beneath or within it.
- Each subtask row mirrors the task row: checkbox + title.
- Subtasks are individually tickable.

### Auto-Completion & Reordering

- When **all** subtasks of a task are checked, the parent task is automatically marked complete.
- Completed tasks move to the **bottom** of the home screen list, keeping active work at the top.

### Reminders (per subtask)

Each subtask can have a reminder attached. Three modes are supported:

1. **One-time reminder** — fires at a fixed date/time selected by the user.
2. **Recurring reminder** — fires on a repeating schedule and **keeps firing until the subtask is marked complete**.
3. **Location-based reminder** — fires when the user arrives at (or leaves) a user-selected location. Requires the subtask to have a location attached.

Reminders are configured per-subtask (not per parent task).

### Subtask Details

- Each subtask has a mandatory title and checkbox.
- Optionally, a subtask can carry extra context:
  - **Notes / details** — free-form text for anything that doesn't fit in the title.
  - **Location** — an address or map-picked point, used for location-based reminders (and displayed on the subtask).
- All optional fields are hidden when empty so simple subtasks stay simple.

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

## Data Model (sketch)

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

- iOS (native).

## Status

Requirements gathering — implementation not yet started.


Design aesthetics:
1. It should be minimal yet modern with clean aesthetics
2. Smooth and fast animations
3. Use dark color and gradient
4. When a subtask is ticked, animation should be little celebratory and when complete task is ticked then more celebratory

Implement the app