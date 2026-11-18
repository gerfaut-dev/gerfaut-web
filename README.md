# gerfaut-web

Website of [Gerfaut](https://github.com/gerfaut-wallet), a Bitcoin watch-only wallet.

![Status: public beta](https://img.shields.io/badge/status-public%20beta-yellow) ![License: AGPL-3.0-only](https://img.shields.io/badge/license-AGPL--3.0--only-blue)

## Status: public beta

Gerfaut is in public beta, and a banner at the top of every page says so. Report a problem with the site in the [issues](https://github.com/gerfaut-wallet/gerfaut-web/issues) here, and a problem with an app in that app's repository ([mobile](https://github.com/gerfaut-wallet/gerfaut-mobile/issues), [desktop](https://github.com/gerfaut-wallet/gerfaut-desktop/issues)).

## Scope

- Product website and landing pages
- Release downloads and how to verify them

The user documentation lives in [`gerfaut-docs`](https://github.com/gerfaut-wallet/gerfaut-docs), which Mintlify serves at [gerfaut-wallet.com/docs](https://gerfaut-wallet.com/docs).

## Development

The site is built with [Astro](https://astro.build) and Tailwind CSS, and compiles to static files served by Cloudflare Pages.

```sh
npm install
npm run dev      # local dev server
npm run check    # type-check the pages and their scripts
npm run build    # static build into dist/
npm run preview  # serve the built site locally
```

## Publishing

The maintainer publishes the site by hand, from their own machine, by direct upload to the Cloudflare Pages project `gerfaut-web`. GitHub cannot publish it. No workflow deploys the site, and the repository holds no Cloudflare credential.

1. Build `main`:

   ```sh
   git switch main && git pull
   npm ci && npm run build
   ```

2. Ask the Cloudflare API for an upload token for this project, with the maintainer's account credentials. The token lasts 30 minutes and can only upload files to `gerfaut-web`.

   ```text
   GET /accounts/{account_id}/pages/projects/gerfaut-web/upload-token
   ```

3. Upload the built files. Wrangler wants an API token even when the upload token is enough, so give it the same one. Pass the token in the environment of this command only, never in a file.

   ```sh
   CF_PAGES_UPLOAD_JWT=<token> CLOUDFLARE_API_TOKEN=<token> \
     npx wrangler pages project upload dist --output-manifest-path /tmp/manifest.json
   ```

4. Create the deployment, as `multipart/form-data` with the `manifest` from step 3, `branch=main`, `commit_hash`, `commit_message`, `commit_dirty=false`, and the `dist/_headers` file:

   ```text
   POST /accounts/{account_id}/pages/projects/gerfaut-web/deployments
   ```

5. Check the live site. Every page you changed answers 200, and so do `/` and `/download`:

   ```sh
   curl -s -o /dev/null -w '%{http_code}\n' https://gerfaut-wallet.com/<page>
   ```

   The responses also carry the `Content-Security-Policy` and `Strict-Transport-Security` headers (`curl -sI`).

## Project

| Repository | Role |
|---|---|
| [`gerfaut-core`](https://github.com/gerfaut-wallet/gerfaut-core) | Core Rust library |
| [`gerfaut-mobile`](https://github.com/gerfaut-wallet/gerfaut-mobile) | Mobile app (Flutter), for Android, with iPhone coming soon through TestFlight |
| [`gerfaut-desktop`](https://github.com/gerfaut-wallet/gerfaut-desktop) | Desktop app (Tauri v2, for Linux, macOS, and Windows) |
| [`gerfaut-docs`](https://github.com/gerfaut-wallet/gerfaut-docs) | User documentation (Mintlify), served at gerfaut-wallet.com/docs |
| `gerfaut-web` | Website and downloads, this repository |

## License

Site code: [AGPL-3.0-only](LICENSE). Written content and brand assets are not covered by the code license. See [TRADEMARK.md](TRADEMARK.md).

## Security

Report vulnerabilities privately. See [SECURITY.md](SECURITY.md).
