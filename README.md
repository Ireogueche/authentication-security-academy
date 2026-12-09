<div align="center">

<img src="https://capsule-render.vercel.app/api?type=soft&color=0:17251F,48:526B4D,100:C18A45&height=220&section=header&text=SECURITY%20FIELD%20NOTES&fontSize=42&fontColor=F7F3E9&fontAlignY=40&desc=ASSESSMENT%20%2F%20EVIDENCE%20%2F%20REMEDIATION&descSize=14&descAlignY=64&font=Source%20Sans%203" width="100%" alt="Security Field Notes banner"/>

<br/>

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=500&size=14&duration=3200&pause=1000&color=D9B779&center=true&vCenter=true&width=760&lines=TEST+WITH+PURPOSE.;RECORD+WHAT+THE+EVIDENCE+SHOWS.;EXPLAIN+THE+RISK.+DOCUMENT+THE+FIX." alt="Security Field Notes introduction"/>

<br/>

![Discipline](https://img.shields.io/badge/DISCIPLINE-WEB%20APPLICATION%20SECURITY-526B4D?style=for-the-badge)
![Format](https://img.shields.io/badge/FORMAT-PRACTICAL%20CAPSTONE-C18A45?style=for-the-badge)
![Lab](https://img.shields.io/badge/LAB-PROBE%20SHOP-34483C?style=for-the-badge)
![Testing](https://img.shields.io/badge/TESTING-BURP%20SUITE-8B6740?style=for-the-badge)

**A practical security assessment academy documenting how web application weaknesses are tested, evidenced, explained, and remediated in a controlled learning environment.**

[Open the Academy](https://ireogueche.github.io/authentication-security-academy/) · [Enter Probe Shop](https://authentication-security-academy.pages.dev/) · [Browse the Assessment Library](https://ireogueche.github.io/authentication-security-academy/vulnerabilities/)

<br/>

**Tech4Youth Advanced ICT Skills Training Programme**  
Cybersecurity · STREAM 1 · COHORT 1 · 2026

**Capstone Project**  
Developed by **Divinegift Ireogueche**

</div>

---

## Project brief

The **Security Assessment and Penetration Testing Academy** is a practical cybersecurity capstone built around the assessment of web application security. It brings together a learning and reporting website with a separate, deliberately vulnerable application that provides a controlled place to perform the exercises.

The work is organised around a simple assessment discipline:

1. Define the behaviour being examined.
2. Test it within the authorised lab.
3. Preserve the relevant request, response, and observation.
4. Explain the security impact without overstating the evidence.
5. Document practical remediation guidance.

The project has two connected parts:

| Component | Role in the project |
|---|---|
| **Security Assessment Academy** | Educational website containing the project material, assessment methodology, observations, evidence, impact discussion, and remediation guidance. |
| **Probe Shop** | Fictional e-commerce application used as the practical testing environment for the security exercises. |

The Academy explains the assessment. Probe Shop supplies the application behaviour being assessed.

## Start here

<div align="center">

| Resource | Purpose |
|:---|:---|
| [**Academy website**](https://ireogueche.github.io/authentication-security-academy/) | Project introduction and learning material |
| [**Assessment library**](https://ireogueche.github.io/authentication-security-academy/vulnerabilities/) | Browse the four documented assessment reports |
| [**Probe Shop lab**](https://authentication-security-academy.pages.dev/) | Open the fictional application used for practical exercises |

</div>

## Assessment register

The current assessment library is divided into four reports. Each report describes the test focus and the outcome recorded in the controlled environment.

| Assessment record | Test focus | Recorded outcome |
|---|---|---|
| [**Authentication Weaknesses**](https://ireogueche.github.io/authentication-security-academy/vulnerabilities/authentication-weaknesses.html) | Username enumeration and a controlled password-guessing test using Burp Suite Intruder Sniper | Username enumeration confirmed. The four-payload password test recorded two HTTP 401 responses, one HTTP 200 response, and one request error without an HTTP status. |
| [**Broken Access Control — IDOR**](https://ireogueche.github.io/authentication-security-academy/vulnerabilities/idor.html) | Whether one authenticated customer could retrieve another customer's order by changing the order identifier | Confirmed in the controlled test environment. |
| [**Sensitive Information Disclosure**](https://ireogueche.github.io/authentication-security-academy/vulnerabilities/information-disclosure.html) | Customer email addresses returned by the public Reviews API | Confirmed in an unauthenticated API response. |
| [**Rate Limiting Race Condition**](https://ireogueche.github.io/authentication-security-academy/vulnerabilities/rate-limiting-race-condition.html) | Concurrent login requests against a non-atomic failed-attempt check | Confirmed in the controlled concurrency test. |

**Evidence distinction:** the password-guessing exercise is documented as a controlled test, not as a separate confirmed vulnerability. The reports distinguish observed evidence from interpretation and remediation advice.

## How the two components connect

The Academy and Probe Shop are deployed separately. The assessment reports provide the explanation and link to the relevant lab page or API endpoint. Burp Suite Community Edition is used to intercept, inspect, and modify HTTP traffic during authorised testing.

```mermaid
flowchart LR
    A[ Learner / Assessor ] --> B[ Security Assessment Academy ]
    A --> C[ Probe Shop Lab ]
    B --> D[ Assessment Reports ]
    D --> E[ Methodology ]
    D --> F[ Evidence and Observations ]
    D --> G[ Impact and Remediation ]
    D --> H[ Lab Links ]
    H --> C
    I[ Burp Suite Community Edition ] -->|Inspect authorised traffic| C
    C --> J[ Cloudflare Pages Functions ]
    J --> K[ Cloudflare D1 ]
```

The Academy is hosted on GitHub Pages. Probe Shop is hosted on Cloudflare Pages, with its API implemented through Pages Functions and its application data stored in Cloudflare D1.

## Probe Shop: the practice environment

Probe Shop is a purpose-built fictional storefront. Its customer journey includes:

- Product browsing and product details
- Customer registration and sign-in
- Shopping cart
- Authenticated checkout
- Customer order history
- Customer reviews
- A separate administrator area for managing application data

Selected weaknesses are intentionally retained for the planned security exercises. Probe Shop is a lab, not a production store. It uses synthetic accounts and data and is not intended for real purchases or real customer information.

## Testing approach

Burp Suite Community Edition supports the practical assessment activities, including:

| Activity | Why it is used |
|---|---|
| Intercept HTTP traffic | Observe requests and responses exchanged with the lab. |
| Inspect and modify parameters | Examine how the application handles identifiers and user-controlled input. |
| Compare authentication responses | Record differences that may reveal account or authentication behaviour. |
| Inspect API response fields | Identify information returned by application endpoints. |
| Observe concurrent requests | Examine behaviour when requests reach a control at nearly the same time. |
| Capture supporting evidence | Preserve observations for the corresponding assessment report. |

Testing is restricted to Probe Shop or other systems for which explicit authorisation has been granted.

## Evidence handling

The original assessment material is retained in the repository:

- **86 original screenshots** are stored in `academy/assets/evidence/original-source/`.
- **Five selected source images** are embedded in the relevant assessment reports.
- The accounts and passwords visible in the lab evidence are synthetic test data.

Before wider publication, screenshots should be checked for operational credentials, reusable session tokens, or information belonging to real people. Evidence should support the stated finding; it should not be treated as proof of claims it does not demonstrate.

## Implementation notes

| Layer | Technology | Responsibility |
|---|---|---|
| Academy frontend | HTML5, CSS3, JavaScript | Learning pages and assessment reports |
| Academy hosting | GitHub Pages | Publishes the educational website |
| Probe Shop frontend | HTML5, CSS3, JavaScript | Fictional e-commerce user interface |
| Probe Shop hosting | Cloudflare Pages | Publishes the lab application |
| Backend/API | Cloudflare Pages Functions | Handles application API requests |
| Database | Cloudflare D1 (SQLite) | Stores lab application data |
| Security testing | Burp Suite Community Edition | Intercepts and examines authorised HTTP traffic |
| Version control | Git and GitHub | Source history and project collaboration |

The implementation uses standard web technologies and a lightweight architecture without a large frontend framework.

## Repository map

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

The four current assessment areas have been tested and documented. Five selected original evidence images are connected to the four assessment reports.

Remaining documentation work includes a final accuracy review and capturing a dedicated screenshot of the HTTP 429 follow-up response if that result is to be illustrated visually.

## Responsible-use boundaries

- Test only Probe Shop or systems for which explicit authorisation has been granted.
- Use synthetic accounts and test data.
- Do not use the lab to target real services or real customer accounts.
- Do not publish operational credentials or reusable session tokens in screenshots.
- Treat Probe Shop as an educational environment, not a production e-commerce service.

---

<div align="center">

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=500&size=13&duration=3300&pause=1000&color=C18A45&center=true&vCenter=true&width=720&lines=OBSERVE+CAREFULLY.;KEEP+THE+EVIDENCE.;MAKE+THE+REMEDIATION+CLEAR." alt="Security Field Notes closing statement"/>

<br/><br/>

**SECURITY ASSESSMENT AND PENETRATION TESTING ACADEMY**

<sub>Tech4Youth Advanced ICT Skills Training Programme · Cybersecurity</sub>  
<sub>STREAM 1 · COHORT 1 · 2026</sub>

<br/>

*Capstone Project by Divinegift Ireogueche*

</div>
