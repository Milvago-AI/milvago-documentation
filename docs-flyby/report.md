---
sidebar_position: 4
title: Report
description: Preview, download, keep and present the diagnostic report
---

# Report

The report covers the history kept, 30 days at most, up to the moment you generate it. The probe creates it locally, with no Internet connection.

![Report page, with the language and the format](/img/flyby/en/report.png)

## Generate

1. Open **Report**.
2. Choose the language and the format, HTML or PDF.
3. Select **Preview** to open it in the browser, or **Download**.

The HTML version is a single file that you can open offline. To store a copy on the probe, use [Keep a report](lifecycle.md#keep-a-report).

## What it contains

![First page of a report run by a partner](/img/flyby/en/report-cover.png)

| Section | Content |
| --- | --- |
| Cover | Organization, who ran the diagnostic, period and identifier. A partner's logo appears at the top. |
| 1. Summary | Number of services by evidence level, volume, machines and bypass |
| 2. Unsanctioned services detected | Evidence, days, resolutions, volume and machines for each service |
| 3. Sanctioned services observed | The same information for the allowed services |
| 4. New services during the period | Services first seen after the first day of the period |
| 5. Bypass of the corporate DNS | Encrypted DNS resolvers contacted |
| 6. Methodology and evidence levels | How the evidence levels are decided |
| 7. What this diagnostic does not see | Limits to state when you present the results |
| 8. Next steps | The contact to discuss the results |
| 9. Technical appendix | Thresholds, catalog revision, exporters, alerts and fingerprint |

The report contains no internal address: exporters appear as "Exporter 1", "Exporter 2".

The fingerprint is a SHA-256 value of the content. The HTML and PDF versions of the same data, in the same language, have the same one.

## Present the results

- Say which services were **confirmed by traffic** and which only by **DNS**.
- Give machine counts and resolutions as minimums.
- Report any alert that affected the measurements.
- State what the [diagnostic does not show](index.md#what-it-does-not-show). The network cannot tell a corporate account from a personal one.
- Do not present the absence of a service as proof that it is not used.
