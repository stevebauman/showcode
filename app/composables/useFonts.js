import { startsWith } from 'lodash';
import { onMounted, ref } from 'vue';

import builtInFonts from '@/data/fonts';

const fontFamilies = ref([...builtInFonts]);

let loadPromise = null;

function loadSystemFonts($ipc) {
    if (loadPromise) return loadPromise;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    const isMonospace = (fontFamily) => {
        const escaped = fontFamily.replace(/"/g, '\\"');
        ctx.font = `16px "${escaped}"`;
        return Math.abs(ctx.measureText('i').width - ctx.measureText('W').width) < 0.5;
    };

    loadPromise = $ipc.invoke('get-system-fonts')?.then((fonts) => {
        if (!fonts) return;

        fonts
            .filter((fontFamily) => !startsWith(fontFamily, '.'))
            .filter(isMonospace)
            .sort((a, b) => a.localeCompare(b))
            .forEach((fontFamily) =>
                fontFamilies.value.push({
                    group: 'System',
                    title: fontFamily,
                    name: fontFamily,
                    attributes: { style: { fontFamily: fontFamily } },
                })
            );
    });

    return loadPromise;
}

export default function () {
    const { $ipc } = useNuxtApp();

    onMounted(() => loadSystemFonts($ipc));

    return { fontFamilies };
}
