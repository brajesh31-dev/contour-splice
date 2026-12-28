# Single-stroke simplification model

A stroke consists of between two and forty ordered points, each a pair of integer coordinates between zero and one hundred. Positions are distinct identifiers even if their coordinate pairs are equal. The drawing coordinate system is unitless, with x increasing rightwards and y upwards. The SVG proof converts y for the browser's top-down screen coordinates; the geometric model continues to use the original coordinate values.

Tolerance is a finite number from zero to twenty drawing units. The UI uses integer steps. Endpoints are required anchors automatically. Interior anchors are distinct valid positions and must appear in any simplified subsequence. A returned sequence begins at index zero, ends at the final index, and contains strictly increasing original indexes. The method may not invent new points or reorder a stroke.

## Segment deviation

For original point P and candidate segment A to B, define vector U = B − A, V = P − A. If U has nonzero squared length, compute projection fraction t = (V·U)/(U·U), constrained to the closed interval [0,1]. Compare P to A + tU using the squared Euclidean distance. Clamping matters: an original point outside the projected endpoint range measures distance to the nearest segment endpoint, not to an infinite line. For a degenerate A=B segment use t=0, measuring distance to the coincident point.

A candidate shortcut from original position i to j is feasible if every original position strictly between i and j has squared distance to segment i–j at most tolerance squared, plus a tiny numerical comparison allowance of 1e−9 squared units. The tolerance is a bound on these discrete, assigned original-vertex deviations. It does not measure all points along curves, nearest distances to an arbitrary simplification segment, reverse deviation, continuous Hausdorff distance or topology. The model does not preserve area, crossings, shared boundaries, polygons or external connectivity. There is only one fictional open stroke.

## Recursive split

Split the stroke into intervals between consecutive required anchors. Start with an interval's endpoints. Find the farthest original intermediate vertex from their segment; if the maximum exceeds the allowed tolerance, retain that vertex and recurse on the left and right intervals. If several positions exactly tie for greatest squared deviation, the earliest encountered position is retained. Otherwise keep only the interval endpoints. Continue until each final interval is feasible. This resembles the familiar farthest-point family of polyline simplification algorithms, but this implementation is independently written for its specific discrete predicate.

Recursive split is not guaranteed to minimize the number of retained positions. It chooses a farthest vertex to resolve the current violating interval; a different feasible sequence of shortcuts can sometimes use fewer links. The visual comparison is meant to make that distinction explicit.

## Exact minimum-link subsequence

Think of each original position as a vertex in an acyclic graph ordered by its index. A directed edge i→j exists if i<j, the candidate segment satisfies the deviation predicate, and it skips no required anchor. There is always an adjacent edge, because there are no intervening original points. Thus a complete feasible path exists for every valid stroke and pin set.

A backwards dynamic program stores the minimum number of edges needed to reach the last position. Let cost[last]=0. For each preceding position i, examine j from i+1 up to the next required anchor, and set cost[i] to the minimum of 1+cost[j] over feasible edges. Record the best successor. Process indexes backwards, so all successor costs have already been computed. Follow successors from index zero to construct the retained path. A strict better-cost update while scanning j increasingly gives a deterministic smallest successor among equal costs, resulting in the lexicographically smallest index sequence among minimum-link solutions.

Optimality follows from the acyclic structure and the fact that any valid retained subsequence corresponds to exactly one path of feasible edges. No path skipping an anchor is eligible. The dynamic program considers all eligible successor edges, then minimizes total links. The algorithm is exact only for this declared discrete input-subsequence criterion; it is not a global generalizer or topology-safe production GIS algorithm. The worst-case nested distance checks are cubic in the small point count; the fixed maximum of forty keeps the local exercise bounded.

## Error receipt and example

For every consecutive retained pair, assign each intervening original position to that corresponding segment and compute the Euclidean deviation. Retained positions receive zero. The maximum of these values is displayed with the total retained polyline length. Length is the sum of distances between consecutive retained endpoints, in drawing units; it is a mathematical number for this invented stroke, not physical route length. Display values are rounded to three decimals, while comparisons use the original numeric calculation.

Ribbon at tolerance four retains nine recursive or eight exact positions; the exact list is [0,2,3,4,7,8,9,12]. Both maximum errors are approximately 3.535534. Pin index six and the exact list includes it, with nine retained. The optional requirement changes the optimization problem. Ruler specimen is collinear and has distinct repeated positions, so it can be reduced to endpoints at tolerance zero. Pin two repeated coordinate positions and both appear separately in the result.

## Independent tests

The oracle enumerates every subset of interior positions for each tiny fixture, always including endpoints. It independently calculates segment deviation using a cross-product formula for interior projections and direct endpoint distance outside the segment. It rejects anchor violations or excessive local deviation, then compares all feasible subsets by retained count and lexicographic order. This is independent of the production dynamic program and clamped projection implementation. The tests cover 54 combinations of three fixtures, six tolerances and three anchor sets. They also check both algorithms' error bound and anchor retention, known differing results, zero-length segment distance, collinear repeated positions, exact optimum monotonicity as tolerance increases, immutable undo and invalid input rejection. These are synthetic geometry checks, not a real map accuracy assessment.
