<template>
    <ScreenshotCanvas ref="canvas" :settings="settings" />
</template>

<script setup>
import { startCase } from 'lodash';
import { onMounted, ref } from 'vue';
import { BUILT_IN_FONTS } from '@/composables/useFonts';
import useScenes from '@/composables/useScenes';
import useSettings from '@/composables/useSettings';
import backgrounds from '@/data/backgrounds';
import { captureImage } from '@/composables/usePreviewCapture';

const { $shiki } = useNuxtApp();
const { settings } = useSettings();
const { scenes, applyScene } = useScenes();
const canvas = ref(null);

const builtInOptions = {
    backgrounds: backgrounds.map(({ id }) => ({ id, label: startCase(id) })),
    fonts: BUILT_IN_FONTS.map(({ name: id, title: label }) => ({ id, label })),
    scenes: scenes.map(({ id, title: label }) => ({ id, label })),
};
const assetKinds = {
    background: 'backgrounds',
    fontFamily: 'fonts',
    scene: 'scenes',
};
const paddingSides = ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft'];
const borderCorners = [
    'borderRadiusTopLeft',
    'borderRadiusTopRight',
    'borderRadiusBottomRight',
    'borderRadiusBottomLeft',
];

function applySettings(options) {
    for (const [field, kind] of Object.entries(assetKinds)) {
        const id = options[field];

        if (id !== undefined && !builtInOptions[kind].some((option) => option.id === id)) {
            throw new Error(
                `Unknown built-in ${field} ID "${id}". Use list_render_options with kind "${kind}".`
            );
        }
    }

    if (options.scene !== undefined) {
        applyScene(settings, options.scene);
    }

    Object.assign(settings, options);

    if (paddingSides.some((side) => options[side] !== undefined)) {
        settings.paddingLocked = false;
        for (const side of paddingSides) {
            settings[side] = options[side] ?? settings.padding;
        }
    }

    if (borderCorners.some((corner) => options[corner] !== undefined)) {
        settings.borderRadiusLocked = false;
        for (const corner of borderCorners) {
            settings[corner] = options[corner] ?? settings.borderRadius;
        }
    }
}

function sizeCanvas(options) {
    const content = canvas.value.contentSize();
    const scale = settings.scene === 'none' ? settings.scale : 1;
    const paddingX = options.lockWindowPaddingX ?? 96;
    const paddingY = options.lockWindowPaddingY ?? 96;
    const fitWidth = Math.max(
        settings.width,
        Math.ceil((content.width + settings.marginLeft + settings.marginRight) * scale + paddingX)
    );
    const fitHeight = Math.max(
        settings.height,
        Math.ceil((content.height + settings.marginTop + settings.marginBottom) * scale + paddingY)
    );

    const { width, height, aspectRatio } = options;
    if (!aspectRatio || (width !== undefined && height !== undefined)) {
        settings.width = width ?? fitWidth;
        settings.height = height ?? fitHeight;
        return;
    }

    const [x, y] = aspectRatio;
    const ratio = x / y;

    if (height !== undefined) {
        settings.height = height;
        settings.width = Math.ceil(height * ratio);
        return;
    }

    settings.width = width ?? Math.max(fitWidth, Math.ceil(fitHeight * ratio));
    settings.height = Math.ceil(settings.width / ratio);
}

async function render({
    code,
    language,
    theme,
    title,
    pixelRatio,
    added,
    removed,
    focused,
    settings: options = {},
}) {
    applySettings(options);
    settings.title = title;
    settings.themeName = theme ?? settings.themeName;

    await canvas.value.prepare(
        [{ id: 'snippet', value: code, added, removed, focused }],
        [{ id: 'snippet', name: language }]
    );

    sizeCanvas(options);

    if (Math.max(settings.width, settings.height) * pixelRatio > 8192) {
        throw new Error(
            'The screenshot is too large. Reduce the dimensions, snippet length, or pixelRatio.'
        );
    }

    await canvas.value.waitForLayout();

    return captureImage(canvas.value.captureElement, 'toPng', pixelRatio);
}

async function listOptions({ kind }) {
    if (builtInOptions[kind]) {
        return builtInOptions[kind];
    }

    await $shiki.ready;

    if (kind === 'themes') {
        return $shiki.themes().map((id) => ({ id, label: startCase(id) }));
    }

    return $shiki.languageOptions().map(({ value: id, label, aliases }) => ({
        id,
        label,
        aliases: [...new Set(aliases)].filter((alias) => alias !== id),
    }));
}

onMounted(async () => {
    const bridge = window.showcodeScreenshot;
    if (!bridge) return;

    let result;

    try {
        const { action, input } = await bridge.input();
        const value = action === 'list-options' ? await listOptions(input) : await render(input);
        result = { value };
    } catch (error) {
        result = { error: error.message };
    }

    await bridge.complete(result);
});
</script>
