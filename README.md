# bible-app
Modern and simple app of Bible 

## Releases

Releases are automated with GitHub Actions and EAS. The repository needs an `EXPO_TOKEN` secret (Expo dashboard → Account settings → Access tokens), plus `LANDING_SYNC_TOKEN` to refresh the landing page. iOS builds additionally need the Apple credentials described under [iOS](#ios).

- Push to `main`: publishes an OTA bundle to the `preview` channel with `eas update`. Installed production builds do not receive it; only preview builds do.
- Version bump on `main`: the Release workflow reads `app.json`, sees that `v<version>` has no GitHub release yet, runs tests and typecheck, builds a production APK and a production IPA with EAS, publishes that commit to the `production` channel, creates the GitHub Release `v<version>` with `bible-app-<version>.apk` and `bible-app-<version>.ipa` attached, and dispatches the landing sync. Pushes where the version is already released are skipped.
- `npm run release [patch|minor|major]` does the whole bump: runs tests and typecheck, updates `app.json`, `package.json` and the lockfile, commits, tags `v<version>` and pushes branch and tag. Use `--dry-run` to only print the next version and `--no-push` to keep the commit and tag local.
- Push of a `v*` tag: same build, release and OTA steps, after checking the tag matches `app.json` and points to a commit on `main`.
- Manual workflow run: builds the production APK and IPA and leaves them as workflow artifacts, without creating a release.

### iOS

The IPA is built with the `production` profile, so it has App Store distribution. It is what TestFlight and the App Store take, and it cannot be sideloaded:

```bash
npx eas-cli submit -p ios --latest            # upload the newest IPA to App Store Connect
npx eas-cli submit -p ios --latest --profile production
```

Public availability on an iPhone therefore goes through TestFlight (internal testers install it immediately; external testers need Apple's review) or the App Store.

To install on a phone without the store, use the `preview` profile: `distribution: internal` produces an ad hoc IPA, installable only on devices whose UDID is registered:

```bash
npx eas-cli device:create -p ios               # register a tester's iPhone, then rebuild
npx eas-cli build -p ios --profile preview
```

One-time setup for iOS builds, per Apple Developer Program account (paid):

1. `npx eas-cli credentials -p ios` in this repository and let EAS create the distribution certificate and provisioning profile for `com.bibleproject.bibleapp`. EAS keeps them on its servers, which is what the CI build uses.
2. For submissions, add an App Store Connect API key the same way (`credentials -p ios` → App Store Connect API key), or run `eas submit` locally with an Apple ID.

The `build-ios` job in `.github/workflows/release.yml` is marked `continue-on-error`, so an unset Apple account never blocks an Android release; the release then carries the APK only. Drop that line once the credentials exist and iOS becomes required.
- Rollback of a bad OTA on `production`: `npx eas-cli update:rollback --branch production --runtime-version <app.json version>`, or republish the previous commit with `eas update --channel production`.

`npm run release [patch|minor|major]` still bumps the version locally and can trigger a build from your machine.
