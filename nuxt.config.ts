import tailwindcss from '@tailwindcss/vite';

const socialImage = 'https://showcode.app/images/social/showcode-workspace.jpg';
const socialImageAlt =
    'Showcode — Beautiful code. Beautifully shared. A refreshed workspace with floating controls and glass settings.';

export default defineNuxtConfig({
    ssr: true,

    compatibilityDate: '2026-03-25',

    spaLoadingTemplate: 'assets/loading.html',

    modules: [
        '@pinia/nuxt',
        'pinia-plugin-persistedstate/nuxt',
        'shadcn-nuxt',
        '@vite-pwa/nuxt',
        'nuxt-og-image',
    ],

    vite: {
        plugins: [tailwindcss()],
        worker: {
            format: 'es',
        },
    },

    site: {
        url: 'https://showcode.app',
        name: 'Showcode',
    },

    hooks: {
        'pages:extend'(pages) {
            if (process.env.IS_DESKTOP === 'true') return;

            const index = pages.findIndex(({ path }) => path === '/desktop/generator');
            if (index !== -1) pages.splice(index, 1);
        },
    },

    routeRules: {
        '/': { ssr: false, prerender: true, ogImage: false },
        ...(process.env.IS_DESKTOP === 'true'
            ? { '/desktop/generator': { ssr: false, prerender: true, ogImage: false } }
            : {}),
        '/generator': { ssr: false, ogImage: false },
        '/download': { prerender: true, ogImage: false },
    },

    ogImage: {
        defaults: {
            component: 'Default',
        },
    },

    nitro: {
        externals: {
            inline: ['lodash', '@panzoom/panzoom'],
        },
    },

    pwa: {
        injectRegister: false,
        registerType: 'autoUpdate',
        includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'safari-pinned-tab.svg'],
        manifest: {
            id: '/',
            start_url: '/',
            scope: '/',
            name: 'Showcode',
            short_name: 'Showcode',
            description: 'Create beautiful images of code.',
            theme_color: '#09090b',
            background_color: '#09090b',
            display: 'standalone',
            icons: [
                {
                    src: '/pwa-192x192.png',
                    sizes: '192x192',
                    type: 'image/png',
                },
                {
                    src: '/pwa-512x512.png',
                    sizes: '512x512',
                    type: 'image/png',
                },
                {
                    src: '/pwa-512x512.png',
                    sizes: '512x512',
                    type: 'image/png',
                    purpose: 'maskable',
                },
            ],
        },
        workbox: {
            skipWaiting: true,
            clientsClaim: true,
            cleanupOutdatedCaches: true,
            navigateFallback: '/',
            // Cache the app shell and code before installation completes so it
            // can reopen offline. Artwork remains cached only as it is used.
            globPatterns: ['**/*.{js,css,html,ico,woff2}'],
            globIgnores: ['**/ts.worker-*.js'],
            maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
            runtimeCaching: [
                {
                    urlPattern: /\/_nuxt\//,
                    handler: 'CacheFirst',
                    options: {
                        cacheName: 'asset-cache',
                        expiration: { maxEntries: 120, maxAgeSeconds: 60 * 60 * 24 * 365 },
                    },
                },
                {
                    urlPattern: /\/background-thumbnails\//,
                    handler: 'CacheFirst',
                    options: {
                        cacheName: 'background-thumbnail-cache',
                        expiration: { maxEntries: 80, maxAgeSeconds: 60 * 60 * 24 * 90 },
                    },
                },
                {
                    urlPattern: /\/shiki\/themes\//,
                    handler: 'CacheFirst',
                    options: {
                        cacheName: 'theme-cache',
                        expiration: { maxEntries: 40, maxAgeSeconds: 60 * 60 * 24 * 90 },
                    },
                },
                {
                    urlPattern: /\.worker.*\.js$/,
                    handler: 'CacheFirst',
                    options: {
                        cacheName: 'worker-cache',
                        expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 30 },
                    },
                },
            ],
        },
        devOptions: {
            enabled: false,
        },
    },

    shadcn: {
        prefix: '',
        componentDir: './app/components/ui',
    },

    runtimeConfig: {
        public: {
            isDistributing: true,
            isDesktop: process.env.IS_DESKTOP === 'true',
            platform: {
                windows: process.platform === 'win32',
                darwin: process.platform === 'darwin',
                linux: process.platform === 'linux',
            },
        },
    },

    css: [
        '~/assets/css/app.css',
        ...(process.env.IS_DESKTOP === 'true' ? ['~/assets/css/desktop.css'] : []),
    ],

    app: {
        head: {
            titleTemplate: 'Showcode',
            htmlAttrs: { lang: 'en' },
            meta: [
                { charset: 'utf-8' },
                { name: 'viewport', content: 'width=device-width, initial-scale=1' },
                { name: 'description', content: 'Create beautiful images of code.' },
                { property: 'og:image', content: socialImage },
                { property: 'og:image:type', content: 'image/jpeg' },
                { property: 'og:image:width', content: '1200' },
                { property: 'og:image:height', content: '630' },
                { property: 'og:image:alt', content: socialImageAlt },
                { name: 'twitter:card', content: 'summary_large_image' },
                { name: 'twitter:image', content: socialImage },
                { name: 'twitter:image:alt', content: socialImageAlt },
            ],
            link: [
                { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
                { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32x32.png' },
                { rel: 'icon', type: 'image/png', sizes: '16x16', href: '/favicon-16x16.png' },
                { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
                { rel: 'mask-icon', href: '/safari-pinned-tab.svg', color: '#5bbad5' },
                ...(process.env.NODE_ENV === 'production'
                    ? [{ rel: 'manifest', href: '/manifest.webmanifest' }]
                    : []),
            ],
        },
    },
});
