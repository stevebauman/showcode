import { describe, expect, it } from 'vitest';
import useLanguages from '~/composables/useLanguages';

describe('useLanguages', () => {
    it('sorts display names while preserving editor ids and searchable grammar aliases', () => {
        const { options } = useLanguages();

        expect(
            options([
                { id: 'shellscript', name: 'Shell', aliases: ['bash', 'sh', 'zsh'] },
                { id: 'csharp', name: 'C#', aliases: ['cs'] },
                { id: 'php', name: 'PHP' },
                { id: 'docker', name: 'Dockerfile', aliases: ['dockerfile'] },
            ])
        ).toEqual([
            { value: 'csharp', label: 'C#', aliases: ['csharp', 'cs'] },
            { value: 'dockerfile', label: 'Dockerfile', aliases: ['docker', 'dockerfile'] },
            { value: 'php', label: 'PHP', aliases: ['php'] },
            { value: 'bash', label: 'Shell', aliases: ['shellscript', 'bash', 'sh', 'zsh'] },
        ]);
    });

    it('resolves aliases to shiki grammar ids', () => {
        const { highlightLanguage } = useLanguages();

        expect(highlightLanguage('bash')).toBe('shellscript');
        expect(highlightLanguage('dockerfile')).toBe('docker');
        expect(highlightLanguage('php')).toBe('php');
    });
});
