# BTHS Rehearsal Map Editor v1.0

## Install without changing the Recording Lab
Extract the ZIP, then upload the entire folder named **rehearsal-editor** into the existing GitHub repository root. Keep this folder separate from the top-level Recording Lab files. Commit and wait for GitHub Pages to publish.

Direct URL: https://mrwithersmusic.github.io/bths-recording-studio/rehearsal-editor/

For local audio, use Choose audio. For existing Drive audio, optionally replace the Index.html file of the PRIVATE, owner-only Drive Launcher Apps Script project with the separately provided BTHS_Launcher_Index.html. Do not change Code.gs. Edit the existing deployment to use a new version, keeping access Only myself. Open its URL and choose Open Rehearsal Map Editor. Close any previously launched Recording Lab/editor before opening another. Keep the launcher open. The original Recording Lab button and read-only audio API are preserved.

## Exultia pilot
1. Load Exultia from Drive through the optional launcher or choose the same audio from your device.
2. Play the reference, jump around on the waveform, zoom to a 20s or 8s view, and pause or nudge to the correct location.
3. Press R to create a rehearsal marker at the current playback time. Press M for a measure anchor. Select Edit and set the correct label, measure number and timestamp, then Save marker. You can add while the track is playing.
4. Use T for tempo, G for meter, N for notes, P for named passages. These create a marker at the playhead; edit and save its details. Space plays or pauses when not editing a field, Left/Right nudges by 0.25 seconds, Shift + left/right nudges by 2 seconds.
5. For intermediate barlines, add at least two confirmed measure anchors with exact measure numbers and timestamps. Select them in Estimate measures and generate estimates. Existing confirmed anchors within that range are honored and conflicting anchors are rejected. Tempo and meter are stored as metadata but are not used to infer beat grids yet. Generated positions are linear estimates between manual anchors; check and correct them against the music, then uncheck Estimated to confirm an individual marker.
6. Download map JSON. For an audio file Exultia.mp3 the output is Exultia.json. Upload the JSON beside the audio in the same Drive ensemble folder (manually for this pilot).
7. In Recording Lab v0.3, load Exultia, and use Import markers to select the downloaded JSON. Its markers use timeSeconds and label, supported by the existing Recording Lab. Automatic JSON retrieval from Drive will come next.

The editor uses native browser playback-rate pitch preservation as an alternative to the Recording Lab's current custom engine. Listen for artifacts at different speeds; this editor does not change the Recording Lab's current audio engine.

Drafts are autosaved in this browser keyed by audio file name and duration. Re-open the same recording to restore the draft; download JSON for durable backups. Use Import map after loading the matching audio, and Undo to revert an import. No data is saved to Drive automatically, and no private audio or folder ID is included in the public code. The editor's GitHub page is public application code — the Drive connection remains owner-only during the pilot.

JSON schema v1: top-level schema, schemaVersion, title, ensemble, source {fileName,durationSeconds}, markers [{id,kind,label,timeSeconds,measure,estimated,notes,tempoBpm?,numerator?,denominator?,endTimeSeconds?}]. Times always refer to original recording seconds, independent of practice speed.
