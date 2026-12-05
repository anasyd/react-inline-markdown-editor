# Documentation site

Run these commands from the repository root. The deployment workflow uses Node.js 24.

```bash
npm ci --prefix docs
npm run start --prefix docs
npm run build --prefix docs
```

Edit the latest guides in `docs/` and order them in `sidebars.json`. Earlier guides and sidebar snapshots live in `versioned_docs/` and `versioned_sidebars/`. The navbar version selector reads `versions.json` and uses the labels in `docusaurus.config.js`.

Before rewriting the current guides for a new release, run `npm run docusaurus --prefix docs -- docs:version <outgoing-version>` from the repository root. Update the current label in `docusaurus.config.js` and keep install commands pinned to the version each guide describes.

GitHub Actions builds pull requests and publishes the site on pushes to `main` that change the site or its workflow. Set the Pages source to **GitHub Actions** in the repository's Pages settings when setting up deployment.
