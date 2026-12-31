# Atlas of Necessary Lies

**Experiment 006 · Geometry**

A map makes a promise. Move a fictional island from the equator toward 75° N and choose which promise a flat map should keep. Its companion remains on the equator. They are identical spherical circles, each five degrees in angular radius.

## Model

The spherical Earth has unit radius. With longitude λ and latitude φ in radians, all three projections use x = λ. The vertical coordinates are:
- Mercator: y = asinh(tan φ).
- Lambert cylindrical equal-area (standard parallel equator): y = sin φ.
- Plate carrée: y = φ.

Screen scale is identical across all three, not resized to each bounding box. Graticules stop at ±80°, leaving room for both islands. For infinitesimal displacements, east scale is sec φ and north scale is respectively sec φ, cos φ, and 1. Their product is local area scale. The maximum local angular deformation is 2 asin((a−b)/(a+b)), where a and b are the major and minor local scales. These metrics describe the centre, not the finite island's exact projected size. Circle points are calculated using spherical great-circle destination geometry; neither coastlines nor empirical data are needed.

The choice of three projections illustrates three different compromises, not a ranking of maps or a model of a real ellipsoidal Earth. The map has no real geography, institutional or political boundaries, or navigation claim.

## Run

Open index.html in a modern browser or use the published laboratory link. It is self-contained with local CSS and JavaScript, keyboard-native controls, a text description of the diagram, and no external dependencies or network requests.

From repo root: `node --test experiments/atlas/test.js`.

Nine tests cover equatorial scale, exact 60° Mercator scale, preservation invariants, numerical derivatives, spherical distances, closed finite paths, equal-area polygon convergence, invalid inputs and simulated control interactions. The published GitHub Pages experiment was checked in desktop Chrome: all three projections, 75° preset, keyboard Home on the latitude slider, return to the 60° Mercator default, rendered diagram, changing numeric and accessible descriptions, and navigation to/from the laboratory homepage. All 49 repository tests pass. Narrow-screen browser and actual offline runs were not completed.
