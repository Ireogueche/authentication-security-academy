<div align="center">

# Security Assessment and Penetration Testing Academy

**A practical cybersecurity capstone built around real assessment, clear evidence, and a deliberately vulnerable learning environment.**

[Open the Academy](https://ireogueche.github.io/authentication-security-academy/) · [Launch Probe Shop](https://authentication-security-academy.pages.dev/) · [Explore the Assessment Library](https://ireogueche.github.io/authentication-security-academy/vulnerabilities/)

<br>

**Tech4Youth Advanced ICT Skills Training Programme**  
Cybersecurity · STREAM 1 · COHORT 1 · 2026

**Capstone Project**  
Developed by **Divinegift Ireogueche**

</div>

---

## About the project

The **Security Assessment and Penetration Testing Academy** is a hands-on cybersecurity capstone focused on assessing web application security, documenting verified weaknesses, and explaining how they can be addressed.

The project connects two components:

- **The Academy** is the educational and reporting website. It explains each assessment, the testing approach, observed results, security impact, and recommended remediation.
- **Probe Shop** is a fictional, deliberately vulnerable e-commerce application used as the practical testing environment.

The Academy explains the findings. Probe Shop gives learners a controlled application in which to examine the behaviour behind them.

## Explore the project

| Component | What it contains |
|---|---|
| [Academy website](https://ireogueche.github.io/authentication-security-academy/) | Project introduction, learning material, and assessment reports |
| [Vulnerability Library](https://ireogueche.github.io/authentication-security-academy/vulnerabilities/) | The four current assessment reports |
| [Probe Shop](https://authentication-security-academy.pages.dev/) | A practical e-commerce environment for the security exercises |

## Assessment reports

The current Academy library is organised into four assessment areas.

| Assessment | What was examined | Documented outcome |
|---|---|---|
| [Authentication Weaknesses](https://ireogueche.github.io/authentication-security-academy/vulnerabilities/authentication-weaknesses.html) | Username enumeration and a controlled password-guessing test using Burp Suite Intruder Sniper | Username enumeration confirmed. The four-payload password test recorded two HTTP 401 responses, one HTTP 200 response, and one request error without an HTTP status. |
| [Broken Access Control — IDOR](https://ireogueche.github.io/authentication-security-academy/vulnerabilities/idor.html) | Whether one authenticated customer could retrieve another customer's order by changing the order identifier | Confirmed in the controlled test environment. |
| [Sensitive Information Disclosure](https://ireogueche.github.io/authentication-security-academy/vulnerabilities/information-disclosure.html) | Customer email addresses returned by the public Reviews API | Confirmed in an unauthenticated API response. |
| [Rate Limiting Race Condition](https://ireogueche.github.io/authentication-security-academy/vulnerabilities/rate-limiting-race-condition.html) | Concurrent login requests against a non-atomic failed-attempt check | Confirmed in the controlled concurrency test. |

The password-guessing exercise is recorded as a controlled test; it is not presented as a separate confirmed vulnerability. Assessment pages distinguish observed evidence from interpretation and remediation guidance.

## How it works

```mermaid
flowchart TD
    A[Learner / Assessor] --> B[Security Assessment Academy]
    A --> C[Probe Shop]
    B --> D[Assessment reports]
    D --> E[Testing methodology]
    D --> F[Evidence and observations]
    D --> G[Impact and remediation]
    D --> H[Launch Lab links]
    H --> C
    I[Burp Suite Community Edition] -->|Inspect and modify authorised traffic| C
    C --> J[Cloudflare Pages Functions]
    J --> K[Cloudflare D1]
```

The Academy and Probe Shop are hosted separately. Assessment pages link to the relevant Probe Shop page or API endpoint. Burp Suite Community Edition is used to intercept, inspect, and modify HTTP requests during authorised testing.

## Technology

| Area | Technology |
|---|---|
| Academy frontend | HTML5, CSS3, JavaScript |
| Academy hosting | GitHub Pages |
| Probe Shop frontend | HTML5, CSS3, JavaScript |
| Probe Shop hosting | Cloudflare Pages |
| Backend/API | Cloudflare Pages Functions |
| Database | Cloudflare D1 (SQLite) |
| Security testing | Burp Suite Community Edition |
| Version control | Git and GitHub |

The implementation uses standard web technologies and a lightweight architecture without a large frontend framework.

## Probe Shop

Probe Shop is a purpose-built fictional storefront. Its customer journey includes:

- Product browsing and product details
- Customer registration and sign-in
- Shopping cart
- Authenticated checkout
- Customer order history
- Customer reviews
- A separate administrator area for managing application data

Selected weaknesses are intentionally retained for the planned security exercises. The application is a lab, not a production store. It uses synthetic accounts and data and is not intended for real purchases or real customer information.

## Security testing and evidence

Burp Suite Community Edition supports the practical assessment work, including:

- Intercepting and inspecting HTTP requests and responses
- Modifying request parameters to examine access control
- Comparing authentication responses
- Inspecting API response fields
- Observing concurrent request behaviour
- Capturing evidence for the assessment reports

The 86 original screenshots are retained unchanged in `academy/assets/evidence/original-source/`. Five selected source images are embedded directly in the relevant assessment reports. The accounts and passwords shown in the lab evidence are synthetic test data. Before any wider publication, confirm that screenshots contain no operational credentials, reusable session tokens, or information belonging to real people.

## Ethical use

- Test only Probe Shop or systems for which explicit authorisation has been granted.
- Use synthetic accounts and test data.
- Do not use the lab to target real services or real customer accounts.
- Use synthetic accounts and data; check screenshots for operational secrets and reusable session tokens before wider publication.
- Treat the application as an educational environment, not a production e-commerce service.

## Repository layout

```text
.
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
│       ├── index.html
│       ├── products.html
│       ├── product.html
│       ├── login.html
│       ├── register.html
│       ├── cart.html
│       ├── checkout.html
│       ├── account.html
│       ├── orders.html
│       ├── css/
│       ├── js/
│       │   ├── main.js
│       │   ├── auth.js
│       │   ├── session.js
│       │   ├── product.js
│       │   └── catalogue.js
│       ├── admin/
│       │   ├── login.html
│       │   ├── index.html
│       │   ├── products.html
│       │   ├── orders.html
│       │   ├── customers.html
│       │   └── reviews.html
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

## Project progress

The project has established the connected Academy and Probe Shop components, deployed both websites, connected the Probe Shop API to D1, implemented the core customer shopping journey, and built an administrator area.

The four current assessment areas have been tested and documented. The five selected original evidence images are connected to the four assessment reports. Remaining documentation work includes a final accuracy review and capturing a dedicated screenshot of the HTTP 429 follow-up response if that result is to be illustrated visually.

---

<div align="center">

**Security Assessment and Penetration Testing Academy**  
Tech4Youth Advanced ICT Skills Training Programme · Cybersecurity  
STREAM 1 · COHORT 1 · 2026

*Capstone Project by Divinegift Ireogueche*

</div>
