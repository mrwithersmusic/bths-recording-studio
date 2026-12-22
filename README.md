# BTHS Recording Lab

Standalone browser recording prototype exported from the original Recording Lab site.

## Deploy on GitHub Pages

1. Create a GitHub repository (or use a dedicated existing one).
2. Upload the **contents** of this package to the repository root, not the ZIP itself.
3. Commit the files to the main branch.
4. In Settings > Pages, choose Deploy from a branch, main, and / (root); click Save.
5. Open the HTTPS URL shown by GitHub after publishing. Allow microphone access.

The site supports solo recording, metronome count-in, loading a local audio file for play-along, reviewing multiple takes, and downloading WAV audio. Headphones are recommended to avoid recording the accompaniment through the microphone.

No backend, dependencies, student accounts, library connection, or upload endpoint is included. Reference audio is loaded locally from the user's device. Recordings stay in memory until the page closes; download any take you need. Test with non-student audio first. Browser and device timing and sound quality still require testing.

Only application code is intended for public hosting. Never commit student data, recordings, credentials, or private reference tracks.
