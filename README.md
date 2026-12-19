# 🇮🇳 Yojna Setu V2 — Government Scheme Discovery Assistant

[![Java](https://img.shields.io/badge/Java-21%20LTS-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)](https://openjdk.org/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2.12-6DB33F?style=for-the-badge&logo=springboot)](https://spring.io/projects/spring-boot)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Supabase-336791?style=for-the-badge&logo=postgresql)](https://supabase.com/)
[![Groq](https://img.shields.io/badge/LLM-Groq-F55036?style=for-the-badge)](https://groq.com/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker)](https://www.docker.com/)

Yojna Setu is a conversational government-scheme discovery assistant. Its intended architecture separates natural-language profile extraction from deterministic Java eligibility rules, so an LLM does not make the final eligibility decision.

> **Project status:** Check the setup steps, tests, configuration, and deployment evidence in this repository before treating any feature or security claim as production-verified.

## Try the interactive demo

[Launch Yojna Setu](https://yojna-setu-demo.onrender.com/) · [Offline HTML](https://yojna-setu-demo.onrender.com/Yojna-Setu.html)

Use **Download offline demo** at the bottom of the hosted page to keep a self-contained copy. Open it in a browser without a server. No login, cloud account or API keys are needed.

1. Choose **Farmer** and review the fictional profile. Select **Find matches**.
2. Search for **PM-KISAN** and open the result to inspect each rule and the sample checklist.
3. Choose **Edit profile**, change the annual income to **3 lakh**, and search under **Other schemes**. The income check now explains why the result moved.
4. Choose **Start over** to clear the profile or try the guided questions in English, Hindi or Hinglish. Scheme text is in English.

The browser runs a JavaScript simulation against 82 records extracted from the repository’s V2 SQL seed. Dates, descriptions, benefits and thresholds are illustrative, not current policy guidance. No application is submitted. The page keeps the profile in memory and makes no backend calls. The Java application, PostgreSQL, Groq and Twilio are separate integrations.

### Rebuild the static demo

From the project root with Node.js 20 or later, run the following commands. No npm packages are required.

```sh
node --test scripts/catalogue.test.mjs
node scripts/build.mjs
```

Open `dist/index.html` or publish only the `dist` directory. The static host runs both commands on each deployment. For browser regression tests, install Python Playwright, run `python -m playwright install chromium` and then `python scripts/browser_test.py`. The browser test covers 360px and 1440px widths.

## Quick Links

- **Spring Boot chat demo:** after starting the application, open [http://localhost:8080/demo.html](http://localhost:8080/demo.html).
- [Portfolio case study](docs/v2/PORTFOLIO.md)
- [System architecture](docs/v2/ARCHITECTURE.md)
- [Threat model](docs/v2/THREAT_MODEL.md)
- [Legacy audit](docs/YOJNA_SETU_FORENSIC_AUDIT.md)
- [Testing notes](docs/v2/TESTING.md)
- [Infrastructure verification](docs/v2/PHASE_F3_INFRASTRUCTURE_VERIFICATION.md)

## Key Design Ideas

| Area | Approach |
|---|---|
| Eligibility | Deterministic Java rules evaluate the extracted profile |
| AI boundary | LLM output should be validated before it enters application logic |
| Persistence | PostgreSQL with versioned database migrations |
| Messaging | WhatsApp integration with a browser-demo path |
| Security | Authentication, request validation, rate limits, and privacy-aware logging |

## Technology Stack

- **Backend:** Java 21, Spring Boot
- **Database & migrations:** PostgreSQL, Flyway, Hibernate
- **AI:** Groq API for language-model integration
- **Messaging:** Twilio WhatsApp API and browser demo
- **Security & operations:** Spring Security, rate limiting, Actuator, structured logging

## Spring Boot setup

### Prerequisites

- Java 21
- Git
- A Groq API key for AI-backed flows
- Docker (optional)

### 1. Clone the repository

```bash
git clone https://github.com/shivam-shukla888/Yojna-Setu.git
cd Yojna-Setu
```

### 2. Configure environment variables

Review `.env.example` and configure the required values locally. **Never commit real API keys, database passwords, or production secrets.**

### 3. Run tests and start the application

```bash
./mvnw clean test
./mvnw spring-boot:run
```

Then open `http://localhost:8080/demo.html` if the demo is enabled by the current configuration.

### Docker

If the repository's Docker Compose configuration is present and configured, run:

```bash
docker compose up --build
```

## Documentation

- [Database schema](docs/v2/DATABASE.md)
- [Conversation engine](docs/v2/CONVERSATION_ENGINE.md)
- [Eligibility engine](docs/v2/ELIGIBILITY_ENGINE.md)
- [AI boundary and prompt-injection protection](docs/v2/AI_BOUNDARY.md)
- [WhatsApp and media pipeline](docs/v2/WHATSAPP.md)
- [Privacy engineering](docs/v2/PRIVACY.md)
- [Deployment guide](docs/v2/DEPLOYMENT.md)
- [Test documentation](docs/v2/TESTING.md)
- [Final verification report](docs/v2/FINAL_VERIFICATION_REPORT.md)

## Important Notes

- Eligibility recommendations should be verified against authoritative scheme rules; the assistant is not an official government service.
- Security and compliance claims should be supported by reproducible tests and evidence. Do not interpret documentation alone as proof of certification or legal compliance.
