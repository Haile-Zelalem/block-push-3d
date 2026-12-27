# Project Notes

## Run
- Dev server: `npm run dev` (start via start_dev_server, requires_localhost_flag=true).
- Build: `npm run build`. Verify with check_preview after changes.

## Game
- FPS shooter (Three.js), touch-only controls: left joystick = move, right drag = look, fire button bottom-right.
- 8 enemies; kill all to win, survive to keep health. Restart via overlay button.

## Android APK
- Capacitor android project in `android/` (webDir = dist). Release signs with debug keystore (CI-friendly).
- GitHub Actions `.github/workflows/build-apk.yml` builds APK on push; artifact `block-push-3d-apk` on the Actions tab.
- Push script `scripts/push-to-github.mjs` uses GITHUB_TOKEN + REPO_NAME env vars (writes via Contents API, updates existing files).
- `@rolldown/binding-*` must NOT be a direct dependency (platform-specific; rolldown pulls the right one as optional). Keep it out of package.json.
