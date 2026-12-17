# Configuration Management Plan

## 1. Versioning

EasyOrder-Pay follows Semantic Versioning:

- MAJOR: Incompatible changes.
- MINOR: New backward-compatible functionality.
- PATCH: Backward-compatible bug fixes.

The initial application baseline is version 0.1.0.

## 2. Branching Strategy

- main: Stable and reviewed code.
- feature branches: New functionality.
- fix branches: Bug corrections.
- chore branches: Maintenance and configuration work.

Changes must be submitted through pull requests.

## 3. Change Control Process

1. Submit a change request through GitHub Issues.
2. Review its impact.
3. Approve or reject the request.
4. Create an appropriate branch.
5. Implement and test the change.
6. Open a pull request.
7. Obtain at least one approving review from another group member.
8. Ensure required quality checks pass.
9. Merge into main.

## 4. Code Ownership

The CODEOWNERS file identifies the repository owner responsible for reviewing project changes.

Another group member will provide the required independent pull-request approval.

## 5. Baselines and Releases

The initial application is maintained as the 0.1.0 baseline.

Important releases use Git tags following the format vMAJOR.MINOR.PATCH.

Each release must have a corresponding entry in CHANGELOG.md.

## 6. Configuration Status Accounting

Git commits, pull requests, release tags, GitHub Issues and workflow results provide the history of configuration changes.

## 7. Configuration Audits

The repository will be checked for:

- Changes made directly to main.
- Missing pull-request approvals.
- Missing quality-check results.
- Incorrect release tags.
- Untracked project configuration changes.
- Exposed passwords or access tokens.
