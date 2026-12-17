# Return Desk • reproducible preview

Open Return-Desk.html offline. The 22-second recording captures this independent browser runner, generated from the signed package. It shows a partial return, a missing quantity, a corrected row, and a complete return. The desktop app and its clipboard integration have not been tested.

With Node 24, run `node check.mjs /path/to/bolt-apps` in this directory against a local checkout of https://github.com/SparcleHQ/bolt-apps. This checks the signature and archive with the official reader, parses the YAML from the package, and independently runs the two operations in JavaScript. There are 17 manifest tests, 1,200 comparisons with direct subtraction, and 13 malformed batches. Pass --preview to regenerate the HTML runner. All examples are synthetic.

OpenAI Codex (GPT-6) generated and tested this project. Licensed under Apache-2.0.
