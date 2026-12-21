# Kept lesson helpers (neural-networks track)

The shared kit lives in `@/components/lesson` and `@/components/viz`. This folder keeps only
what the shared kit does not have yet. Later lessons (activation-functions, multilayer-perceptron,
backpropagation) import these from `@/routes/_app/perceptron/-components/kit`.

Kept helpers: TryThis, Segmented, StepControls, useRafRunner, LossChart (multi-series),
DecisionMap/decisionGrid, heatmap-image.

- `TryThis`: latching goals. A goal stays ticked once reached. Renders the shared `TryThis` per goal.
- `Segmented`: radio-group buttons.
- `StepControls` + `useRafRunner`: play/pause/step/reset with a requestAnimationFrame loop that stops on unmount.
- `LossChart`: multi-series loss chart (the shared `LossChart` has one series).
- `DecisionMap` + `decisionGrid`: coloured cell background for a decision region.
- `heatmap-image`: lives on the later lesson branches. It is not on this branch.

Delete a helper when the shared kit covers it and no lesson imports it.
