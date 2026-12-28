# Contour Splice

![Original planar stroke drawing instrument](site/splice.svg)

**A drawing-line reduction workbench.** Explore one invented open planar stroke, compare two exact implementations under the same local error rule, and pin vertices that must remain. A layered vector proof and text receipt expose what each method retained and what it removed.

This is a deliberately limited mathematical teaching tool. It does not use real geography, maps, navigation, geographic coordinates, real route planning, vector tiles, multiple-feature topology or a practical surveying guarantee.

## Run locally

The static browser runtime has no dependency, account or external data service. Node 20+ is needed for testing. Serve the local site via HTTP.

```sh
npm test
python3 -m http.server 8080 --directory site
```

Open http://localhost:8080/. Direct file opening is not supported because the fictional fixture catalogue is loaded by HTTP. Browser QA uses an approved existing Chrome-family executable and pinned test-only Playwright; see [testing](docs/TESTING.md).

## Read a drawing proof

1. Choose Ribbon stroke, Stepped ink line or Ruler specimen; every coordinate is invented, on a fixed planar grid from zero to one hundred.
2. Adjust the native tolerance slider between zero and twenty drawing units. This is an allowed maximum assigned-segment error, not a map scale or measurement of a physical site.
3. Compare Recursive split and Exact min-link. Both retain only positions from the original stroke, preserve endpoints, and check original intermediate positions against the straight segment spanning them.
4. Choose a displayed method. The dashed line is the original stroke, the solid line is the chosen simplification, rings denote retained positions and squares identify pinned interior vertices. Toggle the dashed original on or off.
5. Pin any interior vertex with its native checkbox. The two methods immediately recompute, respecting every required anchor. Undo restores the prior anchor set; Clear anchors removes interior requirements. Switching stroke clears anchors and receipt filters but keeps the current tolerance and method.
6. Inspect the textual receipt by filtering retained or removed positions. The original coordinates and assigned-segment error are shown for each vertex; retained vertices have zero error. The filter changes only the view.

### A visible algorithm difference

Ribbon stroke has thirteen positions. At tolerance four, recursive split retains nine, while exact min-link retains eight, both with maximum assigned error about 3.536 units. Pin vertex seven (zero-based index six): the exact result now retains nine, and the pinned square appears. Stepped ink at tolerance nine yields six recursive and four exact retained positions. With Ruler specimen at zero tolerance, two endpoints suffice because its points lie on the same straight segment; repeated positions remain distinct identifiers and can be pinned separately.

The exact method minimizes links among feasible original-vertex subsequences under the stated error and pin constraints. It does not minimize general Hausdorff distance, preserve multiple lines or polygon topology, or guarantee that bends correspond to real features.

## Architecture

```text
invented points + tolerance + anchors
                 |
       point-to-segment distance
          /                 \
recursive farthest split     exact min-link DP
          \                 /
           retained subsequence
                 |
       SVG proof + error receipt
```

The pure geometry model is independent of the browser. [Model documentation](docs/MODEL.md) explains clamped projection, degenerate segments, dynamic programming, deterministic tie-break and the independent exhaustive oracle.

## Conceptual inspiration

The official [ECMWF Code4Earth 2026 Challenge 12](https://github.com/ECMWFCode4Earth/Challenges_2026/issues/7) describes a more ambitious topology-safe geometry simplification problem. [IIT Bombay FOSSEE Geospatial Mapathon](https://geospatial.fossee.in/mapathon) provides broad context for developing useful mapping tools. This independent local toy examines one narrow mathematical idea from that broader field. It does not implement the challenge's Python interface, shared-boundary topology or vector-tile workflow and does not claim participation, eligibility, endorsement or challenge compliance. All fixture coordinates, SVG artwork and code are original. No participant data or external geospatial assets are included. See [provenance](docs/PROVENANCE.md).

## Verified deployment evidence

The [live Contour Splice source preview](https://brajesh31-dev.github.io/contour-splice/) was verified at commit [9341f38](https://github.com/brajesh31-dev/contour-splice/commit/9341f388b6b565b42434062c5a2e33034304274a). The [Pages functional and deployment run](https://github.com/brajesh31-dev/contour-splice/actions/runs/52302016312) and [CodeQL run](https://github.com/brajesh31-dev/contour-splice/actions/runs/52302016253) both passed. Ten direct live resource checks matched expected bytes; an unknown route returned HTTP 404.

Actual live interactions on Ribbon stroke at tolerance four confirmed thirteen original vertices, nine recursive retained and eight exact retained, with maximum assigned error displayed as 3.536 units. Switching to Exact min-link updated the SVG and receipt to eight retained vertices. Pinning Vertex 2 (12, 40) required nine exact retained vertices with one interior pin; Undo restored eight retained and zero interior pins. These are observed results for invented planar data, not a geographic or topology-preservation claim. See [hosted and live verification evidence](docs/TESTING.md#verified-hosted-and-live-evidence).

## Documentation

- [Exact local error and algorithm model](docs/MODEL.md)
- [Original data and reference context](docs/PROVENANCE.md)
- [Accessibility](docs/ACCESSIBILITY.md)
- [Testing and deployment](docs/TESTING.md)
- [Security and privacy](SECURITY.md)
- [Contributing](CONTRIBUTING.md)
- [Support](SUPPORT.md)
- [Rights notice](NOTICE.md)

No uploads, personal data, storage, accounts, external API or submission. Refresh clears editing state. The source preview contains no active package or release publication workflow and conveys no separate reuse license.
