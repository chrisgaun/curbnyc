# Commercial-only meter hours

NYC DOT describes timed commercial-vehicle restrictions as applying during their posted hours. Outside those hours, check the other signs and curb rules for the intended spot. [NYC DOT sign legend](https://www.nyc.gov/html/dot/downloads/pdf/parking-regulations-sign-legend.pdf)

The app separates a known commercial meter window from an unknown or malformed schedule. **Outside commercial meter hours** is amber. It means a valid commercial-only schedule is inactive at the selected time and the meter record has no passenger schedule or price. The app keeps the price blank and asks the driver to check posted signs. A planned stay extending into commercial hours is flagged as restricted.

## East 42 Street example

On November 30, 2026, the [NYC meter dataset](https://data.cityofnewyork.us/d/e7yp-wx55) returned zone 106798 on the south side of East 42 Street between Madison and Park avenues. The row lists commercial-only hours Monday through Saturday, 7 PM to midnight. Passenger hours, rate, and limit are blank in the record.

The [NYC DOT sign dataset](https://data.cityofnewyork.us/d/nfid-uabd) returned current order `P-01403668` on the same side between the same cross streets. The order includes locator signs naming zone 106798, daytime no-standing signs `PS-49G` and `PS-49GA`, and overnight truck-loading signs `PS-662E` and `PS-662EA`. The app shows a blockface-level note for this matched record. The records can describe different curb extents and were checked against the city database, without an on-site inspection.

Do not assign these companion restrictions elsewhere from a street-name match. For a broader pilot, require the zone on the locator sign, matching side and cross streets, current orders, and verified sign extents. Leave an unresolved sign join as a sign check.
