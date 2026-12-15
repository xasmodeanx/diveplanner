# How the cove is drawn

The shoreline comes from a survey. The truck, trailer, road, vehicles, rocks, vegetation, animals, divers and swim are illustrative. The mapped rise and the diver account make this a useful place to show the wreck. They do not establish a surveyed position. The scene provides no waypoints or current water reading.

## Sources and reproduction

- The Bureau of Reclamation [2023 Pueblo Reservoir topobathymetric survey](https://data.usbr.gov/catalog/4596/item/133939) supplies the five-foot DEM. Its [survey report](https://data.usbr.gov/catalog/4596/item/133865) explains the transformation from NAD83/NAVD88 to project NAD27/NGVD 29. Use the project raster directly. Applying the reported 2.73 ft vertical offset to this raster a second time would move the entire shoreline.
- The opening example uses 4,857.83 ft NGVD 29 for November 11, 2026 from [USGS station 07099350](https://waterdata.usgs.gov/monitoring-location/USGS-07099350/). It is a provisional historical reference. No network request, live condition or depth correction is implied. The 4,845–4,870 ft controls are a display range. Two decimals allow an exact reset to the example and imply no such terrain precision.
- The creator used Garmin web maps, fishing charts and repeated dives for the original scene. No chart edition has been identified. The shoreline varies with pool elevation, so matching two aerial images by waterline alone would be unreliable. Local observations support the inverted pickup, a shoreward nose and a likely folded trailer. The model makes one choice of heading and trailer geometry. The trailer type, hitch, history, impact and any subsequent slide remain unknown.

Use the extracted project GeoTIFF from archive SHA-256 `72343da95f8a63f99de1d1b3acf5a4c75726e798f76eae144fdcefad8ea3c9a2`. Run the following with Python and Pillow 12.1 or newer. The application needs neither dependency.

```sh
check=$(mktemp)
python3 tools/extract_grid.py /path/to/project-dem.tif > "$check"
cmp "$check" src/grid.js
```

The crop starts at zero-based column 10061 and row 5028. There are 145 columns and 109 rows, spanning 720 by 540 feet between sample centers. The local origin was chosen by aligning surrounding submerged relief with survey pass data. This registration lacks independent ground control. Changing the raster, datum, rotation, cell center convention or offset reopens V21 and V25. The product ships the cropped grid only.

## Display geometry

- One world unit is a foot on all axes. Local x increases east, y up from 4,800 ft NGVD 29, z south. The first sample is at approximately (−400.578, −277.385) in x,z. A row-major signed little-endian 16-bit value gives hundredths of a foot above the origin. Rounding contributes up to 0.005 ft independent of measurement error. The loader checks the edition and dimensions. The domain test pins the decoded SHA-256.
- [Terrain](../src/terrain.js) samples the data bilinearly onto a 2.5 ft display mesh. The visible surface interpolates triangles along the same diagonal used by the contact test. Densification adds no survey detail. Ten-foot lines are elevations. Water intersects the mesh at the selected level. Colors and haze are artistic.
- Two crossing passes show local relief, but a five-foot sample cannot identify an object, its exact highest point or the bumper. The reconstruction uses the second candidate identified with the creator. With the vehicle visible, a quadratic approximation to the underlying slope replaces the center within 12 ft, blending back to the source at 21 ft. Its center gradient implies about 37 degrees. This avoids adding the vehicle twice if it caused the rise. Disable **Wreck reconstruction** to restore the survey heights and remove the vehicle, shadow and pin.
- [Wreck](../src/wreck.js) transforms all model vertices, seats the lowest contact with 0.04 ft display clearance and leaves the geometry fixed as the water moves. The highest vertex is about 4,815.31 ft in this model, roughly 42.52 ft below the example waterline. That is about 2.5 ft shallower than the reported highest point of 45 feet of fresh water. A pressure-derived observation and a geometric subtraction have different uncertainties. The location and attitude were not adjusted to force agreement. Earlier models allowed partial embedding and produced different depths.
- A later field fix tied to the object, an observation at a known point on it, and a simultaneous water reference could refine the model. Until then keep these numbers out of planning, directions, emergency decisions and promises to guests.
