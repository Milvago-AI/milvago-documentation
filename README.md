# Milvago documentation

Source of the Milvago product documentation, built with [Docusaurus](https://docusaurus.io/):

- **Milvago AI**, Community and Enterprise editions, served under `/docs/`;
- **Milvago Flyby**, the network diagnostic probe, served under `/flyby/`.

**Read it online at [docs.milvago.ai](https://docs.milvago.ai)** (publication coming soon).

Milvago AI gives organizations visibility and control over the use of generative AI: a server and
its console, an endpoint agent, and a browser extension. This repository holds only the
documentation site; the product sources live in their own repositories.

## Languages

| Language | Milvago AI source |
|---|---|
| English (default) | `docs/` |
| Français | `i18n/fr/docusaurus-plugin-content-docs/current/` |
| Español | `i18n/es/docusaurus-plugin-content-docs/current/` |
| Português (Brasil) | `i18n/pt-BR/docusaurus-plugin-content-docs/current/` |

Milvago Flyby pages are in `docs-flyby/`, with translations in
`i18n/<locale>/docusaurus-plugin-content-docs-flyby/current/`.

A page exists in all four languages, with the same path and the same facts. Menu labels are
translated in `i18n/<locale>/docusaurus-plugin-content-docs/current.json`, interface strings of
the theme in `i18n/<locale>/code.json`.

## Run it locally

Requires Node.js 20 or later.

```bash
npm ci
npm start                        # dev server on http://localhost:3000, English only
npm start -- --locale fr         # dev server for one other language
npm run build && npm run serve   # production build of all four languages
```

The dev server serves a single locale: `/fr/docs/…` returns a 404 there, this is expected. Use a
production build to check every language. **Do not run `npm run build` while `npm start` is running
in the same checkout.** Both commands write to `.docusaurus`; the build can replace the dev
server's English routes with another locale and make `/docs/…` display a Portuguese 404. Stop
the dev server before building.

For a stable preview of all four languages on port 3001, run `npm run build` and then
`npm run serve -- --port 3001`. Rebuild after editing the documentation; the preview server serves
the updated files without needing a restart.

## Layout

```
docs/            Milvago AI, English pages, one folder per sidebar section (_category_.json)
docs-flyby/      Milvago Flyby, English pages; the menu is in sidebars-flyby.js
i18n/            French, Spanish and Brazilian Portuguese translations
src/components/  React components used by pages (architecture diagram)
src/theme/       Swizzled theme parts (footer, Enterprise admonition)
src/css/         Site styles and design tokens
static/img/      Logos and console screenshots
```

## Container deployment

The runtime in `deploy/nginx` serves the compiled static site. It uses a digest-pinned
Chainguard Nginx distroless image and runs as UID/GID 65532, with a read-only filesystem,
all capabilities dropped, and `no-new-privileges`. Node.js is only a build dependency.

```bash
npm ci
npm run build
docker build --network none -t milvago-docs:local deploy/nginx
python3 deploy/tests/run.py milvago-docs:local
DOCS_IMAGE=milvago-docs:local docker compose -f deploy/compose.yaml up -d
```

The default listener is `127.0.0.1:8081`; put it behind the existing HTTPS reverse proxy.
Set `DOCS_BIND_ADDRESS`, `DOCS_PORT` and `DOCS_SITE_DIRECTORY` when the deployment needs
different bindings. The site directory must already exist and be readable by UID 65532.
For production, use the verified image digest as `DOCS_IMAGE`.

If first-party Umami tracking is enabled in the site build, copy
`deploy/nginx/analytics-upstream.conf`, set its `server host:port;` line to the private
Umami endpoint, and point `DOCS_ANALYTICS_CONFIG` to that copy. Only `/s/script.js`
(GET/HEAD) and `/s/api/send` (POST, at most 8 KiB) are proxied. Analytics connection
failures return an uncacheable empty response; documentation remains available.
The proxy configuration preserves the existing private-network trust boundary for
forwarded visitor addresses; restrict those CIDRs further when the upstream proxy is known.

CI builds and scans the runtime and runs isolated HTTP regressions. The npm audit gate
rejects moderate or higher alerts. The remaining low-severity `deepmerge` advisory
(GHSA-gcqx-w48m-w2h4, no upstream fix) concerns trusted build-time configuration;
the Node dependency tree is absent from the delivered runtime. Do not feed untrusted
configuration into the build.

## Contributing

Corrections, clarifications and translations are welcome. Every page has an *Edit this page*
link; read [CONTRIBUTING.md](CONTRIBUTING.md) first. Questions go to
[Discord](https://discord.gg/69JPyVjqv), see [SUPPORT.md](SUPPORT.md). Everyone taking part
follows the [Code of Conduct](CODE_OF_CONDUCT.md).

## License

The documentation is licensed under the [Apache License 2.0](LICENSE). Copyright Milvago AI, LLC.
The Milvago name and logo are trademarks of Milvago AI, LLC and are not covered by this license.
