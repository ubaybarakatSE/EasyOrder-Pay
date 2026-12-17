# Phase 1 Formative Feedback — Response Plan

This file records how the professor's Phase 1 feedback will be addressed. The items below are not evidence of completed Phase 2 tool configuration. Toolchain corrections must be recorded as change requests in the personal repository before implementation, as required by the project brief.

| Feedback item | Required response | Where it will be addressed | Status at application baseline |
|---|---|---|---|
| 1. Computing environment | State actual application stack, Docker images, CI, configuration items and justify SonarQube Set-up A or B. | `README.md`, implementation note, Docker and SonarQube configuration; CR-01. | Application stack selected as plain HTML, CSS and JavaScript. Docker image and CI are Phase 2 work. SonarQube setup remains a group decision to confirm. |
| 2. GQM and measurable objectives | Convert each quality objective into Goal–Question–Metric statements and map it to measurable tool metrics. | Updated objective/metric/tool traceability matrix; CR-02. | Phase 1 objectives are mapped to application logic and test areas in `phase1-alignment.md`. Final GQM and SonarQube gate values still need formal confirmation. |
| 3. Risk analysis | Record likelihood and impact separately; include OWASP Top 10, CWE Top 25 and process risks; map each mitigation to a design element. | Updated risk register and implementation note; CR-03. | Existing Phase 1 risks are preserved in `phase1-alignment.md`, including the prototype limitations. Likelihood/impact breakdown and security taxonomy mapping remain to be completed. |
| 4. SCM plan | Add semantic versioning, baselines, release tags, CODEOWNERS and a documented change-request-to-merge process. | GitHub repository settings, `CODEOWNERS`, changelog, release tag and change records; CR-04. | Not configured in this application baseline. It is planned as IM1 work. |
| 5. Reviews and testing | Define review/audit timing, participants, entry/exit criteria, test techniques, coverage targets and Docker test environment. | Test plan, CI workflow, evidence and implementation note; CR-05. | Business logic unit tests are included. Full review/audit schedule, Docker environment and coverage evidence remain Phase 2 work. |
| 6. Defect management | Define severity/priority, response targets, lifecycle, fix verification and SonarQube-to-GitHub issue handling. | Issue templates, labels, GitHub Projects board and implementation note; CR-06. | No defect board is created in this application baseline. Phase 2 work must reconcile the Phase 1 lifecycle with the lifecycle required by the course brief. |
| 7. Quality toolchain | Define pipeline stages/failure rules, quality gate, profile, Docker architecture, board columns and complete traceability. | GitHub Actions, SonarQube, Docker files, Projects board and traceability matrix; CR-07. | Application logic and unit tests are present. Pipeline, gate, profile, Docker, board and evidence links are not yet implemented. |
| 8. Documentation and feedback | Define frequency and format of feedback; record reviewed/changed/rejected AI suggestions; include repository link, feedback response and contribution statement. | Individual implementation note, AI-use log, repository README and document-control/change log; CR-08. | This response plan and a Phase 1 alignment note are included. Individual repository link, contribution statement, feedback cadence and AI-use log must be completed during Phase 2. |

## Application-level decisions made for the baseline

- The application uses static HTML, CSS and JavaScript and can be opened directly in a modern browser.
- Sample menu data is stored in JavaScript. Orders and menu changes are persisted in browser localStorage.
- No database, backend, payment provider, authentication service or external API is included.
- The application demonstrates the features named in Phase 1. Detailed behavior not specified in Phase 1 is documented as an implementation assumption in `phase1-alignment.md`.
- This baseline is a local academic prototype. It is not a production deployment and does not prove multi-device reliability, real authentication, real-time synchronization or production payment security.
