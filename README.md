# Security Assessment and Penetration Testing Academy – Divinegift Ireogueche's Cybersecurity Capstone Project

## Project Overview

The **Security Assessment and Penetration Testing Academy** is my cybersecurity capstone project 1, developed as part of the **Tech4Youth Advanced ICT Skills Training Programme – Advanced ICT Skills Training Programme**.

The project is designed to demonstrate my practical cybersecurity knowledge, technical skills, problem-solving abilities and competencies which I acquired during the training programme, with a particular focus on web application security assessment and penetration testing.

The academy combines structured cybersecurity learning materials with a practical, deliberately vulnerable web application. Learners/ interested parties can study security concepts, perform controlled security assessments, identify vulnerabilities, analyse their potential impact and understand how to implement appropriate security controls.

The project provides a practical environment for exploring common web application security weaknesses, particularly those relating to authentication, access control and session management.

## Programme and Capstone Context

This project is being developed in response to the capstone project requirements of the **Tech4Youth Advanced ICT Skills Training Programme**.

Under the programme's capstone submission guidelines:

- Each trainee is required to undertake and submit at least two practical projects relevant to their training track.
- Each project must demonstrate technical knowledge, practical skills, problem-solving abilities and competencies acquired during the programme.
- Projects must align with the trainee's assigned training track.
- Each project must be submitted separately with a working project link or relevant files and documentation.
- Submissions are reviewed by the Programme Team before assessment.
- The capstone project component contributes **40% of the overall assessment score**.
- Projects are presented and assessed by tutors and designated assessors.

This repository documents one practical cybersecurity project developed towards fulfilling these capstone requirements.

## Project Aim

To develop an interactive cybersecurity learning and practical assessment environment that demonstrates how web application vulnerabilities can be identified, investigated, exploited in a controlled setting and addressed through appropriate security remediation techniques.

## Project Objectives

The project aims to:

1. Provide structured learning materials on web application security and penetration testing.
2. Develop a realistic, deliberately vulnerable web application for authorised practical exercises.
3. Demonstrate the use of security testing tools, particularly Burp Suite Community Edition.
4. Identify and analyse common web application vulnerabilities.
5. Explain the technical causes, potential impacts and remediation of identified vulnerabilities.
6. Document practical testing procedures, evidence, findings and recommendations.
7. Demonstrate secure development practices by comparing vulnerable implementations with appropriate security controls.

## Project Components

The project consists of two connected components.

### 1. Security Assessment and Penetration Testing Academy

The academy serves as the educational and documentation platform. It will contain:

- Project introduction and overview.
- Cybersecurity learning materials.
- Web application security concepts.
- Authentication and session security lessons.
- Practical penetration testing instructions.
- Burp Suite installation and usage guidance.
- Links to practical exercises.
- Vulnerability explanations and remediation guidance.
- Testing documentation and project findings.

### 2. Probe – Practical Vulnerable Web Application

**Probe** is the working name for the deliberately vulnerable web application developed as the practical testing environment for the academy.

It is intended to simulate a realistic web-based customer or account portal, allowing learners to interact with application features and investigate security weaknesses through actual HTTP requests and responses.

Application features include:

- User registration and login.
- User dashboard.
- Account profile and settings.
- Password recovery.
- Multi-factor authentication features.
- OTP verification.
- Session management.
- Other authentication-related workflows.

Probe is a practical component of the wider capstone project, not the entire academy.

## Proposed Technology Stack

The following technologies are proposed for the implementation and deployment of the project. The stack will be updated as development progresses.

| Component | Proposed Technology |
|---|---|
| Academy frontend | HTML5, CSS3, JavaScript |
| Academy hosting | GitHub Pages |
| Probe frontend | HTML5, CSS3, JavaScript |
| Probe hosting | Cloudflare Pages |
| Backend/API | Cloudflare Pages Functions |
| Database | Cloudflare D1 (SQLite) |
| Security testing | Burp Suite Community Edition |
| Version control | Git |
| Source code repository | GitHub |

### Technology and Framework Explanation

- **HTML5:** Provides the structure and content of the web pages.
- **CSS3:** Handles styling, layout and responsive presentation.
- **JavaScript:** Provides client-side functionality and interactive application features.
- **Cloudflare Pages:** Hosts the practical Probe web application.
- **Cloudflare Pages Functions:** Provides server-side functionality and API endpoints.
- **Cloudflare D1:** Stores the application's synthetic user accounts, exercise data and other required lab information.
- **GitHub Pages:** Hosts the academy's educational website and documentation.
- **Burp Suite Community Edition:** Supports interception, inspection and manual testing of application traffic.
- **Git and GitHub:** Support source code management, version control and project documentation.

The initial implementation will use standard web technologies rather than introducing an unnecessarily complex frontend framework.

## Proposed Hosting and System Architecture

The project uses a two-part hosting arrangement to separate the educational platform from the practical vulnerable application.

```text
                  LEARNER / ASSESSOR
                         |
                         |
              +----------+----------+
              |                     |
              v                     v
     GITHUB PAGES              BURP SUITE
     Academy Website           Community Edition
              |                     |
              |                     |
              v                     |
       Learning Materials            |
       Security Lessons              |
       Lab Instructions              |
              |                     |
              v                     v
           LAB LINK ----------> CLOUDFLARE PAGES
                                    |
                                    v
                             PROBE WEB APPLICATION
                                    |
                                    v
                           CLOUDFLARE PAGES
                               FUNCTIONS
                                    |
                                    v
                             CLOUDFLARE D1
                                DATABASE
```

### Hosting Arrangement

**Academy website – GitHub Pages**

The educational platform will be hosted using GitHub Pages. This provides a publicly accessible website through GitHub's standard hosting address.

**Practical application – Cloudflare Pages**

Probe will be deployed separately using Cloudflare Pages, making the practical testing environment accessible through its Cloudflare-provided web address.

**Backend – Cloudflare Pages Functions**

Pages Functions will handle server-side application operations and API requests.

**Database – Cloudflare D1**

D1 will provide database storage for the practical application using SQLite.

The academy website will link directly to the corresponding Probe practical exercises so learners can move from a lesson to its associated lab.

This arrangement is intended to make the project accessible to tutors and assessors through web links without requiring them to clone the repository or install the application locally.

## Practical Security Assessment

The practical component will focus on identifying and understanding web application security weaknesses in a controlled environment.

Proposed areas of investigation include:

1. Username enumeration.
2. Weak password authentication and inadequate login protections.
3. Multi-factor authentication weaknesses.
4. OTP verification vulnerabilities.
5. Password reset vulnerabilities.
6. Session management weaknesses.
7. Authentication workflow and logic flaws.
8. SQL injection affecting authentication.
9. Client-side authentication weaknesses.

The final practical exercise list and implementation details will be documented as the application develops.

## Security Testing Tools

### Burp Suite Community Edition

Burp Suite Community Edition will be the primary practical web security testing tool.

It will be used to:

- Intercept HTTP requests and responses.
- Inspect application traffic.
- Modify requests for controlled security testing.
- Examine authentication and session behaviour.
- Investigate application responses.
- Collect evidence of identified vulnerabilities.

Testing will be restricted to the deliberately vulnerable application developed for this project and other explicitly authorised environments.

## Project Methodology

The project will follow a practical development and security assessment process:

1. **Planning and requirements analysis:** Define the project objectives, scope and practical learning requirements.
2. **Design:** Plan the academy structure, application features and system architecture.
3. **Development:** Build the educational platform and practical vulnerable application.
4. **Deployment:** Host the academy and practical application using the proposed hosting platforms.
5. **Security testing:** Conduct controlled security assessments using Burp Suite Community Edition.
6. **Vulnerability analysis:** Document the vulnerabilities, their root causes and potential impacts.
7. **Remediation:** Explain and demonstrate appropriate security improvements.
8. **Documentation and presentation:** Prepare testing evidence, findings, recommendations and project documentation.

## Project Deliverables

Expected project deliverables include:

- A publicly accessible cybersecurity academy website.
- A practical vulnerable web application.
- Structured web application security learning materials.
- Practical penetration testing exercises.
- Burp Suite testing demonstrations.
- Documented vulnerability findings.
- Sanitised request and response evidence.
- Security impact analysis.
- Remediation recommendations.
- Project documentation and final assessment presentation.

## Ethical and Legal Considerations

This project is developed for educational and cybersecurity training purposes.

All practical security testing will be conducted against the deliberately vulnerable application developed for this project or other environments where explicit authorisation has been granted.

The application will use synthetic accounts and test data. No unauthorised systems, real customer accounts or third-party applications will be targeted.

## Project Status

**Current stage:** Planning and initial repository setup.

The technology stack, hosting arrangement, application features and practical exercises described as proposed are subject to implementation and testing.

This section will be updated as the project progresses, with working links, screenshots, testing evidence and implementation details added when available.

## Project Repository

GitHub Repository:

https://github.com/Ireogueche/authentication-security-academy

## Academic Project Information

**Project Title:** Security Assessment and Penetration Testing Academy – Divinegift Ireogueche's Cybersecurity Capstone Project

**Programme:** Tech4Youth Advanced ICT Skills Training Programme

**Training Track:** Cybersecurity

**Project Category:** Cybersecurity / Web Application Security Assessment and Penetration Testing

**Project Type:** Practical Capstone Project

**Developer:** Divinegift Ireogueche
