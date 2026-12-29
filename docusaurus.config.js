// @ts-check

import {themes as prismThemes} from 'prism-react-renderer';

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'Milvago',
  tagline: 'Milvago AI and Milvago Flyby documentation',
  favicon: 'img/favicon.ico',
  future: {
    v4: true,
  },

  url: 'https://docs.milvago.ai',
  baseUrl: '/',

  onBrokenLinks: 'throw',

  // Umami analytics, proxied first-party under /s/ by the production server.
  // Only added when UMAMI_WEBSITE_ID is set at build time; data-domains keeps other hosts uncounted.
  scripts: process.env.UMAMI_WEBSITE_ID
    ? [
        {
          src: '/s/script.js',
          defer: true,
          'data-website-id': process.env.UMAMI_WEBSITE_ID,
          'data-domains': 'docs.milvago.ai',
        },
      ]
    : [],

  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'fr', 'es', 'pt-BR'],
    localeConfigs: {
      en: { label: 'English' },
      fr: { label: 'Français' },
      es: { label: 'Español' },
      'pt-BR': { label: 'Português (Brasil)' },
    },
  },

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          path: 'docs',
          routeBasePath: 'docs',
          sidebarPath: './sidebars.js',
          editUrl: 'https://github.com/Milvago-AI/milvago-documentation/edit/main/',
          editLocalizedFiles: true,
          admonitions: {
            keywords: ['enterprise'],
          },
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      }),
    ],
  ],

  plugins: [
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'flyby',
        path: 'docs-flyby',
        routeBasePath: 'flyby',
        sidebarPath: './sidebars-flyby.js',
        editUrl: 'https://github.com/Milvago-AI/milvago-documentation/edit/main/',
        editLocalizedFiles: true,
      },
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'api',
        path: 'docs-api',
        routeBasePath: 'api',
        sidebarPath: './sidebars-api.js',
        docItemComponent: '@theme/ApiItem',
      },
    ],
    [
      'docusaurus-plugin-openapi-docs',
      {
        id: 'openapi',
        docsPluginId: 'api',
        config: {
          milvago: {
            specPath: 'static/openapi.yaml',
            outputDir: 'docs-api/reference',
            // The console answers no cross-origin request, so a page here cannot call it.
            hideSendButton: true,
            showInfoPage: false,
            sidebarOptions: {groupPathsBy: 'tag'},
          },
        },
      },
    ],
    'docusaurus-plugin-sass',
  ],

  themes: ['docusaurus-theme-openapi-docs'],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      colorMode: {
        defaultMode: 'dark',
        respectPrefersColorScheme: false,
      },
      metadata: [
        {
          name: 'theme-color',
          content: '#111722',
        },
      ],
      navbar: {
        logo: {
          alt: 'Milvago',
          src: '/img/milvago-logo-horizontal.svg',
          srcDark: '/img/milvago-logo-horizontal-mono-white.svg',
          height: 28,
        },
        items: [
          {
            type: 'docSidebar',
            sidebarId: 'docsSidebar',
            position: 'left',
            label: 'Milvago AI',
          },
          {
            type: 'docSidebar',
            docsPluginId: 'flyby',
            sidebarId: 'flybySidebar',
            position: 'left',
            label: 'Milvago Flyby',
          },
          {
            type: 'docSidebar',
            docsPluginId: 'api',
            sidebarId: 'apiSidebar',
            position: 'left',
            label: 'API',
          },
          {
            type: 'localeDropdown',
            position: 'right',
          },
          {
            href: 'https://github.com/Milvago-AI',
            label: 'GitHub',
            position: 'right',
          },
        ],
      },
      languageTabs: [
        {highlight: 'bash', language: 'curl', logoClass: 'curl'},
        {highlight: 'powershell', language: 'powershell', logoClass: 'powershell'},
        {highlight: 'python', language: 'python', logoClass: 'python'},
        {highlight: 'javascript', language: 'nodejs', logoClass: 'nodejs'},
        {highlight: 'go', language: 'go', logoClass: 'go'},
      ],
      // Never keep an API key typed in a sample.
      api: {authPersistence: false},
      prism: {
        theme: prismThemes.github,
        darkTheme: prismThemes.dracula,
      },
    }),
};

export default config;

