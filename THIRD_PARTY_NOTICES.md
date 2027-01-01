# Third-Party Notices

Schema Diff includes a compact subset adapted from **hyparquet 1.30.0**.
Schema extraction uses the Parquet footer/metadata path. Since v0.8.1, Schema Diff also includes a limited, on-demand row-preview path, activated only when the user opens a preview. The app decodes up to the first 10 rows for display, but reads full compressed Parquet column chunks containing those rows, which may include substantially more source data. No hyparquet package or network resource is loaded at runtime.

- Project: https://github.com/hyparam/hyparquet
- Version: 1.30.0
- Upstream commit: `f01340277ec2d4ad2e96a7629c30d04fb54a9e15`
- License: MIT

<!-- HYPARQUET:LICENSE:BEGIN -->

The MIT License (MIT)

Copyright (c) Hyperparam

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

<!-- HYPARQUET:LICENSE:END -->
