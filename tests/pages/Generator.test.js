import { useNuxtApp } from '#app';
import { mount } from '@vue/test-utils';
import { afterEach, expect, it, vi } from 'vitest';
import Generator from '~/pages/generator.vue';

afterEach(() => {
    vi.restoreAllMocks();
    delete window.load;
});

it('marks the canvas ready after rendering the complete highlighted snippet', async () => {
    const tokenize = vi.spyOn(useNuxtApp().$shiki, 'tokenizeBlocks');
    const source = 'const first = 1;\nconst second = 2;';
    tokenize.mockResolvedValue({
        theme: { name: 'github-dark', type: 'dark', fg: '#ffffff', bg: '#000000' },
        blocks: [[[{ content: 'const first = 1;' }], [{ content: 'const second = 2;' }]]],
    });

    const wrapper = mount(Generator, {
        global: {
            stubs: {
                Canvas: { template: '<div><slot :scene-gutters="{}" /></div>' },
                Window: {
                    props: ['blocks'],
                    template:
                        '<code>{{ blocks[0].lines.map((line) => line[0].content).join(" ") }}</code>',
                },
            },
        },
    });

    const render = window.load({
        editors: [{ id: 'snippet', language: 'javascript', value: source }],
    });

    expect(wrapper.get('[data-ready]').attributes('data-ready')).toBe('false');

    await render;

    expect(tokenize).toHaveBeenCalledWith({
        theme: 'github-dark',
        blocks: [{ language: 'javascript', value: source }],
    });
    expect(wrapper.get('[data-ready]').attributes('data-ready')).toBe('true');
    expect(wrapper.get('code').text()).toBe('const first = 1; const second = 2;');

    wrapper.unmount();
});
