# BTHS Recording Lab v0.3 — practice player

## Installation
Unzip and upload all files in this package to the root of the existing GitHub Pages repository. Commit the changes and wait for GitHub Pages to finish deploying. Do not alter the working Apps Script launcher. Open the lab through it to use the reference library.

## What to test
1. Load a known reference track from Drive, or choose a local audio file.
2. Check the timeline for embedded markers. WAV RIFF cue/labl and basic MP3 ID3v2.3/v2.4 CHAP markers are supported. Other marker types, including compressed/unsynchronized or extended-header ID3 tags, are not automatically interpreted.
3. If the embedded format is not recognized, import a JSON sidecar through Import markers, or add markers manually. The sample file provided demonstrates a supported format. Marker times are seconds in the ORIGINAL reference audio. Import replaces the current marker set; adding a marker appends. Re-loading audio clears the current marker set and reloads embedded markers.
4. Choose start and end markers or enter seconds. You can click the waveform to set the start, Shift-click to set the end, or press Full piece.
5. Preview at 100%, then at 85%, 75%, or 50%; try looping. Compare actual music for artifacts. Speeds other than 100% use local approximate pitch-preserving WSOLA processing; the first preparation may take a moment. Slow/fast prepared passages must be at most 5 minutes at the adjusted speed. Original-rate playback uses the original decoded buffer without stretching. Precise hardware latency and musical quality are not yet calibrated.
6. Set the original count-in BPM, meter, and count-in. In play-along mode the count-in tempo is multiplied by practice speed. The metronome and solo modes remain unchanged. With recording repeats, the count-in happens once and the passage then repeats continuously for the number of selected passes; recording automatically stops at the end. Total take length must not exceed five minutes.
7. Optionally enter an assignment ID, title and passage label. The filename preview shows the next downloaded WAV name; metadata is snapped when recording begins.
8. Record with headphones, stop or let the passage finish, play the take, and download a WAV. Recordings remain on the device. No automatic Drive submission, Podium connection or student identification.

A real Rehearsal Editor exported file is needed to confirm its exact marker format. For JSON, use an array or an object with markers, with entries like {"label":"Rehearsal A","timeSeconds":12.5}. Some common equivalent field names are accepted. This package has no student data or private audio; upload only application files. Keep recordings and library contents off public GitHub.
