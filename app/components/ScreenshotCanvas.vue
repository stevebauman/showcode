<template>
    <Canvas
        ref="canvas"
        class="relative"
        :width="Number(settings.width)"
        :height="Number(settings.height)"
        :position="settings.position"
        :aspect-ratio="settings.aspectRatio"
        :background="settings.backgroundColor ? 'solid' : settings.background"
        :background-attributes="backgroundAttrs"
        :scene="settings.scene"
        :theme-type="windowSettings.themeType"
        :resizable="false"
        preview
    >
        <template #default="{ sceneGutters }">
            <Window
                v-if="highlighted"
                ref="pane"
                :class="windowClass"
                :blocks="highlighted.blocks"
                :settings="windowSettings"
                :scene-gutters="sceneGutters"
                preview
            />
        </template>
    </Canvas>
</template>

<script setup>
import { computed, nextTick, ref, shallowRef } from 'vue';
import useBackgrounds from '@/composables/useBackgrounds';
import useShiki from '@/composables/useShiki';

const props = defineProps({
    settings: { type: Object, required: true },
    windowClass: { type: String, default: '' },
});

const { getBackgroundAttrs } = useBackgrounds();
const { buildCodeBlocks } = useShiki();
const canvas = ref(null);
const pane = ref(null);
const highlighted = shallowRef(null);

const backgroundAttrs = computed(() => {
    if (props.settings.backgroundColor) {
        const { red, green, blue, alpha } = props.settings.backgroundColor;

        return { style: { backgroundColor: `rgba(${red}, ${green}, ${blue}, ${alpha})` } };
    }

    return props.settings.background === 'transparent'
        ? {}
        : getBackgroundAttrs(props.settings.background);
});

const windowSettings = computed(() => ({
    ...props.settings,
    themeType: highlighted.value?.themeType ?? props.settings.themeType,
    themeBackground: highlighted.value?.themeBackground ?? props.settings.themeBackground,
}));

const captureElement = computed(() => canvas.value?.captureElement);
const windowElement = computed(() => pane.value?.$el);

async function prepare(code, languages) {
    highlighted.value = await buildCodeBlocks({
        code,
        languages,
        theme: props.settings.themeName,
        opacity: props.settings.themeOpacity,
    });

    await waitForLayout();
    await document.fonts?.ready;
    await waitForLayout();
}

async function waitForLayout() {
    await nextTick();
    await new Promise((resolve) => requestAnimationFrame(resolve));
}

function contentSize() {
    return {
        width: pane.value.actualWidth(),
        height: pane.value.actualHeight(),
    };
}

defineExpose({ prepare, waitForLayout, contentSize, captureElement, windowElement });
</script>
