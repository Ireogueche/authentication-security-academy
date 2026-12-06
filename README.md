# Security Assessment and Penetration Testing Academy

**Tech4Youth Advanced ICT Skills Training Programme · Cybersecurity · STREAM 1 · COHORT 1 · 2026**

**Project type:** Capstone Project  
**Developer:** Divinegift Ireogueche

The **Security Assessment and Penetration Testing Academy** is a practical cybersecurity capstone project focused on assessing web application security, documenting verified vulnerabilities, and explaining how those weaknesses can be addressed.

The project brings together an educational website and a deliberately vulnerable e-commerce application. The Academy explains each assessment and its findings; **Probe Shop** provides the controlled application against which the practical tests are performed.

## Project links

| Component | Description | Link |
|---|---|---|
| Academy | Assessment reports and security documentation | [Open the Academy](https://ireogueche.github.io/authentication-security-academy/) |
| Probe Shop | Deliberately vulnerable practical e-commerce application | [Open Probe Shop](https://authentication-security-academy.pages.dev/) |
| Vulnerability Library | Index of the four assessment reports | [View assessments](https://ireogueche.github.io/authentication-security-academy/vulnerabilities/) |

## How the project is organised

### 1. Security Assessment and Penetration Testing Academy

The Academy is the learning and reporting component. Each assessment report follows a consistent structure:

- **Understanding the vulnerability** — a concise explanation of the security issue.
- **Where it was found** — the relevant Probe Shop feature or API endpoint.
- **Testing methodology** — the steps used during the controlled assessment.
- **Evidence and observation** — what the test actually demonstrated.
- **Security impact** — the potential consequences.
- **Recommended remediation** — practical measures to address the weakness.

The reports are designed to connect the explanation to the practical environment through a Launch Lab link.

### 2. Probe Shop

Probe Shop is a deliberately vulnerable, fictional e-commerce application built for the Academy's practical exercises. Its shopping workflow includes product browsing, customer registration and sign-in, a shopping cart, checkout, customer orders, and related application features.

Selected weaknesses are intentionally retained so they can be investigated in a controlled environment. The application uses synthetic test accounts and data. It is not intended for real purchases or real customer information.

## Security assessments

The current assessment library contains four reports:

| Assessment | Scope | Current assessment record |
|---|---|---|
| [Authentication Weaknesses](https://ireogueche.github.io/authentication-security-academy/vulnerabilities/authentication-weaknesses.html) | Username enumeration and controlled password-guessing tests | Username enumeration confirmed; four-payload Burp Intruder Sniper test documented |
| [Broken Access Control — IDOR](https://ireogueche.github.io/authentication-security-academy/vulnerabilities/idor.html) | Access to another customer's order using a modified order identifier | Confirmed in the controlled test environment |
| [Sensitive Information Disclosure](https://ireogueche.github.io/authentication-security-academy/vulnerabilities/information-disclosure.html) | Customer email addresses returned by the public Reviews API | Confirmed in an unauthenticated API response |
| [Rate Limiting Race Condition](https://ireogueche.github.io/authentication-security-academy/vulnerabilities/rate-limiting-race-condition.html) | Concurrent login requests against a non-atomic failed-attempt check | Confirmed in the controlled concurrency test |

The password-guessing exercise is documented as a controlled test, not as a separate confirmed vulnerability. The four-candidate Intruder run recorded two HTTP 401 responses, one HTTP 200 response for the known test password, and one request error with no HTTP status.

## Technology stack

| Layer | Technology |
|---|---|
| Academy frontend | HTML5, CSS3, JavaScript |
| Academy hosting | GitHub Pages |
| Probe Shop frontend | HTML5, CSS3, JavaScript |
| Probe Shop hosting | Cloudflare Pages |
| Server-side API | Cloudflare Pages Functions |
| Database | Cloudflare D1 (SQLite) |
| Security testing | Burp Suite Community Edition |
| Version control and source hosting | Git and GitHub |

The project uses standard web technologies without a large frontend framework. Probe Shop's frontend communicates with its server-side API, which uses D1 for application data.

## System architecture

```text
                  LEARNER / ASSESSOR
                         |
              +----------+----------+
              |                     |
              v                     v
       GITHUB PAGES             CLOUDFLARE PAGES
       Academy Website          Probe Shop
              |                     |
       Assessment reports     HTML / CSS / JavaScript
       Testing methodology           |
       Evidence and impact            v
       Remediation guidance    PAGES FUNCTIONS
              |                     |
              |                     v
              +---- Launch Lab -> CLOUDFLARE D1
                                    Database

                  BURP SUITE COMMUNITY
                         |
                 Intercepts and inspects
                 authorised Probe Shop
                    HTTP traffic
```

The Academy and Probe Shop are hosted separately. Assessment pages link to the corresponding application area or API endpoint in Probe Shop. Burp Suite is used to inspect and modify requests during authorised testing.

## Security testing approach

Burp Suite Community Edition is used to:

- Intercept and inspect HTTP requests and responses.
- Modify request parameters during controlled tests.
- Compare authentication responses.
- Examine access-control behaviour.
- Inspect API response data.
- Observe application behaviour under concurrent requests.
- Capture evidence for the assessment reports.

Testing is restricted to Probe Shop and other environments where explicit authorisation has been granted.

## Ethical and safety considerations

- Probe Shop is a purpose-built lab environment.
- Test accounts and application records are synthetic.
- Practical testing is limited to systems owned by the project or explicitly authorised for testing.
- Evidence intended for publication is reviewed to remove session tokens and unnecessary personal or identifying information.
- The project is educational and is not a production e-commerce service.

## Repository structure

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
│       ├── cart.html
│       ├── checkout.html
│       ├── account.html
│       ├── orders.html
│       └── functions/
│           └── api/
├── .github/
│   └── workflows/
└── README.md
```

## Project development

The capstone has progressed through the following work:

1. Defined the Academy and Probe Shop as connected project components.
2. Built and deployed the Academy website.
3. Developed the Probe Shop storefront and customer shopping workflow.
4. Connected the application API to Cloudflare D1.
5. Implemented customer authentication, cart, checkout and order functionality.
6. Added an administrator area for managing application data.
7. Conducted controlled security assessments and documented the four assessment areas.
8. Prepared redacted evidence for integration into the assessment reports.

Further development will focus on completing evidence integration, reviewing the project documentation, and refining the presentation of the Academy and Probe Shop.

## Project information

- **Project title:** Security Assessment and Penetration Testing Academy
- **Programme:** Tech4Youth Advanced ICT Skills Training Programme
- **Training track:** Cybersecurity
- **Project type:** Capstone Project
- **Cohort:** STREAM 1 · COHORT 1 · 2026
- **Developer:** Divinegift Ireogueche

---

This repository contains the source code and documentation for the Security Assessment and Penetration Testing Academy capstone project.
