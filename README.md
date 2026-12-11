# AdultStream Android Starter

This is a starter project for an Android-installable adult-video discovery app.

## What is included
- Dark mobile-first search interface
- Provider selection controls
- Search filters (duration, quality, sort, category)
- Local favourites and watch history (browser storage)
- Provider adapter architecture
- GitHub Actions workflow to build an Android APK using Capacitor

## Important: provider integrations are not activated
The app deliberately does not scrape XVideos, xHamster, Lesbify, iPorn, or other websites.
A provider must have an authorised API, approved embed/player, or documented linking method.
The starter currently displays a clear setup message until an authorised provider adapter is configured.
Do not paste private API keys into client-side JavaScript. Use a backend proxy for secret credentials.

## Build
1. Create a GitHub repository and upload the contents of this ZIP to its root.
2. In GitHub, open **Actions** and enable workflows.
3. Run **Build AdultStream Android APK** (or push to `main`).
4. Download the APK from the workflow's Artifacts section.

The workflow installs Node, Java and Android tooling, builds the web app, adds the Android platform with Capacitor, and assembles a debug APK.

## Configure a provider
See `src/providers/README.md` and `src/providers/providers.js`.
Only configure APIs and playback URLs that the provider explicitly permits.
