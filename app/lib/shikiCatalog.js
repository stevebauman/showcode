import { bundledLanguagesInfo, bundledThemesInfo } from 'shiki';

export const shikiLanguages = bundledLanguagesInfo
    .filter(({ id }) => !['php-html', 'html-derivative'].includes(id))
    .map(({ id, name, aliases = [] }) => ({ id, name, aliases }));

export function shikiThemes(customThemes) {
    const bundled = bundledThemesInfo
        .map(({ id }) => id)
        .filter((theme) => !theme.includes('css-variables'));

    return [...new Set([...bundled, ...customThemes])].sort();
}
