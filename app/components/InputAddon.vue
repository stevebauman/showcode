<template>
    <span :class="cn('relative block w-full min-w-0 [&_input]:pl-7', props.class)">
        <slot />
        <component
            :is="icon"
            aria-hidden="true"
            class="text-ui-muted pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 [input:disabled+&]:opacity-50"
        />
    </span>
</template>

<script setup>
import { cn } from '@/lib/utils';

const props = defineProps({
    icon: { type: [Object, Function], required: true },
    class: { type: null, required: false },
});
</script>
