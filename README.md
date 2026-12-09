<!--
AUTHORISED LAB PORTFOLIO
A field dossier for web application security assessment.
-->

<div align="center">

<a href="https://ireogueche.github.io/authentication-security-academy/">
  <img src="assets/0xdivine-header.svg" width="100%" alt="0xD1VINE — Offensive Security, animated neon field dossier header" />
</a>

### WEB APPLICATION SECURITY · PENETRATION TESTING · TECHNICAL REPORTING

**ASSESSMENT DOSSIER  /  2026  /  PROBE SHOP LAB**

<br/>

[ACADEMY](https://ireogueche.github.io/authentication-security-academy/) &nbsp; ◈ &nbsp; [LIVE LAB](https://authentication-security-academy.pages.dev/) &nbsp; ◈ &nbsp; [FINDINGS INDEX](https://ireogueche.github.io/authentication-security-academy/vulnerabilities/)

<br/>

`WEB / API` &nbsp; `BURP SUITE` &nbsp; `ACCESS CONTROL` &nbsp; `AUTHENTICATION` &nbsp; `EVIDENCE-LED`

<br/>

*An applied security-testing portfolio: map the behaviour, challenge the trust boundary, preserve the evidence, explain the impact.*

<br/>

**Divinegift Ireogueche**  
Tech4Youth Advanced ICT Skills Training Programme · Cybersecurity  
STREAM 1 / COHORT 1 / CAPSTONE PROJECT

</div>

---

> **OPERATING PRINCIPLE**  
> A security claim is only as strong as the evidence supporting it. This portfolio separates confirmed observations, test outcomes, interpretation, and remediation.

## 01 / Engagement overview

The **Security Assessment and Penetration Testing Academy** is a practical web-application security capstone. It pairs a technical assessment library with **Probe Shop**, a fictional e-commerce application intentionally configured as a controlled testing target.

The work follows an evidence-led assessment cycle:

```text
SCOPE  →  RECONNAISSANCE  →  TEST  →  VALIDATE  →  EVIDENCE  →  REPORT
                                  |
                            REMEDIATE
```

| Portfolio component | Function |
|---|---|
| **Academy** | Publishes methodology, assessment write-ups, supporting evidence, impact analysis, and remediation guidance. |
| **Probe Shop** | Supplies the deliberately vulnerable application and API used for practical exercises. |
| **Assessment library** | Organises the four current reports by vulnerability class and observed outcome. |

## 02 / Selected assessment work

The current portfolio contains four documented assessment areas. Open each report for its methodology and supporting material.

| Finding | Security domain | Verified observation |
|---|---|---|
| [**Authentication weaknesses**](https://ireogueche.github.io/authentication-security-academy/vulnerabilities/authentication-weaknesses.html) | Authentication / account discovery | Username enumeration confirmed. A separate four-payload password test recorded two HTTP 401 responses, one HTTP 200 response, and one request error without an HTTP status. |
| [**Insecure direct object reference (IDOR)**](https://ireogueche.github.io/authentication-security-academy/vulnerabilities/idor.html) | Broken access control | In the controlled test, one authenticated customer could retrieve another customer's order by changing the order identifier. |
| [**Sensitive information disclosure**](https://ireogueche.github.io/authentication-security-academy/vulnerabilities/information-disclosure.html) | API data exposure | Customer email addresses were returned by the public Reviews API in an unauthenticated response. |
| [**Rate-limiting race condition**](https://ireogueche.github.io/authentication-security-academy/vulnerabilities/rate-limiting-race-condition.html) | Authentication controls / concurrency | A non-atomic failed-attempt check was vulnerable in the controlled concurrent-login test. |

**Reporting precision:** the password-guessing exercise is recorded as a controlled test, not promoted into a separate confirmed vulnerability. The reports distinguish the observed response from the security interpretation.

## 03 / Lab environment

<div align="center">

### PROBE SHOP
**A deliberately vulnerable e-commerce target**

[Launch the lab ↗](https://authentication-security-academy.pages.dev/)

</div>

Probe Shop models a small storefront with customer and administrator workflows:

- Product catalogue and product details
- Registration and sign-in
- Shopping cart and authenticated checkout
- Customer account and order history
- Product reviews
- Separate administrator area for application data management

The application is fictional and intended for authorised exercises only. It uses synthetic accounts and data; it is not a production store and must not be used for real transactions or customer information.

## 04 / Testing toolkit & technique

**Primary testing tool:** Burp Suite Community Edition.

| Testing activity | Assessment purpose |
|---|---|
| HTTP interception and inspection | Establish what the client sends and what the application returns. |
| Parameter manipulation | Examine server-side handling of object identifiers and user-controlled values. |
| Authentication response comparison | Identify observable differences in account and sign-in behaviour. |
| API response inspection | Review data exposed by application endpoints and unauthenticated routes. |
| Controlled concurrent requests | Examine race conditions in request-sensitive controls. |
| Evidence capture | Preserve relevant requests, responses, and observations for reporting. |

The tool is used to test the lab's behaviour, not to imply that a scanner or automated tool independently proves a vulnerability.

### Languages, tools & rationale

<div align="center">

<img src="https://skillicons.dev/icons?i=html,css,js,git,github,cloudflare" alt="HTML, CSS, JavaScript, Git, GitHub and Cloudflare icons" />

<br/>

<img src="https://img.shields.io/badge/Burp_Suite-Community_Edition-orange?style=flat-square&logo=burpsuite&logoColor=white" alt="Burp Suite Community Edition" />

</div>

| Language / tool | Why it is used here |
|---|---|
| **HTML5** | Structures the Academy pages and Probe Shop storefront. |
| **CSS3** | Controls the layout, visual hierarchy, and responsive presentation. |
| **JavaScript** | Powers browser interactions and the client-side application behaviour. |
| **Burp Suite Community Edition** | Intercepts and examines HTTP traffic for hands-on request and response testing. |
| **Cloudflare Pages** | Hosts the Probe Shop lab independently from the Academy. |
| **Cloudflare Pages Functions** | Provides the server-side API routes behind the lab. |
| **Cloudflare D1 (SQLite)** | Stores the lab's application data in a relational database. |
| **Git & GitHub** | Track source changes, preserve project history, and manage the repository. |
| **GitHub Pages** | Publishes the Academy and its assessment reports. |

The stack keeps the frontend lightweight, gives the lab a server-side API and persistent data layer, and supports manual, evidence-led testing without presenting any one tool as proof of a finding.

## 05 / Assessment architecture

```mermaid
flowchart TB
    T[Authorised tester] --> A[Security Assessment Academy]
    T --> P[Probe Shop]
    A --> R[Assessment reports]
    R --> M[Methodology and scope]
    R --> E[Evidence and observations]
    R --> I[Impact and remediation]
    R --> L[Relevant lab routes]
    L --> P
    B[Burp Suite Community Edition] <-->|Intercept / inspect / modify| P
    P --> F[Cloudflare Pages Functions]
    F --> D[(Cloudflare D1)]
```

| Layer | Implementation |
|---|---|
| Academy frontend | HTML5, CSS3, JavaScript |
| Academy delivery | GitHub Pages |
| Probe Shop frontend | HTML5, CSS3, JavaScript |
| Lab delivery | Cloudflare Pages |
| Application API | Cloudflare Pages Functions |
| Data store | Cloudflare D1 (SQLite) |
| Assessment tooling | Burp Suite Community Edition |
| Source control | Git / GitHub |

The Academy and lab are deployed independently. Report pages connect the written assessment to the relevant Probe Shop page or API endpoint.

## 06 / Evidence register

Evidence is retained as part of the project record:

- **86 original screenshots** are stored under `academy/assets/evidence/original-source/`.
- **Five selected source images** are embedded in the relevant assessment reports.
- Lab accounts and passwords shown in the evidence are synthetic test data.

A screenshot is supporting material, not a conclusion by itself. Each claim should be traceable to the relevant behaviour observed during the test. Before public distribution, review images for operational credentials, reusable session tokens, and personal information.

## 07 / Repository map

```text
authentication-security-academy/
├── academy/
│   ├── index.html
│   ├── about.html
│   ├── css/
│   ├── js/
│   ├── vulnerabilities/
│   │   ├── index.html
│   │   ├── authentication-weaknesses.html
│   │   ├── idor.html
│   │   ├── information-disclosure.html
│   │   └── rate-limiting-race-condition.html
│   └── probe/
│       ├── customer storefront pages
│       ├── css/ and js/
│       ├── admin/
│       └── functions/
│           ├── _utils/
│           └── api/
│               ├── auth/
│               ├── admin/
│               ├── cart.js
│               ├── checkout.js
│               ├── health.js
│               ├── orders.js
│               ├── products.js
│               └── reviews.js
├── .github/
│   └── workflows/
└── README.md
```

## 08 / Project state

**Established**

- Academy and Probe Shop components created and deployed.
- Probe Shop API connected to Cloudflare D1.
- Core customer shopping journey implemented.
- Administrator area implemented.
- Four assessment areas tested and documented.
- Selected original evidence images embedded in the reports.

**Documentation follow-up**

- Complete a final accuracy review.
- Capture a dedicated screenshot of the HTTP 429 follow-up response if it is to be included as visual evidence.

## 09 / Responsible testing

This portfolio documents work in a controlled learning environment.

- Test Probe Shop or systems for which explicit authorisation has been granted.
- Use synthetic accounts and test data.
- Do not target real customer accounts or unrelated services.
- Do not publish operational credentials or reusable session tokens.
- Treat Probe Shop as a deliberately vulnerable lab, not a production application.

---

<div align="center">

**END OF DOSSIER**  
`0xD1VINE  /  WEB APPLICATION SECURITY`

*Understand the request. Verify the weakness. Preserve the proof.*

[ACADEMY](https://ireogueche.github.io/authentication-security-academy/) &nbsp; ◈ &nbsp; [PROBE SHOP](https://authentication-security-academy.pages.dev/) &nbsp; ◈ &nbsp; [ASSESSMENT REPORTS](https://ireogueche.github.io/authentication-security-academy/vulnerabilities/)

<sub>Tech4Youth Advanced ICT Skills Training Programme · Cybersecurity · 2026</sub>

</div>
