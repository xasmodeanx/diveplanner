# How the cove is drawn

The shoreline comes from a survey. The road and parking apron follow aerial imagery. The truck, trailer, loose tire, parked vehicles, rocks, vegetation, animals, divers and swim are illustrative. The mapped rise and the diver account make this a useful place to show the wreck. They do not establish a surveyed position. The scene provides no waypoints or current water reading.

## RC1 measurement boundary

The detailed grid supports straight spans and endpoint estimates. A guide can choose to copy one estimated bed depth to a draft. When the reconstructed wreck patch is active, the transfer excludes the patch and its boundary triangles. Water-level changes retire old picks. A map reading supplies neither a maximum along a path nor clearance. See [JB-116 and JB-117](engineering/REQUIREMENTS.md).

## Sources and reproduction

- The Bureau of Reclamation [2023 Pueblo Reservoir topobathymetric survey](https://data.usbr.gov/catalog/4596/item/133939) supplies the five-foot DEM. Its [survey report](https://data.usbr.gov/catalog/4596/item/133865) explains the transformation from NAD83/NAVD88 to project NAD27/NGVD 29. Use the project raster directly. Applying the reported 2.73 ft vertical offset to this raster a second time would move the entire shoreline.
- The opening example uses 4,857.83 ft NGVD 29 for November 11, 2026 from [USGS station 07099350](https://waterdata.usgs.gov/monitoring-location/USGS-07099350/). It is a provisional historical reference. No network request, live condition or depth correction is implied. The 4,845–4,870 ft controls are a display range. Two decimals allow an exact reset to the example and imply no such terrain precision.
- The creator used Garmin web maps, fishing charts and repeated dives for the original scene. No chart edition has been identified. The shoreline varies with pool elevation, so matching two aerial images by waterline alone would be unreliable. Local observations support the inverted pickup, a shoreward nose and a likely folded trailer. The model makes one choice of heading and trailer geometry. The trailer type, hitch, history, impact and any subsequent slide remain unknown.

Use the extracted project GeoTIFF from archive SHA-256 `72343da95f8a63f99de1d1b3acf5a4c75726e798f76eae144fdcefad8ea3c9a2`. Run the following with Python and Pillow 12.1 or newer. The application needs neither dependency.

```sh
check=$(mktemp)
python3 tools/extract_grid.py /path/to/project-dem.tif > "$check"
cmp "$check" src/grid.js
python3 tools/extract_grid.py /path/to/project-dem.tif --basin > "$check"
cmp "$check" src/basin.js
```

The crop starts at zero-based column 9989 and row 4956. There are 221 columns and 185 rows, spanning 1,100 by 920 feet between sample centers. The local origin was chosen by aligning surrounding submerged relief with survey pass data. This registration lacks independent ground control. Changing the raster, datum, rotation, cell center convention or offset reopens V21 and V25. The product ships the two compact survey crops.

### Surrounding terrain

The outer crop starts at column 9529 and row 4656 of the same DEM. Every fourth sample gives 286 × 222 heights spaced 20 ft apart across 5,700 × 4,420 ft. The 2,632 points shared with the detailed grid have the same heights. About counts 40,885 detailed positions plus 63,492 outer positions minus 2,632 shared positions. The 101,745 distinct elevation points include land and lakebed. This count excludes interpolated vertices. The mesh uses the original cove vertices at the join. Water and curtains extend to the new perimeter. The opening and overview cameras check their corners against the outer bounds. Panning and zooming can still reveal the limits. Measurements and the small atlas retain the detailed cove extent.

## Fixed landmarks and changing shore

The old preview draped a straight road on the correct terrain at an arbitrary location. That can look convincing and still put the cars on the wrong side of the cove. The detailed crop extends 360 ft farther north and west. It retains every sample of the original cove and covers the curve and bays on North Picnic Road.

The reference is the [USGS NAIP Plus aerial](https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPPlus/ImageServer). The [main crop](https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPPlus/ImageServer/exportImage?bbox=-11661716.1172,4617622.0283,-11661410.3691,4617897.2016&amp;bboxSR=3857&amp;imageSR=3857&amp;size=960,864&amp;format=jpg&amp;f=image) is 960 × 864 pixels in Web Mercator. The [road continuation](https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPPlus/ImageServer/exportImage?bbox=-11661792.5542,4617805.4772,-11661547.9557,4617965.9949&amp;bboxSR=3857&amp;imageSR=3857&amp;size=768,504&amp;format=jpg&amp;f=image) uses the same pixel scale with its origin 240 pixels left and 216 above. The images can change when the service updates. The original JPEG digests were `ff63b7c08f2389cab718d0f61513f2c52b5a7e5c692b5c0dd8700efe36d2d753` and `6ee24d88f1f07a7b694f7d852df161bcc87b0769dbf0d9c0f1f008c783807055`. The app carries the traces only.

The [loop aerial](https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPPlus/ImageServer/exportImage?bbox=-11662416.78992,4617483.16772,-11660983.59572,4618597.87432&bboxSR=3857&imageSR=3857&size=1800,1400&format=jpg&f=image) uses an 1800 × 1400 frame. Convert its pixel coordinates to the main crop with (2.5u − 2200, 2.5v − 2200). The [west bend detail](https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPPlus/ImageServer/exportImage?bbox=-11662053.714056,4617870.130154001,-11661926.319016,4617997.525194&bboxSR=3857&imageSR=3857&size=800,800&format=jpg&f=image) uses an 800 × 800 frame with (u/2 − 1060, v/2 − 315). Their JPEG SHA-256 digests are d29b9544b59705785ecc796465d29ad6f6c8e5b6d36b2697e0b2cda27422a922 and f2b6cd51cb8c75c4b104316199084ac51481d08763bab6b13931c99659330c4c. The reported restroom matches a small roof near (274, 412) on the lake side of the west bend. Placement is approximate. The building exterior is illustrative. These images cannot establish opening hours or current access.

The main crop corners were transformed from Web Mercator through geographic coordinates into NAD83 Colorado South feet. The local origin corresponds to projected east 3,213,367.352 and north 1,584,808.350. [Geography](../src/geography.js) interpolates the two local axis vectors from the top left. It accounts for the small difference between geographic and grid north. Ignore sub-foot digits as evidence of field accuracy. The original wreck estimate defined this origin and cannot serve as independent validation of a wreck.

- The road follows traced bends. The parking label and return view use the same center as the modeled apron. The original parking pin projects onto its eastern portion, about 38 ft from that center. The loop has textured pavement and dusty shoulders. Parking stripes, widths and vehicles are approximate. The thin tan lines show visible trail segments only. Gaps remain where a continuous path was unclear.
- The inlet marker follows the northernmost water crossing on connected survey columns within the inlet. It can move sideways in five-foot increments. At the November example, the bays center is about 198 ft west and 269 ft north of the modeled head of the inlet. The older entry reference is about 76 ft from that simulated shoreline point. Neither is a prescribed entry. At the reference level, the cliff marker identifies the dry high ground above the eastern wall, west of the proposed wreck.
- The photograph's pool level and date are unconfirmed. An illustrative 4,864.75 ft comparison minimized disagreement with a simple water mask across selected parts of the photo in quarter-foot trials. The modeled inlet head still differs from the visible notch by roughly 40 ft at that setting. Image registration, survey resolution, changes to the site and the choice of shoreline can all affect the comparison. Keep the default November example independent of the photo.
- The compass follows the view. Selecting it frames the pullout and cove with geographic north up. It does not read device sensors or give magnetic bearings. Manual and simulated checks cannot establish a walking route, current access or a dive heading.

## Display geometry

- One world unit is a foot on all axes. Local x increases east, y up from 4,800 ft NGVD 29, z south. The first sample is at approximately (−760.578, −637.385) in x,z. A row-major signed little-endian 16-bit value gives hundredths of a foot above the origin. Rounding contributes up to 0.005 ft independent of measurement error. The loader checks the edition and dimensions. The domain test pins the decoded SHA-256.
- [Terrain](../src/terrain.js) samples the inner grid bilinearly onto a 2.5 ft display mesh. The visible surface interpolates triangles along the same diagonal used by the contact test. Densification adds no survey detail. Ten-foot lines are elevations. Water intersects the mesh at the selected level. Colors and haze are artistic.
- Two crossing passes show local relief, but a five-foot sample cannot identify an object, its exact highest point or the bumper. The reconstruction uses the second candidate identified with the creator. With the vehicle visible, a quadratic approximation to the underlying slope replaces the center within 12 ft, blending back to the source at 21 ft. Its center gradient implies about 37 degrees. This avoids adding the vehicle twice if it caused the rise. Disable **Wreck reconstruction** to restore the survey heights and remove the vehicle, shadow and pin.
- [Wreck](../src/wreck.js) transforms all model vertices, seats the lowest contact with 0.04 ft display clearance and leaves the geometry fixed as the water moves. The highest vertex is about 4,815.31 ft in this model, roughly 42.52 ft below the example waterline. The example waterline belongs to a different date from the encounter. A recalled reading near 45 ft and wrist depths near a vehicle do not locate its highest vertex. A pressure-derived observation and a geometric subtraction have different uncertainties. The location and attitude were not adjusted to force agreement. Earlier models allowed partial embedding and produced different depths.
- A later field fix tied to the object, an observation at a known point on it, and a simultaneous water reference could refine the model. Until then keep these numbers out of planning, directions, emergency decisions and promises to guests.

## Environmental illustration

The pale rock layers, damp margin, junipers, grasses, boulders and fish suggest the landscape. Their pattern, abundance and dimensions are artistic choices. Broken rock bands are surface shading. The continuous contours still mark ten feet of elevation. The dry plants use fixed world coordinates in feet and leave space for the road, bays and visible paths. Only the boats and boulders retain the original miniature scale in the scenery module.

Clear water opens the guide. Lake water adds green haze and suspended particles in submerged close views. Cutaway removes the surface sheet and moving sunlight pattern. Particles follow the selected surface, including when the camera rises above it. The lighting, suspended material and rust are illustrative. They provide no visibility estimate, wreck dating or additional evidence about the wreck’s position. Night uses the simulated beam. Turning off ambient motion returns the scene to a repeatable still pose without changing the swim cursor.
