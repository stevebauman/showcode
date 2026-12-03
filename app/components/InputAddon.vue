<template>
    <span :class="cn('relative block w-full min-w-0 [&_input]:pl-7', props.class)">
        <slot />
        <span
            aria-hidden="true"
            title="Drag left or right to adjust"
            class="input-addon-icon text-ui-muted pointer-events-none absolute inset-y-0 left-0 flex w-7 items-center justify-center select-none"
            @pointerdown="startDrag"
            @pointermove="adjustValue"
            @pointerup="finishDrag"
            @pointercancel="clearDrag"
            @lostpointercapture="clearDrag"
            @click.prevent
        >
            <component :is="icon" class="size-3.5" />
        </span>
    </span>
</template>

<script setup>
import { cn } from '@/lib/utils';

const props = defineProps({
    icon: { type: [Object, Function], required: true },
    dragStartValue: { type: Number, required: false },
    class: { type: null, required: false },
});

const pixelsPerStep = 3;
let drag = null;

function startDrag(event) {
    const input = event.currentTarget.previousElementSibling;

    if (
        drag ||
        event.button !== 0 ||
        input?.type !== 'number' ||
        input.disabled ||
        input.readOnly
    ) {
        return;
    }

    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag = { input, pointerId: event.pointerId, x: event.clientX, moved: false };
}

function adjustValue(event) {
    if (drag?.pointerId !== event.pointerId) return;

    const steps = Math.trunc((event.clientX - drag.x) / pixelsPerStep);
    if (!steps) return;

    drag.x += steps * pixelsPerStep;
    drag.moved = true;

    const { input } = drag;
    if (input.disabled || input.readOnly) return;

    const previousValue = input.value;
    if (input.value === '' && props.dragStartValue != null) {
        input.valueAsNumber = props.dragStartValue;
    }

    if (steps > 0) {
        input.stepUp(steps);
    } else {
        input.stepDown(-steps);
    }

    if (input.value !== previousValue) {
        input.dispatchEvent(new Event('input', { bubbles: true }));
    }
}

function finishDrag(event) {
    if (drag?.pointerId !== event.pointerId) return;

    if (!drag.moved) drag.input.focus();
    drag = null;
}

function clearDrag(event) {
    if (drag?.pointerId === event.pointerId) drag = null;
}
</script>

<style scoped>
:slotted(input[type='number']:enabled:not([readonly])) + .input-addon-icon {
    pointer-events: auto;
    touch-action: none;
    cursor: ew-resize;
}

:slotted(input:disabled) + .input-addon-icon {
    opacity: 0.5;
}
</style>
