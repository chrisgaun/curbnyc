# Meter-first MVP acceptance

Physical Android and posted-sign checks are open in [issue #56](https://github.com/chrisgaun/curbnyc/issues/56). Use [CurbCommons v0.26](https://chrisgaun.github.io/curbnyc/?v=0.26) and record the version shown in the header.

## Verified remotely on November 30, 2026

The November 27 snapshot and current [NYC DOT meter feed](https://data.cityofnewyork.us/d/e7yp-wx55) returned one matching row for each of the eight zones below. The audit compared exact meter geometry, identity, street and side, cross streets, and passenger and commercial schedule fields. The snapshot has 32 rows with an unsupported passenger or commercial schedule string. At the tested November 30 arrival time, none of those rows was reported paid. Leave ambiguous schedules in the review state until the city or field evidence supports an interpretation.

Phone-width Chrome test fixtures also verified that a live-minute refresh preserves the expanded schedule and keyboard focus. Selecting **Show on map** with Enter focuses the labeled curb popup. Escape returns focus to the same card.

The deployed build also passed live Bryant Park search, landscape viewport resize, zoom, and curb selection in desktop Chrome. Two smoke runs at 360 px recorded 1.7–2.4 seconds from navigation to an open nearby popup in a fresh browser context and 0.6–0.7 seconds on repeat navigation. These are desktop observations from a local network with fixed Bryant Park geolocation and include the scripted button actions.

## Posted-sign route

Use the named side and ParkNYC zone to identify the curb. Walk the signed segment and record sign arrows, hours, limits, vehicle classes and the zone on the locator. Photograph or transcribe companion signs for the same curb extent. Use the arrival and stay in the table to reproduce the app result even if the visit occurs at a different time. New York civil time applies throughout. The table describes meter guidance from the dataset. Evaluate other restrictions using the signs for the specific space. [NYC DOT parking regulations](https://www.nyc.gov/html/dot/html/motorist/parking-regulations.shtml)

| Zone | Location | App check |
| --- | --- | --- |
| 104933 | West 41 Street south side, Sixth Avenue to Broadway | Tue Dec 1 at 7 PM, two hours. Passenger meter active, $14.50 estimate. Check the commercial-to-passenger handoff. |
| 106798 | East 42 Street south side, Madison Avenue to Park Avenue | Mon Nov 30 at 10:43 AM, one hour. Outside commercial meter hours with a companion-sign note. At 6:30 PM with the same stay, Avoid. Check the daytime no-standing and truck-loading arrows. |
| 103255 and 103443 | West 15 Street north and south sides, Sixth Avenue to Seventh Avenue | Mon Nov 30 at 10:43 AM. Both Avoid and visible with **Show hidden curbs**. Confirm the independent commercial windows and any other signs. |
| 301265 | Bedford Avenue east side, North 6 Street to North 7 Street | Tue Dec 1 at 9 AM, two hours. Passenger meter active, $5 estimate and a two-hour limit. |
| 300598 | 11 Avenue west side, New Utrecht Avenue to 46 Street | Fri Dec 4 at 10 AM, four hours. Passenger meter active, $6 estimate and a four-hour Friday limit. On Mon–Thu, compare the two-hour limit. |
| 466707 | 37 Avenue south side, 72 Street to 73 Street | Tue Dec 1 at 10 AM, 30 minutes. Passenger meter active, $1 estimate and a 30-minute limit. |
| 303858 | Surf Avenue south side, Stillwell Avenue to West 12 Street | Tue Dec 1 at 10 AM, one hour. Check signs. Capture the seasonal wording including month ranges. |

As an unmarked control, inspect West 13 Street between Sixth and Seventh avenues. The earlier audit found no meter row on either side and documented separate sign records. See the [coverage audit](meter-coverage-audit.md).

## Physical Android route

1. On a midrange Android phone, start near Bryant Park or search for it. Test a fresh browser session and a repeat navigation. Record the device, Android and Chrome versions, network, location permission, and elapsed time until a curb popup is usable.
2. Starting near West 14 Street and Sixth Avenue, pan across the neighborhood, zoom out to the minimum and return to the original zoom, rotate to landscape, and tap a curb near the edge of the view. Check that the layer updates and the popup identifies the chosen side.
3. With TalkBack enabled, open **Nearby meters**, expand a schedule, and wait through a live clock update. Verify the schedule and tracking stay on the same curb. Activate **Show on map**, listen for the curb and status, and use **Back to nearby meters**. Verify that focus returns to the matching card.

Record device, browser, connection, date and time, site version, route or zone, expected result, observed result, and evidence. For sign mismatches, include the location along the curb and the arrow or sign extent. Link release-blocking discrepancies to [issue #56](https://github.com/chrisgaun/curbnyc/issues/56).
