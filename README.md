# bible-app
Modern and simple app of Bible 

## Releases

Releases are automated with GitHub Actions and EAS. The repository needs an `EXPO_TOKEN` secret (Expo dashboard → Account settings → Access tokens), plus `LANDING_SYNC_TOKEN` to refresh the landing page.

- Push to `main`: publishes an OTA bundle to the `preview` channel with `eas update`. Installed production builds do not receive it; only preview builds do.
- Version bump on `main`: the Release workflow reads `app.json`, sees that `v<version>` has no GitHub release yet, runs tests and typecheck, builds a production APK with EAS, publishes that commit to the `production` channel, creates the GitHub Release `v<version>` with `bible-app-<version>.apk` attached, and dispatches the landing sync. Pushes where the version is already released are skipped.
- `npm run release [patch|minor|major]` does the whole bump: runs tests and typecheck, updates `app.json`, `package.json` and the lockfile, commits, tags `v<version>` and pushes branch and tag. Use `--dry-run` to only print the next version and `--no-push` to keep the commit and tag local.
- Push of a `v*` tag: same build, release and OTA steps, after checking the tag matches `app.json` and points to a commit on `main`.
- Manual workflow run: builds the production APK and leaves it as a workflow artifact, without creating a release.
- Rollback of a bad OTA on `production`: `npx eas-cli update:rollback --branch production --runtime-version <app.json version>`, or republish the previous commit with `eas update --channel production`.

`npm run release [patch|minor|major]` still bumps the version locally and can trigger a build from your machine.
