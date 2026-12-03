<template>
    <Dialog :open="modelValue" @update:open="$emit('update:modelValue', $event)">
        <DialogContent class="max-h-[85vh] max-w-3xl gap-0 overflow-hidden p-0">
            <Tabs
                v-model="activeTab"
                orientation="vertical"
                class="flex h-[min(600px,calc(100dvh-2rem))]"
            >
                <!-- Sidebar -->
                <div
                    class="border-ui-line bg-ui-chrome flex w-32 shrink-0 flex-col border-r p-2 sm:w-44"
                >
                    <DialogHeader class="px-2 pt-1 pb-3">
                        <DialogTitle class="text-sm font-semibold">Settings</DialogTitle>
                    </DialogHeader>

                    <TabsList
                        class="flex h-auto flex-col items-stretch gap-1 bg-transparent p-0 dark:bg-transparent"
                    >
                        <TabsTrigger
                            v-for="tab in tabs"
                            :key="tab.value"
                            :value="tab.value"
                            class="rounded-control data-[state=active]:bg-ui-selected justify-start gap-2 px-2 py-1.5 text-xs font-medium data-[state=active]:shadow-none"
                        >
                            <component :is="tab.icon" class="size-3.5" />
                            {{ tab.label }}
                        </TabsTrigger>
                    </TabsList>
                </div>

                <!-- Content -->
                <div class="min-w-0 flex-1 overflow-hidden">
                    <ScrollArea class="h-full">
                        <div class="p-3 sm:p-5">
                            <!-- Editor -->
                            <TabsContent value="editor" class="mt-0 space-y-4">
                                <SettingsSection title="Language & Position">
                                    <SettingsRow label="Default Language">
                                        <Select v-model="preferences.editorLanguage">
                                            <SelectTrigger class="w-28 sm:w-40">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem
                                                    v-for="lang in languages"
                                                    :key="lang"
                                                    :value="lang"
                                                >
                                                    {{ lang }}
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </SettingsRow>

                                    <SettingsRow label="Panel Position">
                                        <Select v-model="preferences.editorOrientation">
                                            <SelectTrigger class="w-28 sm:w-40">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem
                                                    v-for="pos in [
                                                        'top',
                                                        'left',
                                                        'bottom',
                                                        'right',
                                                    ]"
                                                    :key="pos"
                                                    :value="pos"
                                                >
                                                    {{ pos }}
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </SettingsRow>

                                    <SettingsRow label="Tab Size">
                                        <Select
                                            :model-value="String(preferences.editorTabSize)"
                                            @update:model-value="
                                                preferences.editorTabSize = Number($event)
                                            "
                                        >
                                            <SelectTrigger class="w-28 sm:w-40">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem
                                                    v-for="s in [2, 4]"
                                                    :key="s"
                                                    :value="String(s)"
                                                >
                                                    {{ s }} spaces
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </SettingsRow>
                                </SettingsSection>

                                <SettingsSection title="Themes">
                                    <SettingsRow label="Light Theme">
                                        <Select v-model="preferences.editorLightTheme">
                                            <SelectTrigger class="w-28 sm:w-40">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem
                                                    v-for="theme in editorThemes"
                                                    :key="theme.name"
                                                    :value="theme.name"
                                                >
                                                    {{ theme.title }}
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </SettingsRow>

                                    <SettingsRow label="Dark Theme">
                                        <Select v-model="preferences.editorDarkTheme">
                                            <SelectTrigger class="w-28 sm:w-40">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem
                                                    v-for="theme in editorThemes"
                                                    :key="theme.name"
                                                    :value="theme.name"
                                                >
                                                    {{ theme.title }}
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </SettingsRow>
                                </SettingsSection>

                                <SettingsSection title="Font">
                                    <SettingsRow label="Family">
                                        <Select v-model="preferences.editorFontFamily">
                                            <SelectTrigger class="w-28 sm:w-40">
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
                                    </SettingsRow>

                                    <SettingsRow label="Size">
                                        <InputAddon :icon="TypeIcon" class="w-20">
                                            <Input
                                                aria-label="Editor font size"
                                                min="1"
                                                type="number"
                                                v-model="preferences.editorFontSize"
                                            />
                                        </InputAddon>
                                    </SettingsRow>

                                    <SettingsRow label="Line Height">
                                        <InputAddon
                                            :icon="AlignVerticalSpaceBetweenIcon"
                                            class="w-20"
                                        >
                                            <Input
                                                aria-label="Editor line height"
                                                min="1"
                                                step="0.1"
                                                type="number"
                                                v-model="preferences.editorLineHeight"
                                            />
                                        </InputAddon>
                                    </SettingsRow>

                                    <SettingsRow label="Ligatures">
                                        <Toggle v-model="preferences.editorFontLigatures" />
                                    </SettingsRow>
                                </SettingsSection>

                                <SettingsSection title="Behavior">
                                    <SettingsRow
                                        label="Strip Initial PHP Tag"
                                        description="Remove opening <?php tag from preview"
                                    >
                                        <Toggle v-model="preferences.stripIntialPhpTag" />
                                    </SettingsRow>
                                </SettingsSection>

                                <SettingsSection title="Initial Editor Value">
                                    <div
                                        class="rounded-surface border-ui-line overflow-hidden border"
                                    >
                                        <Monaco
                                            :height="150"
                                            :tab-size="preferences.editorTabSize"
                                            :language="preferences.editorLanguage"
                                            v-model="preferences.editorInitialValue"
                                        />
                                    </div>
                                </SettingsSection>
                            </TabsContent>

                            <!-- Preview -->
                            <TabsContent value="preview" class="mt-0 space-y-4">
                                <SettingsSection title="Theme">
                                    <SettingsRow label="Default Theme">
                                        <Select v-model="preferences.previewThemeName">
                                            <SelectTrigger class="w-28 sm:w-40">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem
                                                    v-for="theme in $shiki.themes()"
                                                    :key="theme"
                                                    :value="theme"
                                                >
                                                    {{ theme }}
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </SettingsRow>
                                </SettingsSection>

                                <SettingsSection title="Font">
                                    <SettingsRow label="Family">
                                        <Select v-model="preferences.previewFontFamily">
                                            <SelectTrigger class="w-28 sm:w-40">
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
                                    </SettingsRow>

                                    <SettingsRow label="Size">
                                        <InputAddon :icon="TypeIcon" class="w-20">
                                            <Input
                                                aria-label="Preview font size"
                                                min="1"
                                                type="number"
                                                v-model="preferences.previewFontSize"
                                            />
                                        </InputAddon>
                                    </SettingsRow>

                                    <SettingsRow label="Line Height">
                                        <InputAddon
                                            :icon="AlignVerticalSpaceBetweenIcon"
                                            class="w-20"
                                        >
                                            <Input
                                                aria-label="Preview line height"
                                                min="0"
                                                type="number"
                                                v-model="preferences.previewLineHeight"
                                            />
                                        </InputAddon>
                                    </SettingsRow>
                                </SettingsSection>

                                <SettingsSection title="Focus">
                                    <SettingsRow label="Blur Strength">
                                        <InputAddon :icon="BlendIcon" class="w-20">
                                            <Input
                                                aria-label="Blur strength"
                                                type="number"
                                                v-model="preferences.previewCodeBlurStrength"
                                            />
                                        </InputAddon>
                                    </SettingsRow>
                                </SettingsSection>

                                <SettingsSection title="Fit to Window">
                                    <SettingsRow label="Always Lock">
                                        <Toggle v-model="preferences.previewLockToWindow" />
                                    </SettingsRow>

                                    <template v-if="preferences.previewLockToWindow">
                                        <SettingsRow label="Padding X">
                                            <InputAddon :icon="MoveHorizontalIcon" class="w-20">
                                                <Input
                                                    aria-label="Horizontal fit padding"
                                                    type="number"
                                                    v-model="
                                                        preferences.previewLockToWindowPaddingX
                                                    "
                                                />
                                            </InputAddon>
                                        </SettingsRow>

                                        <SettingsRow label="Padding Y">
                                            <InputAddon :icon="MoveVerticalIcon" class="w-20">
                                                <Input
                                                    aria-label="Vertical fit padding"
                                                    type="number"
                                                    v-model="
                                                        preferences.previewLockToWindowPaddingY
                                                    "
                                                />
                                            </InputAddon>
                                        </SettingsRow>
                                    </template>
                                </SettingsSection>

                                <SettingsSection title="Aspect Ratios">
                                    <SettingsRow
                                        label="Add Ratio"
                                        description="Add a width and height pair"
                                    >
                                        <div class="flex items-center gap-2">
                                            <InputAddon :icon="MoveHorizontalIcon" class="w-20">
                                                <Input
                                                    aria-label="Aspect ratio width"
                                                    min="1"
                                                    type="number"
                                                    v-model="customAspectRatioWidth"
                                                />
                                            </InputAddon>
                                            <span class="text-xs text-zinc-400">:</span>
                                            <InputAddon :icon="MoveVerticalIcon" class="w-20">
                                                <Input
                                                    aria-label="Aspect ratio height"
                                                    min="1"
                                                    type="number"
                                                    v-model="customAspectRatioHeight"
                                                />
                                            </InputAddon>
                                            <Button
                                                size="icon-sm"
                                                :disabled="!canAddCustomAspectRatio"
                                                @click="addCustomAspectRatio"
                                            >
                                                <PlusIcon class="size-3.5" />
                                            </Button>
                                        </div>
                                    </SettingsRow>

                                    <SettingsRow label="Saved Ratios">
                                        <Draggable
                                            v-if="preferences.previewAspectRatios.length"
                                            v-model="preferences.previewAspectRatios"
                                            :item-key="aspectRatioKey"
                                            tag="div"
                                            class="flex max-w-96 flex-wrap justify-end gap-1.5"
                                            ghost-class="opacity-50"
                                        >
                                            <template #item="{ element: [x, y], index }">
                                                <span
                                                    class="rounded-control inline-flex h-6 cursor-grab items-center gap-1 border border-zinc-200 bg-zinc-50 pr-1 pl-2 text-xs font-medium text-zinc-700 active:cursor-grabbing dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                                                >
                                                    {{ x }}:{{ y }}
                                                    <button
                                                        type="button"
                                                        class="inline-flex size-4 cursor-pointer items-center justify-center rounded-sm text-zinc-400 hover:bg-zinc-200 hover:text-zinc-700 dark:hover:bg-zinc-700 dark:hover:text-zinc-200"
                                                        @click="deleteAspectRatio(index)"
                                                    >
                                                        <XIcon class="size-3" />
                                                    </button>
                                                </span>
                                            </template>
                                        </Draggable>

                                        <span v-else class="text-xs text-zinc-400">
                                            No saved ratios
                                        </span>
                                    </SettingsRow>

                                    <SettingsRow
                                        label="Reset Defaults"
                                        description="Restore 16:9, 4:3, and 1:1"
                                    >
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            @click="preferences.resetAspectRatios()"
                                        >
                                            Reset
                                        </Button>
                                    </SettingsRow>
                                </SettingsSection>
                            </TabsContent>

                            <!-- Social -->
                            <TabsContent value="social" class="mt-0 space-y-4">
                                <SettingsSection title="Social Badge">
                                    <SettingsRow label="Show Badge">
                                        <Toggle v-model="preferences.showSocialBadge" />
                                    </SettingsRow>

                                    <template v-if="preferences.showSocialBadge">
                                        <SettingsRow label="Platform">
                                            <Select v-model="preferences.socialType">
                                                <SelectTrigger class="w-28 sm:w-40">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem
                                                        v-for="type in socialTypes"
                                                        :key="type.name"
                                                        :value="type.name"
                                                    >
                                                        {{ type.title }}
                                                    </SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </SettingsRow>

                                        <SettingsRow label="Position">
                                            <Select v-model="preferences.socialPosition">
                                                <SelectTrigger class="w-28 sm:w-40">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem
                                                        v-for="pos in socialPositions"
                                                        :key="pos.name"
                                                        :value="pos.name"
                                                    >
                                                        {{ pos.title }}
                                                    </SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </SettingsRow>

                                        <SettingsRow label="Username">
                                            <InputAddon :icon="AtSignIcon" class="w-28 sm:w-40">
                                                <Input
                                                    aria-label="Username"
                                                    v-model="preferences.socialUsername"
                                                />
                                            </InputAddon>
                                        </SettingsRow>

                                        <SettingsRow label="Display Name">
                                            <Input
                                                v-model="preferences.socialDisplayName"
                                                class="w-28 sm:w-40"
                                            />
                                        </SettingsRow>
                                    </template>
                                </SettingsSection>
                            </TabsContent>

                            <!-- Export -->
                            <TabsContent value="export" class="mt-0 space-y-4">
                                <SettingsSection title="Image Export">
                                    <SettingsRow
                                        label="Pixel Ratio"
                                        description="Higher values produce larger, sharper images"
                                    >
                                        <Select
                                            :model-value="String(preferences.exportPixelRatio)"
                                            @update:model-value="
                                                preferences.exportPixelRatio = Number($event)
                                            "
                                        >
                                            <SelectTrigger class="w-28 sm:w-40">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem
                                                    v-for="ratio in [1, 2, 3, 4, 5]"
                                                    :key="ratio"
                                                    :value="String(ratio)"
                                                >
                                                    {{ ratio }}x
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </SettingsRow>
                                </SettingsSection>
                            </TabsContent>

                            <!-- Appearance -->
                            <TabsContent value="appearance" class="mt-0 space-y-4">
                                <h3 class="text-ui-muted mb-2 text-sm font-medium">Theme</h3>

                                <div class="flex items-center justify-center gap-3">
                                    <button
                                        v-for="mode in [
                                            { value: 'light', label: 'Light', icon: SunIcon },
                                            { value: 'dark', label: 'Dark', icon: MoonIcon },
                                            { value: 'auto', label: 'Auto', icon: SunriseIcon },
                                        ]"
                                        :key="mode.value"
                                        @click="setColorMode(mode.value)"
                                        class="rounded-emphasis flex cursor-pointer flex-col items-center gap-2 border-2 px-6 py-4 transition-all"
                                        :class="
                                            (
                                                mode.value === 'auto'
                                                    ? isAutoColorScheme
                                                    : colorMode === mode.value && !isAutoColorScheme
                                            )
                                                ? 'border-zinc-900 bg-zinc-100 text-zinc-900 dark:border-zinc-100 dark:bg-zinc-800 dark:text-zinc-100'
                                                : 'border-ui-line text-zinc-400 hover:border-zinc-300 hover:text-zinc-600 dark:text-zinc-500 dark:hover:border-zinc-700 dark:hover:text-zinc-400'
                                        "
                                    >
                                        <component :is="mode.icon" class="size-6" />
                                        <span class="text-xs font-medium">{{ mode.label }}</span>
                                    </button>
                                </div>

                                <SettingsSection title="Danger Zone">
                                    <SettingsRow
                                        label="Reset All Preferences"
                                        description="This will restore all settings to their defaults"
                                    >
                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            @click="preferences.reset()"
                                        >
                                            Reset
                                        </Button>
                                    </SettingsRow>
                                </SettingsSection>
                            </TabsContent>
                        </div>
                    </ScrollArea>
                </div>
            </Tabs>
        </DialogContent>
    </Dialog>
</template>

<script setup>
import { orderBy } from 'lodash';
import { storeToRefs } from 'pinia';
import Draggable from 'vuedraggable';
import {
    AlignVerticalSpaceBetweenIcon,
    AtSignIcon,
    BlendIcon,
    CodeIcon,
    DownloadIcon,
    EyeIcon,
    MoonIcon,
    MoveHorizontalIcon,
    MoveVerticalIcon,
    PaletteIcon,
    PlusIcon,
    ShareIcon,
    SunIcon,
    SunriseIcon,
    TypeIcon,
    XIcon,
} from 'lucide-vue-next';
import useFonts from '@/composables/useFonts';
import useSocials from '@/composables/useSocials';
import useApplicationStore, { colorMode } from '@/composables/useApplicationStore';
import { computed, ref, onMounted } from 'vue';
import { default as usePreferencesStore, defaults } from '@/composables/usePreferencesStore';

defineProps({
    modelValue: { type: [Boolean, Object], default: false },
});

defineEmits(['update:modelValue']);

const { $shiki } = useNuxtApp();
const { options: languageOptions } = useLanguages();
const activeTab = ref('editor');
const isAutoColorScheme = ref(null);
const customAspectRatioWidth = ref('');
const customAspectRatioHeight = ref('');
const preferences = usePreferencesStore();
const { types: socialTypes, positions: socialPositions } = useSocials();

const { fontFamilies } = useFonts();

const languages = computed(() => languageOptions($shiki.languages()));

const tabs = [
    { value: 'editor', label: 'Editor', icon: CodeIcon },
    { value: 'preview', label: 'Preview', icon: EyeIcon },
    { value: 'social', label: 'Social', icon: ShareIcon },
    { value: 'export', label: 'Export', icon: DownloadIcon },
    { value: 'appearance', label: 'Appearance', icon: PaletteIcon },
];

const editorThemes = computed(() => {
    const themes = Object.keys(preferences.editorThemes).map((theme) => {
        let title = preferences.editorThemes[theme];
        if ([defaults.editorLightTheme, defaults.editorDarkTheme].includes(theme)) {
            title += ' (Default)';
        }
        return { name: theme, title };
    });
    return orderBy(themes, 'title');
});

const canAddCustomAspectRatio = computed(() => {
    const ratio = [Number(customAspectRatioWidth.value), Number(customAspectRatioHeight.value)];

    return (
        ratio.every((value) => Number.isFinite(value) && value > 0) &&
        !preferences.hasAspectRatio(ratio)
    );
});

function addCustomAspectRatio() {
    if (!canAddCustomAspectRatio.value) {
        return;
    }

    preferences.addAspectRatio([
        Number(customAspectRatioWidth.value),
        Number(customAspectRatioHeight.value),
    ]);

    customAspectRatioWidth.value = '';
    customAspectRatioHeight.value = '';
}

function aspectRatioKey([x, y]) {
    return `${x}:${y}`;
}

function deleteAspectRatio(index) {
    preferences.previewAspectRatios.splice(index, 1);
}

function setColorMode(mode) {
    isAutoColorScheme.value = mode === 'auto';
    colorMode.value = mode;
}

function loadAutoColorScheme() {
    isAutoColorScheme.value = window.localStorage.getItem('vueuse-color-scheme') === 'auto';
}

onMounted(loadAutoColorScheme);
</script>
