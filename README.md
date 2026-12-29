# Cinderpath website

Source for [cinderpath.ai](https://cinderpath.ai): plain HTML, CSS and one small script, with no build step.

- `site/`: the published files
- `features/`: what the site must do
- `tests/`: Playwright and axe checks for those features, in Chromium and WebKit

## Preview

```sh
python3 -m http.server 8080 -d site
```

## Test

```sh
cd tests
npm ci
npx playwright install chromium webkit
npm test
```

## Deploy

Netlify publishes `site/` to [venerable-cendol-8de03d.netlify.app](https://venerable-cendol-8de03d.netlify.app) when a change is merged to `main`. Pull requests get a preview, and tests must pass before merging.

## License

© 2027 Cinderpath AI. All rights reserved. The fonts in `site/fonts/` are under the SIL Open Font License, included beside them.
