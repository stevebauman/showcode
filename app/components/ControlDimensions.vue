<template>
    <div class="grid grid-cols-2 gap-2">
        <InputAddon :icon="MoveHorizontalIcon">
            <Input
                :id="`${id}-width`"
                aria-label="Canvas width"
                title="Canvas width"
                type="number"
                min="1"
                max="5000"
                class="h-8 tabular-nums"
                :model-value="width"
                :disabled="lockWindowSize"
                @update:model-value="$emit('update:width', $event)"
            />
        </InputAddon>
        <InputAddon :icon="MoveVerticalIcon">
            <Input
                :id="`${id}-height`"
                aria-label="Canvas height"
                title="Canvas height"
                type="number"
                min="1"
                max="5000"
                class="h-8 tabular-nums"
                :model-value="height"
                :disabled="lockWindowSize"
                @update:model-value="$emit('update:height', $event)"
            />
        </InputAddon>
    </div>
</template>

<script setup>
import { MoveHorizontalIcon, MoveVerticalIcon } from 'lucide-vue-next';
import { useId } from 'vue';

defineProps({
    width: { type: Number, required: true },
    height: { type: Number, required: true },
    lockWindowSize: { type: Boolean, required: true },
});

defineEmits(['update:width', 'update:height']);

const id = useId();
</script>
