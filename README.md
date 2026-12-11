# libaribromsound

Shared receiver built-in sounds for ARIB BML and HTML5 runtimes. The sound
data originates in web-bml, copyright (c) 2022 otya, under the MIT license.
The source files in `src/sounds` are playable MP3s, inlined during the build.

`playRomSound(id, destination, trackSource)` plays through Web Audio and
returns whether the ID exists. `resolveRomSoundUrl` resolves `romsound://`
URLs to audio data URLs for media-element integrations. Browser audio may
require an `AudioContext` resumed from a user gesture, including on Safari.
