# Third-party and attribution notices

This is an independent, unofficial community project. It is not published, endorsed, sponsored or maintained by DeepSeek or by the maintainers of DeepSeek Harness or DeepSeek Harness Desktop. The names of those projects are used only to identify compatibility and the origin of source strings.

## DeepSeek Harness source strings and locale identifiers

The English source strings, keys and namespace names in `data/core/en-tr.jsonl` were collected from the interface dictionaries shipped with `@deepseek-ai/dsh` and its first-party client locale packages, version `0.4.0-alpha.1`. The upstream DeepSeek Harness project is licensed under the MIT License. Its original notice is reproduced byte for byte in [`licenses/DeepSeek-DSH-MIT.txt`](licenses/DeepSeek-DSH-MIT.txt), including the upstream copyright line:

> Copyright (c) 2026 DeepSeek

That upstream notice concerns the upstream material. It does not state that DeepSeek authored, approved or endorses the Turkish translations or this package. The project's own proposed MIT license is in [`LICENSE`](LICENSE) and uses the generic attribution `dsh-locale-tr-community contributors`.

## Turkish translations and original project work

The Turkish target strings are proposed community translations drafted with AI assistance from the English source material. They have not undergone comprehensive native-speaker editorial review. Contributors retain responsibility to submit only material they may license. The proposed license for the project's own code, documentation, artwork and Turkish contributions is MIT, subject to the project owner's approval before public release.

## Scope of included material

This package contains only the sanitized core translation memory described above. It does not include dictionaries from third-party plugins, Extension Dock material, collected raw application data, logs, screenshots, user profiles, credentials or earlier native binary patches. No third-party translation license is claimed to cover those excluded materials. The icon and the original registration/build code were authored for this project; they are not copied from the upstream application artwork.

## Runtime dependencies

The distributed browser bundle has no runtime dependencies on third-party libraries and imports no modules from the host beyond being invoked with a plugin context. The build, tests and packaging use Node.js built-in modules only. Node.js and DeepSeek Harness are not redistributed by this package.
