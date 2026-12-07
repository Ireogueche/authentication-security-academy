# Assessment Evidence Intake

This directory holds the original, reviewed evidence images used by the Academy reports.

## Evidence handling rules

- Preserve the original source document and its embedded screenshots until the final selection has been checked.
- Do not discard a screenshot merely because another screenshot shows a similar step. Keep complementary request, response, database, and tool-result views when they establish different parts of a finding.
- Keep evidence in the relevant assessment folder. Do not build a separate, unstructured screenshot gallery.
- Redact only information that should not be published, using clean, opaque, consistently sized redaction areas. Verify that no sensitive text remains visible around or beneath each redaction.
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

The report pages reference these original files directly. No separate redacted derivatives are claimed to exist. The source screenshots represent the controlled Probe Shop test environment; verify that all displayed account data is synthetic before external publication.

A separate HTTP 429 follow-up response was not identifiable in the supplied screenshots. The report's recorded 429 observation remains in the written test notes, but a screenshot of that response should be captured before presenting it as image evidence.
