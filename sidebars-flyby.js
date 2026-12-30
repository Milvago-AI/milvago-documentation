// @ts-check

/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const sidebars = {
  flybySidebar: [
    'index',
    {type: 'category', label: 'Get started', className: 'mv-nav-installation', items: ['quick-start', 'installation', 'first-start']},
    {
      type: 'category',
      label: 'Connect the network',
      className: 'mv-nav-fleet',
      items: [
        {type: 'category', label: 'DNS servers', link: {type: 'doc', id: 'dns'}, items: [
          'dns/windows-server', 'dns/bind', 'dns/unbound', 'dns/dnsmasq',
        ]},
        {type: 'category', label: 'Network flows', link: {type: 'doc', id: 'flow-export/index'}, items: [
          'flow-export/fortigate', 'flow-export/cisco-ios-xe', 'flow-export/palo-alto',
          'flow-export/mikrotik', 'flow-export/pfsense', 'flow-export/opnsense', 'flow-export/other',
        ]},
      ],
    },
    {type: 'category', label: 'Use the interface', className: 'mv-nav-monitoring', items: ['sign-in', 'overview', 'tools', 'report', 'network', 'lifecycle']},
    {type: 'category', label: 'Administration', className: 'mv-nav-administration', items: ['administration', 'privacy', 'uninstall', 'troubleshooting', 'faq']},
    {type: 'category', label: 'Reference', className: 'mv-nav-avance', items: ['reference', 'catalog', 'glossary', 'license']},
  ],
};

export default sidebars;
