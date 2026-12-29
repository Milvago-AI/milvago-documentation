import reference from './docs-api/reference/sidebar';

const icons = {
  Fleet: 'mv-nav-fleet',
  'AI usage': 'mv-nav-monitoring',
  'AI inventory': 'mv-nav-introduction',
  Administration: 'mv-nav-administration',
};

/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const sidebars = {
  apiSidebar: [
    'intro',
    ...reference.map((category) => ({...category, className: icons[category.label]})),
  ],
};

export default sidebars;
