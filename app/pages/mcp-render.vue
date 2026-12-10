<template>
    <ScreenshotCanvas ref="canvas" :settings="settings" />
</template>

<script setup>
import { onMounted, ref } from 'vue';
import useSettings from '@/composables/useSettings';
import { captureImage } from '@/composables/usePreviewCapture';

const { settings } = useSettings();
const canvas = ref(null);

async function render({ code, language, theme, title, pixelRatio }) {
    Object.assign(settings, { title, themeName: theme });

    await canvas.value.prepare(
        [{ id: 'snippet', value: code }],
        [{ id: 'snippet', name: language }]
    );

    const { width, height } = canvas.value.contentSize();
    const inset = 48;
    settings.width = Math.max(settings.width, width + inset * 2);
    settings.height = Math.max(settings.height, height + inset * 2);

    if (Math.max(settings.width, settings.height) * pixelRatio > 8192) {
        throw new Error('The screenshot is too large. Shorten the snippet or reduce pixelRatio.');
    }

    await canvas.value.waitForLayout();

    return captureImage(canvas.value.captureElement, 'toPng', pixelRatio);
}

onMounted(async () => {
    const bridge = window.showcodeScreenshot;
    if (!bridge) return;

    let result;

    try {
        result = { image: await render(await bridge.input()) };
    } catch (error) {
        result = { error: error.message };
    }

    await bridge.complete(result);
});
</script>
