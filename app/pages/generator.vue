<template>
    <div class="min-h-screen min-w-full">
        <ScreenshotCanvas
            ref="canvas"
            class="flex"
            window-class="my-6 shrink-0"
            :settings="settings"
            :data-ready="ready"
            :data-showcode-capture-width="captureSize.width"
            :data-showcode-capture-height="captureSize.height"
        />
    </div>
</template>

<script setup>
import { ref } from 'vue';
import useSettings from '@/composables/useSettings';
import useEditorUtils from '@/composables/useEditorUtils';
import useBackgrounds from '@/composables/useBackgrounds';

const { addCustomBackground } = useBackgrounds();
const { getCodeFromEditors, getLanguagesFromEditors } = useEditorUtils();
const { settings } = useSettings();

const canvas = ref(null);
const ready = ref(false);
const captureSize = ref({ width: 0, height: 0 });

window.load = async (params) => {
    const options = params.settings ?? {};
    const editors = params.editors ?? [];

    ready.value = false;
    Object.assign(settings, options);

    if (typeof options.background === 'object' && options.background !== null) {
        settings.background = addCustomBackground(options.background);
    }

    if (options.aspectRatio) {
        const [x, y] = options.aspectRatio;

        if (options.height) {
            settings.width = settings.height * (x / y);
        } else {
            settings.height = settings.width / (x / y);
        }
    }

    await canvas.value.prepare(getCodeFromEditors(editors), getLanguagesFromEditors(editors));

    if (settings.lockWindowSize) {
        const { width, height } = canvas.value.windowElement.getBoundingClientRect();
        settings.width = Math.ceil(width + Number(settings.lockWindowPaddingX));
        settings.height = Math.ceil(height + Number(settings.lockWindowPaddingY));
    }

    await canvas.value.waitForLayout();

    captureSize.value = {
        width: Math.ceil(settings.width),
        height: Math.ceil(settings.height),
    };
    ready.value = true;
};
</script>
