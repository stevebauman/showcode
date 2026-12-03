// Linked padding in older projects leaves half the top inset beneath the window header.
export function windowPadding(settings) {
    if (settings.paddingLocked) {
        const hasHeader = settings.showHeader && (!settings.scene || settings.scene === 'none');

        return {
            top: hasHeader ? settings.padding / 2 : settings.padding,
            right: settings.padding,
            bottom: settings.padding,
            left: settings.padding,
        };
    }

    return {
        top: settings.paddingTop,
        right: settings.paddingRight,
        bottom: settings.paddingBottom,
        left: settings.paddingLeft,
    };
}
