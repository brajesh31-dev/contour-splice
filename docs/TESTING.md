# Verification and deployment

Run npm test at the project root with Node 20+; the model suite uses built-in assertions and no runtime dependency install. The independent exhaustive subset oracle compares all 54 fixture/tolerance/anchor combinations, using separate point-to-segment distance formulas and lexicographic ranking. The tests check known differing method counts, local error bounds, retained anchors, zero-length segment and repeated positions, tolerance monotonicity, immutable undo, validation, static CSP and canonical route. Run node --check on the model, browser adapter and test harness for syntax verification.

Browser QA uses an existing approved Chrome-family executable and test-only pinned playwright@1.62.1. Install the test package in an approved environment with scripts disabled, then set CHROMIUM_PATH to the existing binary and run npm run test:browser. A missing executable fails the test rather than downloading one. The harness starts a loopback static server under /contour-splice/ on an ephemeral port. It tests 1280, 768, 390 and 320 viewport widths in both reduced and standard motion. Actual journeys assert counts 9 vs 8 at tolerance four, pin-induced exact count nine and focus, undo, original overlay, keyboard zero-tolerance state, filtered empty receipt, collinear zero-error result, pinned collinear count, stepped tolerance nine counts six vs four, retained-row count and no document overflow. It simulates local fixture failure, verifies Retry, and checks a real custom 404. Ordinary journeys fail on unexpected page errors.

The pinned Pages workflow requires Node and actual existing-browser checks before uploading only site. Deployment is separate and depends on verification. CodeQL scans JavaScript/TypeScript and Actions in its own pinned workflow. Runtime modules and tests are maintained as natural readable source so analysis can extract them; no minified bundles are used. The Pages artifact excludes dependencies, docs, administrative files, tests and credentials. No active registry, license or release workflow is configured.

Troubleshooting: if the fixture load fails, confirm your HTTP server serves site/scenarios.json, then Retry. If no removed rows appear, the current tolerance and anchors may require every vertex, or the selected view may filter out available records. Choose All vertices. Exact retained count can increase when an anchor is added. The recursive method may use more links and both are valid under the same local bound. This is not map or route accuracy. Clear anchors, switch specimen or adjust tolerance to explore; refresh clears state. No actual geometry file can be uploaded or exported.

## Verified hosted and live evidence

The verified deployed source baseline is commit [9341f388b6b565b42434062c5a2e33034304274a](https://github.com/brajesh31-dev/contour-splice/commit/9341f388b6b565b42434062c5a2e33034304274a). The [Pages verification and deployment run 52302016312](https://github.com/brajesh31-dev/contour-splice/actions/runs/52302016312) and [CodeQL run 52302016253](https://github.com/brajesh31-dev/contour-splice/actions/runs/52302016253) both passed at that source revision. The Pages gate includes the native model suite and real hosted Chrome journeys at its declared widths and motion preferences. These links record actual execution against one revision, not a guarantee for future patches.

The deployed [live preview](https://brajesh31-dev.github.io/contour-splice/) received ten direct resource checks against the expected bytes, with ten matches. An unknown route returned HTTP 404. In addition to the hosted test gate, actual live controls were exercised on the fictional Ribbon stroke at tolerance four:

| Live observation or interaction | Observed result |
| --- | --- |
| Original input | 13 vertices |
| Recursive split | 9 retained vertices |
| Exact min-link | 8 retained vertices |
| Maximum assigned-vertex error display | 3.536 drawing units |
| Switch displayed method to Exact min-link | SVG and receipt show 8 retained vertices |
| Pin Vertex 2, original coordinate (12, 40) | Exact result retains 9 vertices; 1 interior pin |
| Undo anchor operation | Exact result returns to 8 retained vertices; 0 interior pins |

These observations confirm that the live SVG and receipt reflect changes to method and required anchors, rather than simply presenting static images. The specifically exercised pin is Vertex 2 (one-based UI label; zero-based model index 1). This is an additional direct interaction on the live deployment, distinct from the pin used by the hosted browser fixture.

The local eight-test suite independently established the minimum-link subsequence for 54 fixture/tolerance/anchor combinations and checked the stated error bounds. Hosted and direct live results complement those model assertions. They do not establish actual geographic accuracy, physical route length, topology preservation, generalized production GIS performance, comprehensive accessibility certification or security guarantees. The inputs and results remain wholly fictional planar data.
