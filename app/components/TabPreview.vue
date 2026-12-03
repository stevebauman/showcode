<template>
    <div class="inspector-settings">
        <section class="inspector-section border-ui-line">
            <h3>Typography</h3>
            <div class="inspector-field">
                <Label :for="`${id}-themeName`">Theme</Label>

                <Select v-model="localSettings.themeName">
                    <SelectTrigger :id="`${id}-themeName`">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem v-for="theme in themes" :key="theme" :value="theme">
                            {{ theme }}
                        </SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div class="inspector-field">
                <Label :for="`${id}-fontSize`">Font Size</Label>

                <InputAddon :icon="TypeIcon" class="w-20">
                    <Input
                        :id="`${id}-fontSize`"
                        min="1"
                        type="number"
                        v-model="localSettings.fontSize"
                    />
                </InputAddon>
            </div>

            <div class="inspector-field">
                <Label :for="`${id}-fontFamily`">Font Family</Label>

                <Select v-model="localSettings.fontFamily">
                    <SelectTrigger :id="`${id}-fontFamily`">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem
                            v-for="font in fontFamilies"
                            :key="font.name"
                            :value="font.name"
                        >
                            {{ font.title }}
                        </SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div class="inspector-field">
                <Label :for="`${id}-lineHeight`">Line Height</Label>

                <InputAddon :icon="AlignVerticalSpaceBetweenIcon" class="w-20">
                    <Input
                        :id="`${id}-lineHeight`"
                        min="0"
                        type="number"
                        v-model="localSettings.lineHeight"
                    />
                </InputAddon>
            </div>
        </section>

        <section class="inspector-section inspector-toggles border-ui-line">
            <h3>Window</h3>
            <div class="inspector-field" :class="sceneLockedClasses">
                <Label :for="`${id}-position`">Position</Label>

                <div
                    :class="
                        cn(
                            'rounded-control inline-flex h-7 items-center gap-0.5 border border-zinc-200/80 bg-zinc-100/80 p-0.5 shadow-xs dark:border-white/5 dark:bg-white/5',
                            formControlGroupFocusClasses
                        )
                    "
                >
                    <ControlWindowPosition
                        :id="`${id}-position`"
                        v-model="localSettings.position"
                        :disabled="sceneSelected"
                    />

                    <PopoverSettings
                        title="Margin Properties"
                        tooltip="Configure Margin"
                        attached
                        @reset="
                            localSettings.marginTop = settingsDefaults.marginTop;
                            localSettings.marginBottom = settingsDefaults.marginBottom;
                            localSettings.marginLeft = settingsDefaults.marginLeft;
                            localSettings.marginRight = settingsDefaults.marginRight;
                        "
                    >
                        <InputMargin
                            :margin-top="localSettings.marginTop"
                            :margin-bottom="localSettings.marginBottom"
                            :margin-left="localSettings.marginLeft"
                            :margin-right="localSettings.marginRight"
                            @update:margin-top="localSettings.marginTop = $event"
                            @update:margin-bottom="localSettings.marginBottom = $event"
                            @update:margin-left="localSettings.marginLeft = $event"
                            @update:margin-right="localSettings.marginRight = $event"
                        />
                    </PopoverSettings>
                </div>
            </div>
            <div class="contents">
                <div class="inspector-field">
                    <Label :for="`${id}-showHeader`">Header</Label>

                    <div class="flex items-center">
                        <ToggleHeader
                            :id="`${id}-showHeader`"
                            v-model="localSettings.showHeader"
                            :locked="sceneSelected"
                            :show-title="localSettings.showTitle"
                            :show-menu="localSettings.showMenu"
                            :show-color-menu="localSettings.showColorMenu"
                            :show-header-accent="localSettings.showHeaderAccent"
                            :title-color="localSettings.headerTitleColor"
                            @update:show-menu="localSettings.showMenu = $event"
                            @update:show-title="localSettings.showTitle = $event"
                            @update:show-color-menu="localSettings.showColorMenu = $event"
                            @update:show-header-accent="localSettings.showHeaderAccent = $event"
                            @update:title-color="localSettings.headerTitleColor = $event"
                        />
                    </div>
                </div>
            </div>

            <div class="contents">
                <div class="inspector-field">
                    <Label :for="`${id}-showLineNumbers`">Line Numbers</Label>

                    <div class="flex items-center">
                        <Toggle
                            :id="`${id}-showLineNumbers`"
                            v-model="localSettings.showLineNumbers"
                        />
                    </div>
                </div>

                <div class="inspector-field" :class="sceneLockedClasses">
                    <Label :for="`${id}-showBorder`">Border</Label>

                    <ToggleBorder
                        :id="`${id}-showBorder`"
                        v-model="localSettings.showBorder"
                        :border-width="localSettings.borderWidth"
                        :border-color="localSettings.borderColor"
                        @reset="
                            localSettings.borderWidth = settingsDefaults.borderWidth;
                            localSettings.borderColor = settingsDefaults.borderColor;
                        "
                        @update:border-width="localSettings.borderWidth = $event"
                        @update:border-color="localSettings.borderColor = $event"
                    />
                </div>

                <div class="inspector-field" :class="sceneLockedClasses">
                    <Label :for="`${id}-showShadow`">Shadow</Label>

                    <ToggleShadow
                        :id="`${id}-showShadow`"
                        v-model="localSettings.showShadow"
                        :shadow-x="localSettings.shadowX"
                        :shadow-y="localSettings.shadowY"
                        :shadow-blur="localSettings.shadowBlur"
                        :shadow-color="localSettings.shadowColor"
                        :shadow-spread="localSettings.shadowSpread"
                        @reset="
                            localSettings.shadowX = settingsDefaults.shadowX;
                            localSettings.shadowY = settingsDefaults.shadowY;
                            localSettings.shadowBlur = settingsDefaults.shadowBlur;
                            localSettings.shadowColor = settingsDefaults.shadowColor;
                            localSettings.shadowSpread = settingsDefaults.shadowSpread;
                        "
                        @update:shadow-x="localSettings.shadowX = $event"
                        @update:shadow-y="localSettings.shadowY = $event"
                        @update:shadow-blur="localSettings.shadowBlur = $event"
                        @update:shadow-color="localSettings.shadowColor = $event"
                        @update:shadow-spread="localSettings.shadowSpread = $event"
                    />
                </div>

                <div class="inspector-field" :class="sceneLockedClasses">
                    <Label :for="`${id}-showShine`">Shine</Label>

                    <ToggleShine
                        :id="`${id}-showShine`"
                        v-model="localSettings.showShine"
                        :shine-width="localSettings.shineWidth"
                        :shine-height="localSettings.shineHeight"
                        :shine-opacity="localSettings.shineOpacity"
                        @update:shine-width="localSettings.shineWidth = $event"
                        @update:shine-height="localSettings.shineHeight = $event"
                        @update:shine-opacity="localSettings.shineOpacity = $event"
                    />
                </div>

                <div class="inspector-field">
                    <Label :for="`${id}-showSocialBadge`">Social Badge</Label>

                    <ToggleSocialBadge
                        :id="`${id}-showSocialBadge`"
                        v-model="localSettings.showSocialBadge"
                        :social-type="localSettings.socialType"
                        :social-position="localSettings.socialPosition"
                        :social-username="localSettings.socialUsername"
                        :social-display-name="localSettings.socialDisplayName"
                        :social-border-radius="localSettings.socialBorderRadius"
                        @update:social-type="localSettings.socialType = $event"
                        @update:social-position="localSettings.socialPosition = $event"
                        @update:social-username="localSettings.socialUsername = $event"
                        @update:social-display-name="localSettings.socialDisplayName = $event"
                        @update:social-border-radius="
                            localSettings.socialBorderRadius = Number($event)
                        "
                    />
                </div>

                <template v-if="blocks.length > 1">
                    <div class="inspector-field">
                        <Label :for="`${id}-showDividers`">Dividers</Label>

                        <div class="flex items-center">
                            <Toggle
                                :id="`${id}-showDividers`"
                                v-model="localSettings.showDividers"
                            />
                        </div>
                    </div>

                    <div class="inspector-field">
                        <Label :for="`${id}-landscape`">
                            Orientation ({{ localSettings.landscape ? 'L' : 'P' }})
                        </Label>

                        <div class="flex items-center">
                            <Toggle :id="`${id}-landscape`" v-model="localSettings.landscape" />
                        </div>
                    </div>
                </template>
            </div>
        </section>

        <section class="inspector-section border-ui-line">
            <h3>Effects &amp; spacing</h3>
            <div class="inspector-field">
                <Label :for="`${id}-borderRadius`">Border Radius</Label>

                <div class="flex items-center gap-1">
                    <InspectorNumberField
                        :id="`${id}-borderRadius`"
                        :icon="SquareRoundCornerIcon"
                        unit="px"
                        :max="40"
                        :model-value="localSettings.borderRadius"
                        :disabled="sceneSelected || !localSettings.borderRadiusLocked"
                        @update:model-value="updateCornerRadius('topLeft', $event)"
                    />

                    <ButtonLock
                        variant="ghost"
                        class="h-auto rounded-full p-1"
                        :locked="localSettings.borderRadiusLocked"
                        :aria-label="
                            localSettings.borderRadiusLocked ? 'Unlock Corners' : 'Lock Corners'
                        "
                        @click="
                            localSettings.borderRadiusLocked = !localSettings.borderRadiusLocked
                        "
                        v-tooltip="
                            localSettings.borderRadiusLocked ? 'Unlock Corners' : 'Lock Corners'
                        "
                    />

                    <PopoverSettings
                        title="Border Radius Properties"
                        tooltip="Configure Border Radius"
                        @reset="
                            localSettings.borderRadius = settingsDefaults.borderRadius;
                            localSettings.borderRadiusTopLeft =
                                settingsDefaults.borderRadiusTopLeft;
                            localSettings.borderRadiusTopRight =
                                settingsDefaults.borderRadiusTopRight;
                            localSettings.borderRadiusBottomLeft =
                                settingsDefaults.borderRadiusBottomLeft;
                            localSettings.borderRadiusBottomRight =
                                settingsDefaults.borderRadiusBottomRight;
                        "
                    >
                        <InputCornerRadius
                            :values="cornerRadii"
                            :linked="localSettings.borderRadiusLocked"
                            @change="updateCornerRadius"
                            @update:linked="localSettings.borderRadiusLocked = $event"
                        />
                    </PopoverSettings>
                </div>
            </div>

            <div class="inspector-field" :class="sceneLockedClasses">
                <Label :for="`${id}-opacity`">Opacity</Label>

                <InspectorNumberField
                    :id="`${id}-opacity`"
                    :icon="ContrastIcon"
                    unit="%"
                    :max="100"
                    :disabled="sceneSelected"
                    :model-value="Math.round(localSettings.themeOpacity * 100)"
                    @update:model-value="localSettings.themeOpacity = $event / 100"
                />
            </div>

            <div class="inspector-field" :class="sceneLockedClasses">
                <Label :for="`${id}-scale`">Scale</Label>

                <InspectorNumberField
                    :id="`${id}-scale`"
                    :icon="ScalingIcon"
                    unit="%"
                    :max="400"
                    :disabled="sceneSelected"
                    :model-value="Math.round(localSettings.scale * 100)"
                    @update:model-value="localSettings.scale = $event / 100"
                />
            </div>

            <fieldset class="min-w-0">
                <legend class="sr-only">Window Padding</legend>
                <div class="mb-1 flex items-center justify-between">
                    <span aria-hidden="true" class="text-ui-muted text-xs font-medium">
                        Window Padding
                    </span>
                    <div class="flex items-center gap-1">
                        <Button
                            size="icon-sm"
                            variant="ghost"
                            aria-label="Reset window padding"
                            v-tooltip="'Reset window padding'"
                            @click="resetPadding"
                        >
                            <RotateCcwIcon />
                        </Button>
                        <Button
                            size="icon-sm"
                            variant="ghost"
                            aria-label="Edit individual padding sides"
                            :aria-pressed="individualPadding"
                            :class="{ 'bg-ui-selected': individualPadding }"
                            v-tooltip="
                                individualPadding
                                    ? 'Show horizontal and vertical padding'
                                    : 'Edit individual padding sides'
                            "
                            @click="individualPadding = !individualPadding"
                        >
                            <ScanIcon />
                        </Button>
                    </div>
                </div>
                <div class="grid grid-cols-2 gap-2">
                    <div
                        v-for="field in individualPadding ? paddingSides : paddingAxes"
                        :key="field.label"
                        class="min-w-0"
                    >
                        <Label
                            :for="`${id}-padding-${field.label}`"
                            class="text-ui-muted mb-1 block text-[11px]"
                        >
                            {{ field.label }}
                        </Label>
                        <InspectorNumberField
                            :id="`${id}-padding-${field.label}`"
                            :icon="field.icon"
                            unit="px"
                            :model-value="paddingValue(field.sides)"
                            :drag-start-value="Number(padding[field.sides[0]])"
                            @update:model-value="updatePadding(field.sides, $event)"
                        />
                    </div>
                </div>
            </fieldset>
        </section>
    </div>
</template>

<script setup>
import {
    AlignVerticalSpaceBetweenIcon,
    ContrastIcon,
    MoveHorizontalIcon,
    MoveVerticalIcon,
    PanelTopIcon,
    PanelBottomIcon,
    PanelLeftIcon,
    PanelRightIcon,
    RotateCcwIcon,
    ScanIcon,
    ScalingIcon,
    SquareRoundCornerIcon,
    TypeIcon,
} from 'lucide-vue-next';

import { windowPadding } from '@/lib/windowPadding';
import useFonts from '@/composables/useFonts';
import useSettings from '@/composables/useSettings';
import { cn, formControlGroupFocusClasses } from '@/lib/utils';
import { computed, reactive, ref, unref, watch, useId } from 'vue';

const props = defineProps({
    blocks: { type: Array, required: true },
    themes: { type: Array, required: true },
    settings: { type: Object, required: true },
});

const emit = defineEmits(['update']);
const id = useId();

const { settingsDefaults } = useSettings();
const { fontFamilies } = useFonts();

const localSettings = reactive(unref(props.settings));
const sceneSelected = computed(() => localSettings.scene && localSettings.scene !== 'none');
const sceneLockedClasses = computed(() =>
    sceneSelected.value ? 'pointer-events-none select-none opacity-40 grayscale' : ''
);

const cornerRadii = computed(() => ({
    topLeft: localSettings.borderRadiusLocked
        ? localSettings.borderRadius
        : localSettings.borderRadiusTopLeft,
    topRight: localSettings.borderRadiusLocked
        ? localSettings.borderRadius
        : localSettings.borderRadiusTopRight,
    bottomLeft: localSettings.borderRadiusLocked
        ? localSettings.borderRadius
        : localSettings.borderRadiusBottomLeft,
    bottomRight: localSettings.borderRadiusLocked
        ? localSettings.borderRadius
        : localSettings.borderRadiusBottomRight,
}));

function updateCornerRadius(corner, value) {
    if (localSettings.borderRadiusLocked) {
        localSettings.borderRadius = value;
        localSettings.borderRadiusTopLeft = value;
        localSettings.borderRadiusTopRight = value;
        localSettings.borderRadiusBottomLeft = value;
        localSettings.borderRadiusBottomRight = value;
        return;
    }

    const property = `borderRadius${corner.charAt(0).toUpperCase()}${corner.slice(1)}`;
    localSettings[property] = value;
}

const individualPadding = ref(false);
const padding = computed(() => windowPadding(localSettings));
const paddingAxes = [
    { label: 'Horizontal', icon: MoveHorizontalIcon, sides: ['left', 'right'] },
    { label: 'Vertical', icon: MoveVerticalIcon, sides: ['top', 'bottom'] },
];
const paddingSides = [
    { label: 'Top', icon: PanelTopIcon, sides: ['top'] },
    { label: 'Right', icon: PanelRightIcon, sides: ['right'] },
    { label: 'Bottom', icon: PanelBottomIcon, sides: ['bottom'] },
    { label: 'Left', icon: PanelLeftIcon, sides: ['left'] },
];

function paddingValue(sides) {
    const value = Number(padding.value[sides[0]]);
    return sides.every((side) => Number(padding.value[side]) === value) ? value : '';
}

function updatePadding(sides, value) {
    const next = { ...padding.value };
    for (const side of sides) next[side] = value;

    Object.assign(localSettings, {
        paddingLocked: false,
        paddingTop: next.top,
        paddingRight: next.right,
        paddingBottom: next.bottom,
        paddingLeft: next.left,
    });
}

function resetPadding() {
    updatePadding(['top', 'right', 'bottom', 'left'], settingsDefaults.padding);
}

watch(localSettings, (value) => emit('update', value), { deep: true });
</script>

<style scoped>
.inspector-section {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 16px;
    border-bottom-width: 1px;
}

.inspector-section:last-child {
    border-bottom: 0;
}

.inspector-section h3 {
    margin-bottom: 2px;
    font-size: 12px;
    font-weight: 500;
}

.inspector-field {
    min-height: 28px;
    display: flex;
    min-width: 0;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
}

.inspector-field > :last-child {
    width: 144px;
    flex-shrink: 0;
}

.inspector-toggles :deep(.ui-toggle) {
    min-width: 60px;
}

.inspector-field > :deep(label) {
    color: var(--ui-muted);
}

.inspector-toggles .inspector-field > :last-child {
    width: auto;
}
</style>
