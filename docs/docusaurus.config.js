const repo = 'https://github.com/anasyd/react-inline-markdown-editor';

module.exports = {
  title: 'React Inline Markdown Editor',
  url: 'https://anasyd.github.io',
  baseUrl: '/react-inline-markdown-editor/',
  favicon: 'img/logo.svg',
  organizationName: 'anasyd',
  projectName: 'react-inline-markdown-editor',
  trailingSlash: true,
  markdown: { format: 'md' },
  onBrokenLinks: 'throw',
  presets: [
    ['classic', {
      blog: false,
      pages: false,
      docs: {
        routeBasePath: '/',
        sidebarPath: require.resolve('./sidebars.json'),
        lastVersion: 'current',
        versions: {
          current: { label: '2.1.2 (latest)', path: '' },
          '2.1.0': { banner: 'none' },
          '2.0.4': { label: '2.0.x' },
          '1.0.2': { label: '1.0.2 (source snapshot)' },
        },
      },
    }],
  ],
  themeConfig: {
    footer: {
      copyright: 'Maintained by <a href="https://anasyd.com">anasyd</a>',
    },
    navbar: {
      logo: { alt: '', src: 'img/logo.svg', width: 32, height: 32 },
      title: 'React Inline Markdown Editor',
      items: [
        { type: 'docsVersionDropdown', position: 'left' },
        { href: 'https://www.anasyd.com/MD', label: 'Demo', position: 'right' },
        { href: 'https://www.npmjs.com/package/react-inline-markdown-editor', label: 'npm', position: 'right' },
        { href: repo, label: 'GitHub', position: 'right' },
      ],
    },
  },
};
