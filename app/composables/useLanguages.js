import lodash from 'lodash';

const languageAliases = {
    bash: 'shellscript',
    dockerfile: 'docker',
};

const editorLanguageIds = lodash.invert(languageAliases);

export default function () {
    function options(languages = []) {
        return languages
            .map(({ id, name, aliases = [] }) => ({
                value: editorLanguageIds[id] ?? id,
                label: name,
                aliases: [id, ...aliases],
            }))
            .sort((a, b) => a.label.localeCompare(b.label, 'en'));
    }

    function highlightLanguage(language) {
        return languageAliases[language] ?? language;
    }

    return { options, highlightLanguage };
}
