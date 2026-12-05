# Contributing

The editor source, tests, and build configuration live in `package/`. The [documentation site](docs/README.md) lives in `docs/`.

Install the locked dependencies and build the package from the repository root.

```sh
npm ci
npm run typecheck
npm test
npm run build
npm run check:package
npm run size
```

Include steps to reproduce a bug and the React, browser, and package versions involved. For editor behavior, include the Markdown and cursor position. In pull requests, describe the change and how you verified it.

Run `npx changeset` for changes that should ship to npm. Use a patch for a fix, a minor for a backward-compatible feature, and a major for a breaking change. The release workflow collects changesets into a version PR.

The [Vite playground](examples/vite) runs the editor directly from this checkout.

Before the first automated publish, register `release.yml` as the package's [npm trusted publisher](https://docs.npmjs.com/trusted-publishers/) and enable GitHub Actions to create pull requests in the repository settings.

## Issue triage and review

The bug and feature forms apply the `bug` and `enhancement` labels. When a report needs more detail, ask for it in a comment and add `needs info`. The daily workflow posts a reminder after 30 days of inactivity and leaves the issue open. Remove `needs info` once the report has enough detail to investigate. Maintainers can run **Follow up on issues awaiting information** manually to initialize its labels before the first scheduled run.

GitHub requests review from @anasyd when another contributor opens a ready-for-review pull request or marks a draft ready.
