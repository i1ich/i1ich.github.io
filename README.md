# i1ich.github.io

Personal landing page for **Ilia Doinikov**, Senior Backend & AI Engineer (Java · Spring Boot · AWS · LLM), remote from Montevideo, Uruguay (UTC-3). Available now.

Java since 2020. Four years full-time (Dec 2022 – Nov 2026) on Spring Boot services on AWS for a Caterpillar laboratory platform (Comtek), where I also built the team's AI tooling: MCP integrations, PR review bots measured over ~1,000 PRs, and daily AI analysis of alarms and logs.

🔗 **Live:** https://i1ich.github.io/

## What's here

| Path | Purpose |
|---|---|
| `index.html` | The landing page: experience timeline, AI-in-production and backend case studies, independent projects, skills, contact. Self-contained, no build step. Light and dark themes (follows the system setting, with a toggle). |
| `cobro-qr.html` | A live, working copy of the **Cobro QR · Uruguay** tool. Hosted here so the QR codes resolve to a public HTTPS URL (which the tool requires to work on other phones). |
| `photolist/` | Short URL `/photolist` that redirects to the PhotoList LATAM live demo. |
| `tests/` | Checks for all pages and for the Cobro QR payment links. See [tests/README.md](tests/README.md). |

Static site, served directly by GitHub Pages from `main`: a push to `main` publishes it. No framework, no build.

## Working on it

```
python -m http.server 4173   # then open http://localhost:4173
node --test                  # Node 20+, nothing to install
```

- Each page is one self-contained file. Colors and fonts are CSS variables at the top of it; in `index.html` the light palette is listed twice (system setting and manual toggle), so change both.
- A new section in `index.html` needs an `id`. To put it in the menu, add a link inside `#tabs`; the highlight follows by itself.
- In `cobro-qr.html`, the link format is frozen because printed QR codes depend on it. New optional fields are fine; renaming or re-encoding is not.
- Opened from disk (`file://`), `cobro-qr.html` asks for a public address: a QR with a local path would not work on another phone.

### Interface references

Three interactions are adapted from recordings in [Open UI](https://github.com/21ar/open-ui). Only the behavior and timing are reused, not code or assets. All of them switch off with "reduce motion".

| Interaction | Reference |
|---|---|
| New theme grows out of the toggle as a circle | Snippets 059, Blinkit |
| Copy confirmation hops up and stretches into a toast | Snippets 078, Duolingo |
| Menu highlight slides to the current section | Snippets 047, Dropset (timing curve) |

## Independent projects

- **[PhotoList LATAM](https://github.com/i1ich/photolist-latam)**: photo-to-listing product. A vision LLM identifies the item, one click opens its MercadoLibre resale prices. React/TypeScript PWA, Java 21 on AWS Lambda, API Gateway, DynamoDB, S3, AWS CDK. Idea to production in three weeks. [Live demo](https://i1ich.github.io/photolist).
- **LeaseLens**: LLM analysis of rental contracts with a golden-set evaluation gate in CI (at least 80% recall, zero invented quotes); timing-out endpoint redesigned as an async job.
- **Guardia** (in progress): LangGraph agent for incident triage on CloudWatch alarms, with read-only tools, redaction, token budgets and a DynamoDB checkpointer on AWS Lambda.
- **Event integration platform**: Apache Kafka, Kafka Streams (exactly-once v2), Debezium CDC, Avro with Schema Registry, retry topics, DLQ and replay; end-to-end tests on Testcontainers.
- **[mate-ledger](https://github.com/i1ich/mate-ledger)** (learning project): simulated payments core with a double-entry ledger, idempotent payment API, signed webhooks and bank reconciliation. Java 21, Spring Boot, PostgreSQL, Go.
- **[chivito-cluster](https://github.com/i1ich/chivito-cluster)** (learning project): Spring Boot services on a local Kubernetes cluster, with CPU and queue-lag autoscaling compared under load. Helm, Argo CD, KEDA, Prometheus, Grafana.
- **Cobro QR · Uruguay**: zero-backend tool to get paid without dictating an account number. [Open it](https://i1ich.github.io/cobro-qr.html).

## Contact

[Email](mailto:ilia.doinikov.00@gmail.com) · [LinkedIn](https://www.linkedin.com/in/ilia-doinikov-d) · [GitHub](https://github.com/i1ich)
