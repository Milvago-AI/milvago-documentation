import React from 'react';
import Link from '@docusaurus/Link';
import {translate} from '@docusaurus/Translate';
import Layout from '@theme/Layout';
import styles from './index.module.css';

const text = (key, message) => translate({id: `home.${key}`, message});

// Decorative: a console with devices, usage and a signed policy.
function ConsoleArt() {
  return <svg viewBox="0 0 520 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect x="70" y="34" width="330" height="220" rx="12" className={styles.panel} />
    <path d="M70 64H400" className={styles.line} />
    {[88, 102, 116].map((x) => <circle key={x} cx={x} cy="49" r="3.5" className={styles.muted} />)}
    {[[96, 40], [122, 62], [148, 50], [174, 84], [200, 70], [226, 104]].map(([x, height]) =>
      <rect key={x} x={x} y={196 - height} width="14" height={height} rx="3" className={styles.bar} />)}
    <path d="M92 196H250" className={styles.line} />
    {[88, 120, 152, 184].map((y, i) => <g key={y}>
      <rect x="272" y={y - 9} width="18" height="18" rx="5" className={styles.chip} />
      <rect x="300" y={y - 3} width={[70, 52, 78, 60][i]} height="6" rx="3" className={styles.muted} />
    </g>)}
    <path d="M418 78 462 94V132C462 162 443 180 418 190 393 180 374 162 374 132V94Z" className={styles.shield} />
    <path d="m399 134 14 14 26-29" className={styles.check} />
  </svg>;
}

// Decorative: a probe at the centre of a network, with two services found.
function RadarArt() {
  return <svg viewBox="0 0 520 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    {[42, 84, 126, 178].map((r) => <circle key={r} cx="260" cy="112" r={r} className={styles.ring} />)}
    <path d="M260 112 178 62M260 112 352 74M260 112 372 158M260 112 158 160M260 112 262 30" className={styles.link} />
    <path d="M260 112V-66A178 178 0 0 1 386-14Z" className={styles.sweep} />
    {[[158, 160], [262, 30], [372, 158], [96, 92], [430, 104]].map(([x, y]) =>
      <circle key={x} cx={x} cy={y} r="6" className={styles.node} />)}
    {[[178, 62], [352, 74]].map(([x, y]) => <g key={x}>
      <circle cx={x} cy={y} r="15" className={styles.halo} />
      <circle cx={x} cy={y} r="6.5" className={styles.found} />
    </g>)}
    <rect x="238" y="90" width="44" height="44" rx="11" className={styles.probe} />
    <path d="M250 105h20M250 112h20M250 119h12" className={styles.check} />
  </svg>;
}

export default function Home() {
  const products = [
    {
      name: 'Milvago AI', to: '/docs/', Art: ConsoleArt, use: text('ai.use', 'Monitor and govern'),
      tags: ['Community', 'Enterprise'],
      description: text('ai.description', 'See AI use on your devices and apply your rules, with a server, an agent and a browser extension.'),
      features: [
        text('ai.feature1', 'AI services and applications seen on each device'),
        text('ai.feature2', 'Signed usage rules, applied even offline'),
        text('ai.feature3', 'Sensitive data detected in AI use'),
        text('ai.feature4', 'Roles, single sign-on and REST API'),
      ],
      links: [
        [text('installation', 'Installation'), '/docs/installation/composants'],
        [text('ai.architecture', 'Architecture'), '/docs/introduction/architecture'],
        [text('ai.policies', 'Shadow AI policies'), '/docs/administration/shadow-ai'],
      ],
    },
    {
      name: 'Milvago Flyby', to: '/flyby/', Art: RadarArt, use: text('flyby.use', 'Diagnose from the network'),
      tags: [text('flyby.free', 'Free'), text('flyby.agentless', 'No agent')],
      description: text('flyby.description', 'Find the AI services used on a network with a probe that runs in a single container.'),
      features: [
        text('flyby.feature1', 'Reads DNS queries and NetFlow v9 or IPFIX flows'),
        text('flyby.feature2', 'Each service shown with its level of evidence'),
        text('flyby.feature3', 'HTML or PDF report in four languages'),
        text('flyby.feature4', 'Data kept on the probe for 30 days, without telemetry'),
      ],
      links: [
        [text('installation', 'Installation'), '/flyby/installation'],
        [text('flyby.dns', 'DNS configuration'), '/flyby/dns'],
        [text('flyby.report', 'Report'), '/flyby/report'],
      ],
    },
  ];
  return <Layout title={text('title', 'Documentation')} description={text('lead', 'Two products to understand and govern AI use in your organization. Choose yours.')}>
    <main className={styles.page}>
      <div className="container">
        <header className={styles.header}>
          <h1>{text('heading', 'Milvago documentation')}</h1>
          <p>{text('lead', 'Two products to understand and govern AI use in your organization. Choose yours.')}</p>
        </header>
        <div className={styles.grid}>
          {products.map(({name, to, Art, use, tags, description, features, links}) => <section className={styles.card} key={to}>
            <div className={styles.art}><Art /></div>
            <div className={styles.body}>
              <p className={styles.use}>{use}</p>
              <div className={styles.name}>
                <h2>{name}</h2>
                <div className="mv-chips">{tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
              </div>
              <p className={styles.description}>{description}</p>
              <ul className={styles.features}>{features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
              <div className={styles.actions}>
                <Link className="mv-btn mv-btn--primary" to={to} aria-label={`${text('open', 'Open the documentation')} — ${name}`}>{text('open', 'Open the documentation')}</Link>
                <ul className={styles.links}>{links.map(([label, href]) => <li key={href}><Link to={href}>{label}</Link></li>)}</ul>
              </div>
            </div>
          </section>)}
        </div>
      </div>
    </main>
  </Layout>;
}
