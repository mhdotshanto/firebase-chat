# Requirements Document

## Introduction

This feature addresses a critical security vulnerability where Firebase service account credentials have been committed to the git repository. The system must remove these secrets from git history, prevent future commits of sensitive data, and migrate to a secure environment-based configuration approach.

## Glossary

- **Service Account Credentials**: JSON file containing private keys and authentication details for Firebase Admin SDK
- **Git History**: The complete record of all commits in the repository
- **Environment Variables**: Configuration values stored outside the codebase, typically in `.env` files
- **BFG Repo-Cleaner**: A tool designed to remove sensitive data from git history
- **Force Push**: A git operation that overwrites remote repository history

## Requirements

### Requirement 1

**User Story:** As a developer, I want to remove committed secrets from git history, so that sensitive credentials are not exposed in the repository.

#### Acceptance Criteria

1. WHEN the git history cleanup is performed THEN the system SHALL remove all instances of `firebase-service-account.json` from all commits
2. WHEN the cleanup is complete THEN the system SHALL verify that no sensitive credentials remain in any commit
3. WHEN pushing the cleaned history THEN the system SHALL use force push to update the remote repository

### Requirement 2

**User Story:** As a developer, I want to migrate Firebase credentials to environment variables, so that sensitive data is not stored in the codebase.

#### Acceptance Criteria

1. WHEN the application initializes Firebase Admin SDK THEN the system SHALL read credentials from environment variables
2. WHEN environment variables are missing THEN the system SHALL provide clear error messages indicating which variables are required
3. WHEN credentials are loaded THEN the system SHALL construct the service account object from individual environment variables
4. WHEN the application runs in different environments THEN the system SHALL support loading credentials without requiring JSON files in the repository

### Requirement 3

**User Story:** As a developer, I want to ensure the `.gitignore` file prevents future commits of sensitive files, so that secrets cannot be accidentally committed again.

#### Acceptance Criteria

1. WHEN a developer attempts to commit files in `/src/res/` directory THEN git SHALL ignore these files
2. WHEN a developer attempts to commit `.env` files THEN git SHALL ignore these files
3. WHEN the `.gitignore` rules are applied THEN the system SHALL prevent all service account JSON files from being tracked


