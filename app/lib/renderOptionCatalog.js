import lodash from 'lodash';
import backgrounds from '../data/backgrounds.js';
import fonts from '../data/fonts.js';
import scenes from '../data/scenes.js';

export const builtInOptions = {
    backgrounds: backgrounds.map(({ id }) => ({ id, label: lodash.startCase(id) })),
    fonts: fonts.map(({ name: id, title: label }) => ({ id, label })),
    scenes: scenes.map(({ id, title: label }) => ({ id, label })),
};

export function formatThemes(themes) {
    return themes.map((id) => ({ id, label: lodash.startCase(id) }));
}

export function formatLanguages(languages) {
    return languages.map(({ value: id, label, aliases }) => ({
        id,
        label,
        aliases: [...new Set(aliases)].filter((alias) => alias !== id),
    }));
}
