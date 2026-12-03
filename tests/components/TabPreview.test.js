import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import TabPreview from '~/components/TabPreview.vue';
import InputCornerRadius from '~/components/InputCornerRadius.vue';
import useSettings from '~/composables/useSettings';
import { SCENE_BROWSERBASE } from '~/data/scenes';

const passthroughStub = {
    template: '<div><slot /></div>',
};

function mountPreview(settingsOverrides = {}) {
    const { settings } = useSettings({
        scene: SCENE_BROWSERBASE,
        themeName: 'github-dark',
        ...settingsOverrides,
    });

    return mount(TabPreview, {
        props: {
            blocks: [],
            themes: ['github-dark', 'github-light'],
            settings,
        },
        global: {
            directives: {
                tooltip: {},
            },
            stubs: {
                ButtonLock: passthroughStub,
                ControlRow: {
                    template: '<div class="control-row"><slot /></div>',
                },
                Input: passthroughStub,
                InputMargin: passthroughStub,
                Label: {
                    template: '<label><slot /></label>',
                },
                PopoverSettings: passthroughStub,
                Select: passthroughStub,
                SelectContent: passthroughStub,
                SelectItem: passthroughStub,
                SelectTrigger: passthroughStub,
                SelectValue: passthroughStub,
                Toggle: passthroughStub,
                ToggleBorder: passthroughStub,
                ToggleHeader: passthroughStub,
                ToggleShadow: passthroughStub,
                ToggleShine: passthroughStub,
                ToggleSocialBadge: passthroughStub,
            },
        },
    });
}

function fieldClasses(wrapper, label) {
    const fieldLabel = wrapper.findAll('label').find((node) => node.text() === label);

    return fieldLabel.element.parentElement.className;
}

describe('TabPreview', () => {
    it('resets every padding side, including the right side', async () => {
        const { settings, settingsDefaults } = useSettings({
            paddingLocked: false,
            paddingTop: 20,
            paddingRight: 30,
            paddingBottom: 40,
            paddingLeft: 50,
        });
        const wrapper = mount(TabPreview, {
            props: { blocks: [], themes: ['github-dark'], settings },
            global: { directives: { tooltip: {} } },
        });

        await wrapper.get('button[aria-label="Reset window padding"]').trigger('click');

        expect(settings.paddingTop).toBe(settingsDefaults.paddingTop);
        expect(settings.paddingRight).toBe(settingsDefaults.paddingRight);
        expect(settings.paddingBottom).toBe(settingsDefaults.paddingBottom);
        expect(settings.paddingLeft).toBe(settingsDefaults.paddingLeft);
        wrapper.unmount();
    });

    it('keeps linked corner edits consistent when corners are unlinked', async () => {
        const { settings } = useSettings();
        const wrapper = mount(TabPreview, {
            props: { blocks: [], themes: ['github-dark'], settings },
            global: {
                directives: { tooltip: {} },
                stubs: { PopoverSettings: passthroughStub },
            },
        });
        const corners = wrapper.getComponent(InputCornerRadius);
        corners.vm.$emit('change', 'topLeft', 24);
        corners.vm.$emit('update:linked', false);
        await wrapper.vm.$nextTick();

        expect(settings.borderRadius).toBe(24);
        expect(corners.props('values')).toEqual({
            topLeft: 24,
            topRight: 24,
            bottomLeft: 24,
            bottomRight: 24,
        });

        corners.vm.$emit('change', 'bottomRight', 8);
        expect(settings.borderRadiusTopLeft).toBe(24);
        expect(settings.borderRadiusBottomRight).toBe(8);
        wrapper.unmount();
    });

    it('associates labels with their inputs and switches', () => {
        const { settings } = useSettings({ scene: 'none', themeName: 'github-dark' });
        const wrapper = mount(TabPreview, {
            props: { blocks: [], themes: ['github-dark'], settings },
            global: { directives: { tooltip: {} } },
        });

        for (const name of [
            'Font Size',
            'Line Height',
            'Header',
            'Line Numbers',
            'Border',
            'Shadow',
            'Shine',
            'Social Badge',
            'Border Radius',
            'Opacity',
            'Scale',
            'Horizontal',
            'Vertical',
        ]) {
            const label = wrapper.findAll('label').find((label) => label.text() === name);
            const target = wrapper.get(`[id="${label.attributes('for')}"]`);

            expect(['INPUT', 'BUTTON']).toContain(target.element.tagName);
        }

        wrapper.unmount();
    });

    it('adjusts opacity by typing or dragging and bounds typed scale on blur', async () => {
        const { settings } = useSettings();
        const wrapper = mount(TabPreview, {
            props: { blocks: [], themes: ['github-dark'], settings },
            global: { directives: { tooltip: {} } },
        });

        const opacity = wrapper.get('input[id$="-opacity"]');
        await opacity.setValue('35');
        expect(settings.themeOpacity).toBe(0.35);
        expect(wrapper.find('[role="slider"]').exists()).toBe(false);
        const handle = opacity.element.nextElementSibling;
        handle.dispatchEvent(
            new PointerEvent('pointerdown', { pointerId: 1, button: 0, clientX: 15 })
        );
        handle.dispatchEvent(new PointerEvent('pointermove', { pointerId: 1, clientX: 30 }));
        handle.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1 }));
        await wrapper.vm.$nextTick();
        expect(settings.themeOpacity).toBe(0.4);

        const scale = wrapper.get('input[id$="-scale"]');
        await scale.setValue('125');
        expect(settings.scale).toBe(1.25);
        await scale.setValue('');
        await scale.trigger('blur');
        expect(scale.element.value).toBe('125');
        await scale.setValue('450');
        await scale.trigger('blur');
        expect(settings.scale).toBe(4);
        expect(scale.element.value).toBe('400');
        wrapper.unmount();
    });

    it('edits padding by axis or side without overwriting the other insets', async () => {
        const { settings } = useSettings({ padding: 32, paddingLocked: true, showHeader: true });
        const wrapper = mount(TabPreview, {
            props: { blocks: [], themes: ['github-dark'], settings },
            global: { directives: { tooltip: {} } },
        });

        const horizontal = wrapper.get('input[id$="-padding-Horizontal"]');
        const vertical = wrapper.get('input[id$="-padding-Vertical"]');
        expect(horizontal.element.value).toBe('32');
        expect(vertical.attributes('placeholder')).toBe('Mixed');
        await horizontal.setValue('40');
        expect([settings.paddingLeft, settings.paddingRight]).toEqual([40, 40]);
        expect([settings.paddingTop, settings.paddingBottom]).toEqual([16, 32]);

        await vertical.setValue('20');
        const toggle = wrapper.get('button[aria-label="Edit individual padding sides"]');
        await toggle.trigger('click');
        await wrapper.get('input[id$="-padding-Left"]').setValue('31');
        expect([
            settings.paddingTop,
            settings.paddingRight,
            settings.paddingBottom,
            settings.paddingLeft,
        ]).toEqual([20, 40, 20, 31]);
        await toggle.trigger('click');
        const mixed = wrapper.get('input[id$="-padding-Horizontal"]');
        expect(mixed.element.value).toBe('');
        expect(mixed.attributes('placeholder')).toBe('Mixed');
        expect(wrapper.get('input[id$="-padding-Vertical"]').element.value).toBe('20');

        const handle = mixed.element.nextElementSibling;
        handle.dispatchEvent(
            new PointerEvent('pointerdown', { pointerId: 1, button: 0, clientX: 15 })
        );
        handle.dispatchEvent(new PointerEvent('pointermove', { pointerId: 1, clientX: 21 }));
        handle.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1 }));
        await wrapper.vm.$nextTick();
        expect([settings.paddingLeft, settings.paddingRight]).toEqual([33, 33]);
        wrapper.unmount();
    });

    it('keeps scene-controlled effect fields disabled', () => {
        const { settings } = useSettings({ scene: SCENE_BROWSERBASE });
        const wrapper = mount(TabPreview, {
            props: { blocks: [], themes: ['github-dark'], settings },
            global: { directives: { tooltip: {} } },
        });
        expect(wrapper.get('input[id$="-borderRadius"]').element.disabled).toBe(true);
        expect(wrapper.get('input[id$="-scale"]').element.disabled).toBe(true);
        expect(wrapper.get('input[id$="-opacity"]').element.disabled).toBe(true);
        wrapper.unmount();
    });

    it('keeps the theme selector changeable when a scene is selected', () => {
        const wrapper = mountPreview();

        expect(fieldClasses(wrapper, 'Theme')).not.toContain('pointer-events-none');
        expect(fieldClasses(wrapper, 'Position')).toContain('pointer-events-none');
    });
});
