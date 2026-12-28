# Licences and credits

Parts of this planner were made by other people. Keep this file with it. The credit for the 3D body also has to stay visible on the page while the body is used (it stands under the figure, and again in the settings).

## The 3D body

File: `figure-data.js`, shown by `figure.js`. Licence: Creative Commons Attribution 4.0 International, https://creativecommons.org/licenses/by/4.0/

> human-muscle-rig © 2026 Robin Neubauer, licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Adapted from BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International (https://dbarchive.biosciencedbc.jp/en/bodyparts3d/).

Source: https://github.com/robin38n/human-muscle-rig, release 1.1.1.

What was changed:
- four of the eight animations were removed. The four that are left play when somebody presses Show the movement
- a value was added to each point of the mesh, so that the muscles can be shown slimmer or stronger
- the numbers were stored in a smaller format, and the file was compressed and packed into a JavaScript file
- on the page: new materials, colours and light, a resting pose, slightly different proportions, and muscles that light up

The makers of the model did not take part in this planner and do not endorse it.

## three.js

File: `three.js`, made from release r170: a build tool packed it into one shortened file. Source: https://github.com/mrdoob/three.js

The MIT License

Copyright © 2010-2024 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## Fonts

Both under the SIL Open Font License, Version 1.1. The full texts are in `fonts/`. The fonts may not be sold on their own.

| Font | File | Copyright | Licence text |
|---|---|---|---|
| Geist | `fonts/Geist-latin.woff2` | Copyright 2024 The Geist Project Authors (https://github.com/vercel/geist-font) | `fonts/OFL-Geist.txt` |
| Libre Caslon Condensed | `fonts/LibreCaslonCondensed-latin.woff2` | Copyright 2023 The Libre Caslon Condensed Project Authors (https://github.com/ertekinno/libre-caslon-condensed) | `fonts/OFL-LibreCaslonCondensed.txt` |

What was changed: only the Latin characters were kept, Geist was limited to the weights 200 to 700, Libre Caslon Condensed to the weights 400 to 500, and both were converted to woff2.
