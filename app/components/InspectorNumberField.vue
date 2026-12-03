<template>
    <div class="relative min-w-0">
        <InputAddon :icon="icon" :drag-start-value="dragStartValue">
            <Input
                :id="id"
                type="number"
                min="0"
                :max="max"
                step="1"
                :disabled="disabled"
                :aria-description="unit === '%' ? 'Percent' : 'Pixels'"
                class="pr-6 tabular-nums"
                :placeholder="modelValue === '' ? 'Mixed' : undefined"
                :model-value="draft"
                @update:model-value="edit"
                @blur="commit"
                @keydown.enter="$event.target.blur()"
            />
        </InputAddon>
        <span
            aria-hidden="true"
            class="text-ui-muted pointer-events-none absolute inset-y-0 right-2 flex items-center text-xs"
        >
            {{ unit }}
        </span>
    </div>
</template>

<script setup>
import { ref, watch } from 'vue';
import InputAddon from '@/components/InputAddon.vue';

const props = defineProps({
    id: { type: String, required: true },
    modelValue: { type: [Number, String], required: true },
    max: { type: Number, required: false },
    unit: { type: String, required: true },
    icon: { type: [Object, Function], required: true },
    dragStartValue: { type: Number, required: false },
    disabled: { type: Boolean, default: false },
});

const emit = defineEmits(['update:modelValue']);
const draft = ref(props.modelValue);

watch(
    () => props.modelValue,
    (value) => {
        draft.value = value;
    }
);

function edit(value) {
    draft.value = value;

    if (Number.isInteger(value) && value >= 0 && value <= (props.max ?? Infinity)) {
        emit('update:modelValue', value);
    }
}

function commit() {
    if (draft.value === props.modelValue) return;

    if (draft.value === '') {
        draft.value = props.modelValue;
        return;
    }

    draft.value = Math.min(props.max ?? Infinity, Math.max(0, Math.round(draft.value)));
    emit('update:modelValue', draft.value);
}
</script>
