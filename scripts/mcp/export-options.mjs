import { readFile, writeFile } from 'node:fs/promises';

if (process.env.IS_DESKTOP === 'true') {
    const { default: useLanguages } = await import('../../app/composables/useLanguages.js');
    const { builtInOptions, formatThemes, formatLanguages } =
        await import('../../app/lib/renderOptionCatalog.js');
    const { shikiLanguages, shikiThemes } = await import('../../app/lib/shikiCatalog.js');
    const output = new URL('../../.output/public/', import.meta.url);
    const customThemes = JSON.parse(
        await readFile(new URL('shiki/themes/all.json', output), 'utf8')
    );
    const { options } = useLanguages();

    const catalog = {
        ...builtInOptions,
        themes: formatThemes(shikiThemes(customThemes)),
        languages: formatLanguages(options(shikiLanguages)),
    };

    await writeFile(new URL('mcp-options.json', output), JSON.stringify(catalog) + '\n');
}
