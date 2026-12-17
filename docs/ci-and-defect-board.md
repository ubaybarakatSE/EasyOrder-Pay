# EasyOrder-Pay CI Pipeline and Defect Board

## 1. Continuous Integration

GitHub Actions runs the quality workflow when code is pushed,
a pull request is opened, or a manual workflow is started.

The pipeline includes:

1. Repository checkout.
2. Node.js environment setup.
3. Dependency installation.
4. Automated unit tests.
5. Test coverage generation.
6. Docker image build.
7. Trivy container vulnerability scan.
8. Dependency review on pull requests.

The test and coverage jobs must pass before the Docker
build and scan job can proceed.

## 2. Dependency Management

Dependabot checks npm dependencies and GitHub Actions
dependencies weekly.

Dependency Review checks dependency changes in pull requests
and rejects high-severity or critical vulnerabilities.

## 3. Defect Management

The GitHub Projects board follows this lifecycle:

New -> Triaged -> In Progress -> In Review
-> Verified -> Closed / Rejected

## 4. Severity

- Critical: The application or an important function is unusable.
- High: An important feature is seriously affected.
- Medium: A feature has a problem but a workaround exists.
- Low: A minor issue with limited impact.

## 5. Priority

- P1: Urgent.
- P2: High.
- P3: Medium.
- P4: Low.

## 6. Defect Verification

The responsible developer implements the fix.
A reviewer checks the changes.
The defect is retested before it is marked Verified.
Invalid and duplicate reports are closed with a reason.

## 7. SonarQube Status

SonarQube analysis and quality-gate integration are deferred
because the local SonarQube environment is not operational.

They must not be considered completed until a successful
analysis and quality-gate check are demonstrated.
