import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import ControlDimensions from '~/components/ControlDimensions.vue';

describe('numeric input icons', () => {
    it('updates the canvas width while dragging and stops when the pointer is released', async () => {
        const wrapper = mount(ControlDimensions, {
            props: { width: 4998, height: 300, lockWindowSize: false },
        });
        const input = wrapper.get('input[aria-label="Canvas width"]');
        const handle = wrapper.get('.input-addon-icon');

        await handle.trigger('pointerdown', { pointerId: 1, button: 0, clientX: 100 });
        await handle.trigger('pointermove', { pointerId: 1, clientX: 102 });
        expect(wrapper.emitted('update:width')).toBeUndefined();

        await handle.trigger('pointermove', { pointerId: 1, clientX: 112 });
        expect(input.element.value).toBe('5000');
        await handle.trigger('pointermove', { pointerId: 1, clientX: 109 });
        expect(input.element.value).toBe('4999');
        await handle.trigger('pointerup', { pointerId: 1 });
        await handle.trigger('pointermove', { pointerId: 1, clientX: 100 });

        expect(wrapper.emitted('update:width')).toEqual([[5000], [4999]]);
        wrapper.unmount();
    });

    it('ignores a locked field and ends an active drag on cancellation', async () => {
        const wrapper = mount(ControlDimensions, {
            props: { width: 500, height: 300, lockWindowSize: true },
        });
        const handle = wrapper.get('.input-addon-icon');

        await handle.trigger('pointerdown', { pointerId: 1, button: 0, clientX: 100 });
        await handle.trigger('pointermove', { pointerId: 1, clientX: 130 });
        expect(wrapper.emitted('update:width')).toBeUndefined();

        await wrapper.setProps({ lockWindowSize: false });
        await handle.trigger('pointerdown', { pointerId: 2, button: 0, clientX: 100 });
        await handle.trigger('pointermove', { pointerId: 1, clientX: 130 });
        await handle.trigger('pointermove', { pointerId: 2, clientX: 97 });
        await handle.trigger('pointercancel', { pointerId: 2 });
        await handle.trigger('pointermove', { pointerId: 2, clientX: 130 });

        expect(wrapper.emitted('update:width')).toEqual([[499]]);
        wrapper.unmount();
    });
});
