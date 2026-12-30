# DAMap Update

## Purpose

This directory provides a staging area for proposed enhancements
to the DAMap framework.

Contributors can develop, test and submit framework improvements
without requiring write access to the official DAMap repository.

## Directory Structure

Proposed files must follow the same relative folder hierarchy
as the official DAMap framework under src/libs/damap.

## Import Aliases

- @damap: Official DAMap framework.
- @damap_update: Proposed framework enhancements.

The @damap_update alias does not automatically override @damap imports.

## Contribution Guidelines

1. Copy only the files requiring modification.
2. Preserve the original DAMap folder hierarchy.
3. Record the original DAMap commit used for development.
4. Maintain backward compatibility.
5. Avoid application-specific dependencies.
6. Include appropriate tests.
7. Submit proposed enhancements for maintainer review.

## Approval and Integration

Once a proposed enhancement is approved:

1. Integrate the changes into the official DAMap repository.
2. Commit and push the framework changes.
3. Update the application's DAMap submodule reference.
4. Replace @damap_update imports with @damap imports.
5. Remove the corresponding proposed files from this directory.

