# CurbCommons MVP roadmap

The first release is a phone-first NYC meter guide. A driver can find a destination or use location, browse official metered blockfaces, and inspect schedules, rates and time limits when the meter source supports them. Coverage and uncertainty are visible. Posted signs remain the authority and the app provides no live vacancy data.

| Sprint | Goal | GitHub issues and exit criteria |
| --- | --- | --- |
| 21 | Browser regression gate | [#38](https://github.com/chrisgaun/curbnyc/issues/38), [#8](https://github.com/chrisgaun/curbnyc/issues/8). At phone width, render and tap official curb lines, open the schedule and verify fallback paths in CI. |
| 22 | Map renderer update | [#50](https://github.com/chrisgaun/curbnyc/issues/50). Verify meter and popup behavior on the patched renderer, including a usable nearby list if the map cannot start. |
| 23 | Coverage and empty states | [#42](https://github.com/chrisgaun/curbnyc/issues/42), [#5](https://github.com/chrisgaun/curbnyc/issues/5). Explain when the selected area is clearly outside coverage, has no nearby meter records, or has failed to load. |
| 24 | Meter-first acceptance | [#1](https://github.com/chrisgaun/curbnyc/issues/1), [#2](https://github.com/chrisgaun/curbnyc/issues/2), [#5](https://github.com/chrisgaun/curbnyc/issues/5), [#12](https://github.com/chrisgaun/curbnyc/issues/12), [#25](https://github.com/chrisgaun/curbnyc/issues/25), [#48](https://github.com/chrisgaun/curbnyc/issues/48). Use the [acceptance route and evidence template](meter-first-acceptance.md). Track the physical checks in [#56](https://github.com/chrisgaun/curbnyc/issues/56). Test a physical Android phone, including startup, search, zoom, rotation, curb selection and TalkBack. Compare a small set of varied blockfaces with posted signs. Preserve uncertainty on ambiguous records and fix confirmed release-blocking errors. |
| 25 | Google Play internal test | [#6](https://github.com/chrisgaun/curbnyc/issues/6), [#7](https://github.com/chrisgaun/curbnyc/issues/7), [#27](https://github.com/chrisgaun/curbnyc/issues/27), [#29](https://github.com/chrisgaun/curbnyc/issues/29). Follow the [internal build runbook](android-preflight.md#first-google-play-internal-build) and record the reproducible bundle in [#58](https://github.com/chrisgaun/curbnyc/issues/58). The owner confirmed the GitHub Pages URL and Android ID. Finish developer account setup and name clearance, set up Play App Signing, publish the HTTPS origin association, and verify a signed build on a device. Verify the launcher label and settings if upgrading an older web install. |
| 26 | Google Play public release | [#6](https://github.com/chrisgaun/curbnyc/issues/6). Finish store listing and data declarations, run the applicable closed test, and obtain production approval. |

**Meter-first MVP cutoff is the Sprint 24 exit.** Sprints 25 and 26 are distribution gates. A feature-complete meter-first web build is already available for hands-on testing.

## After the MVP cutoff

| Proposed follow-up sprint | Open issues |
| --- | --- |
| Meter data accuracy expansion | [#12](https://github.com/chrisgaun/curbnyc/issues/12) broader seasonal and conditional verification, [#44](https://github.com/chrisgaun/curbnyc/issues/44) exact ParkNYC locator and companion-sign matching. |
| Non-metered and curb restrictions | [#3](https://github.com/chrisgaun/curbnyc/issues/3) signed non-metered pilot, [#4](https://github.com/chrisgaun/curbnyc/issues/4) alternate-side and curb exclusions, [#14](https://github.com/chrisgaun/curbnyc/issues/14) street aliases and roadbeds, [#16](https://github.com/chrisgaun/curbnyc/issues/16) hydrant verification. Field-check applicability and extents before displaying curb-level guidance. |
| Download and offline improvements | [#11](https://github.com/chrisgaun/curbnyc/issues/11), [#19](https://github.com/chrisgaun/curbnyc/issues/19), [#21](https://github.com/chrisgaun/curbnyc/issues/21), [#36](https://github.com/chrisgaun/curbnyc/issues/36). Includes data-cell hosting and privacy decisions. [#53](https://github.com/chrisgaun/curbnyc/issues/53) tracks same-origin renderer delivery. |
| Coverage and UX follow-up | [#54](https://github.com/chrisgaun/curbnyc/issues/54) precise boundary messaging near city limits. |
| Issue cleanup | [#10](https://github.com/chrisgaun/curbnyc/issues/10) dark mode and [#23](https://github.com/chrisgaun/curbnyc/issues/23) line patterns are already in the app. [#31](https://github.com/chrisgaun/curbnyc/issues/31) schedule expansion and focus retention has an implementation in the current browser view. Verify behavior and close or narrow the remaining issues after acceptance. |

For personal Play Console accounts created after November 13, 2023, Google requires at least 12 opted-in closed testers for 14 continuous days before applying for production access. See [Google Play testing requirements](https://support.google.com/googleplay/android-developer/answer/14151465).
