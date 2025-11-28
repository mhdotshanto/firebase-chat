# Design Document

## Overview

This design addresses the critical security issue of Firebase service account credentials committed to git history. The solution involves three main components: cleaning git history using BFG Repo-Cleaner, migrating Firebase Admin initialization to use environment variables, and ensuring proper gitignore configuration.

## Architecture

The solution follows a three-phase approach:

1. **Git History Cleanup**: Remove the sensitive file from all commits using BFG Repo-Cleaner
2. **Code Migration**: Update Firebase Admin initialization to read from environment variables
3. **Prevention**: Ensure gitignore rules prevent future commits

### Component Flow

```
Environment Variables (.env)
    ↓
Firebase Admin Initialization (src/firebase/admin.ts)
    ↓
Firebase Admin SDK
```

## Components and Interfaces

### 1. Git History Cleanup

**Tool**: BFG Repo-Cleaner (faster and simpler than git filter-branch)

**Process**:
- Clone a fresh bare repository
- Run BFG to remove `firebase-service-account.json`
- Clean up and force push

**Commands**:
```bash
git clone --mirror <repo-url>
java -jar bfg.jar --delete-files firebase-service-account.json <repo-name>.git
cd <repo-name>.git
git reflog expire --expire=now --all
git gc --prune=now --aggressive
git push --force
```

### 2. Firebase Admin Configuration

**Current Implementation**:
```typescrip