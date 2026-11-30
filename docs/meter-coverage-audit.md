# West Village and Chelsea coverage audit

The screenshot includes the area around Sixth Avenue and West 14 Street. The exact camera center, radius, and selected time were unavailable. For comparison, the audit uses a nearby reproducible center of `-73.9975, 40.7379`, a 500 m radius, and Monday, November 30, 2026 at 10:43 AM New York time.

The November 27 snapshot and the live NYC DOT meter response both contained **121 records** within the circle. Their meter geometry, zone, block side, street names, vehicle type, and schedule fields used by the app matched exactly. The app's schedule evaluator reported 43 paid, 3 with no scheduled payment, and 75 flagged to avoid. With the avoid filter on, only 46 records are drawn. A 360 px Chrome test verifies that the shortcut reveals the existing 75 lines and can hide them again.

## Two different gaps

- **West 15 Street, Sixth to Seventh avenues** has city meter records on both sides, zones 103255 and 103443. Both are commercial-only during the sample time. The hide filter explains their absence in the comparable view. Current DOT sign orders on this block include locator signs for both zones and separate loading and street-cleaning signs. Check arrows and locations before applying a sign to a particular curb length.
- **West 13 Street, Sixth to Seventh avenues** had no meter record on either side in the sampled source inventory. The city's current sign orders list daytime no parking on the north side and no-stopping restrictions among the south-side records. The meter layer leaves this block unmarked. No sign extents or physical signs were verified.

Other potential gaps include the selected search radius and segments excluded by the source. Avoid extending a city meter line to a corner or inferring legal parking from empty geometry. [NYC meter blockfaces](https://data.cityofnewyork.us/d/e7yp-wx55) · [NYC parking signs](https://data.cityofnewyork.us/d/nfid-uabd) · [NYC DOT parking rules](https://www.nyc.gov/html/dot/html/motorist/parking-regulations.shtml)

## Reproduce the data comparison

Query the official `e7yp-wx55` JSON resource with a bounding polygon that encloses the entire 500 m circle. The audit uses west −74.007, south 40.730, east −73.988, north 40.745. Use `intersects(the_geom, ...)` and include all intersecting records. Paginate a capped response before comparing. Then run:

```sh
node scripts/check-meter-coverage.mjs data/meters.json LIVE_METERS.json -73.9975 40.7379 500 2026-11-30T10:43
```

For companion signs, query current Manhattan records in `nfid-uabd` on West 13 and West 15 Streets, normalize repeated spaces in street names, and check both cross streets. The sign dataset calls Avenue of the Americas `6 AVENUE` in these samples. Look up the posted signs for any physical curb validation.

## Empty nearby lists

The app shows an outside-coverage message only when the center plus the
selected nearby radius cannot intersect the conservative NYC envelope. The
envelope is the outward-rounded WGS 84 extent of the five borough shapes
published by [NYC Department of City Planning](https://services7.arcgis.com/HDgMIJDCbHtnomY9/ArcGIS/rest/services/NYC_Borough_Boundaries/FeatureServer/0).
Empty searches within or close to that envelope report no nearby meter
records. This includes some places outside the exact city boundary. Inventory
load errors have their own message and recovery path.
