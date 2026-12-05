# react-inline-markdown-editor

A controlled React Markdown editor with inline preview, powered by CodeMirror 6. Markdown markers appear on the active line so you can edit the source in place.

[![npm version](https://img.shields.io/npm/v/react-inline-markdown-editor)](https://www.npmjs.com/package/react-inline-markdown-editor)
[![Monthly downloads](https://img.shields.io/npm/dm/react-inline-markdown-editor)](https://www.npmjs.com/package/react-inline-markdown-editor)
[![CI](https://github.com/anasyd/react-inline-markdown-editor/actions/workflows/ci.yml/badge.svg)](https://github.com/anasyd/react-inline-markdown-editor/actions/workflows/ci.yml)
[![Package bundle budget](https://img.shields.io/badge/bundle_budget-6_kB_per_entry-5865f2)](package/.size-limit.json)
[![MIT license](https://img.shields.io/npm/l/react-inline-markdown-editor)](LICENSE)

[Documentation](https://anasyd.github.io/react-inline-markdown-editor/) · [Live demo](https://www.anasyd.com/MD) · [npm package](https://www.npmjs.com/package/react-inline-markdown-editor) · [Releases](https://github.com/anasyd/react-inline-markdown-editor/releases) · [Changelog](package/CHANGELOG.md)

![Dark editor showing formatted headings, lists, and inline Markdown](https://raw.githubusercontent.com/anasyd/react-inline-markdown-editor/main/assets/screenshot.png)

- Preview headings, emphasis, links, images, lists, quotes, and code as you type.
- Enable a formatting toolbar and connect your own image upload handler.
- Switch between dark and light themes while keeping editor focus and content.

## Install

```sh
npm install react-inline-markdown-editor
```

Requires React and React DOM 18 or later. The CodeMirror packages install automatically as dependencies.

See the [package README](package/README.md) for a working React example and the component props.

## Repository layout

- [package/](package/) contains the editor source, tests, and npm build configuration.
- [docs/](docs/) contains the documentation site and versioned guides.
- [examples/vite/](examples/vite/) contains the playground for trying local editor changes.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for setup and [SECURITY.md](SECURITY.md) for private vulnerability reporting.

## License

[MIT](LICENSE)
