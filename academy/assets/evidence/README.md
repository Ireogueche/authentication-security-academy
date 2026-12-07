# Assessment Evidence Intake

This directory holds the original screenshot evidence supplied for the Probe Shop assessments, together with the evidence mapping used by the Academy reports.

## Evidence handling rules

- Preserve the original source document and its embedded screenshots until the final selection has been checked.
- Do not discard a screenshot merely because another screenshot shows a similar step. Keep complementary request, response, database, and tool-result views when they establish different parts of a finding.
- Keep evidence in the relevant assessment folder. Do not build a separate, unstructured screenshot gallery.
- Preserve the supplied originals unchanged. If a separate publication copy is required, create a derivative and keep the original intact.
- Synthetic account names, passwords, customer records and identifiers are test data. Do not mistake them for real customer data.
- Check separately for operational secrets, reusable session tokens, deployment credentials, or data belonging to real people before publishing outside the controlled project.
- Do not place labels, arrows, or explanatory text over screenshot content. Put explanations in the report's figure caption or adjacent text.
- Preserve enough request, response, status-code, timestamp, and database context for a reviewer to understand what the image demonstrates.
- Never invent, recreate, or alter test results. Any crop or redaction must preserve the meaning of the original evidence.

## Evidence map

### Authentication weaknesses

Retain the relevant Burp Suite Intruder results and supporting request/response views. The report must distinguish successful responses, rejected attempts, and requests that produced no HTTP status. Do not imply that the screenshot alone proves username enumeration unless it directly shows the differing login responses.

### Broken access control — IDOR

Retain the request with the changed order identifier and the corresponding response showing the returned order. Keep only the minimum synthetic order details needed to demonstrate the access-control failure; redact session material and unrelated customer details.

### Sensitive information disclosure

Retain the public Reviews API request and its response showing the exposed customer email field. Redact the email value and any unrelated identifiers without obscuring the field name or response structure.

### Rate-limiting race condition

Treat these as complementary evidence, not interchangeable screenshots:

1. Burp Suite evidence showing the concurrent login requests and their HTTP responses.
2. The D1 database view showing the failed-login records created during the concurrency test.
3. The follow-up request/response showing that the rate limit is enforced after the concurrent attempts.

Keep all three where the original source material contains them. The database records support the observation that concurrent attempts were recorded within the time window; the Burp evidence establishes the corresponding HTTP behaviour. Do not use the database screenshot as a substitute for request/response evidence.

## Intake status

The supplied source document contains 86 embedded screenshots. All 86 original PNG files are retained unchanged under `original-source/`.

Five source images are now connected directly to the four assessment reports:

| Report | Source image |
|---|---|
| Authentication weaknesses | `064-source-image.png` |
| Broken access control — IDOR | `028-source-image.png` |
| Sensitive information disclosure | `086-source-image.png` |
| Rate-limiting race condition — D1 records | `079-source-image.png` |
| Rate-limiting race condition — parallel response | `071-source-image.png` |

The report pages reference the selected source files. For public display, rate-limit screenshot 079 is rendered through `publication/079-source-image-redacted.svg`, which masks the IP-address column, and screenshot 071 is rendered through `publication/071-source-image-redacted.svg`, which masks the test email/password request body. Both original PNGs remain unchanged in `original-source/`. The other three selected screenshots remain linked to their original PNG files. The account credentials and customer records represented in the assessment are synthetic Probe Shop test data.

A separate HTTP 429 follow-up response was not identifiable in the supplied screenshots. The report's recorded 429 observation remains in the written test notes, but a screenshot of that response should be captured before presenting it as image evidence.


## Publication copy

- `publication/079-source-image-redacted.svg` is the rate-limiting report's display copy. It places an opaque redaction over the IP-address column; it does not alter the original PNG.
- `publication/071-source-image-redacted.svg` is the Burp capture's display copy. It masks the request body containing the test email and password while preserving the visible HTTP 401 response.
- The original `079-source-image.png` and `071-source-image.png` are retained in `original-source/` for project evidence provenance. Use only the redacted publication copies for public presentation and submission.
