##Import DAMap Boilerplate into an Existing Git Repository
Execute the following commands from the root of your existing repository.

```shell
# 1. Add DAMap boilerplate remote
git remote add boilerplate https://github.com/atherashraf/damap-boilerplate.git

# 2. Fetch the boilerplate
git fetch boilerplate master

# 3. Import the boilerplate foundation
git restore --source=boilerplate/master --staged --worktree -- .

# 4. Initialize DAMap submodule
git submodule update --init --recursive

# 5. Verify the repository
git remote -v
git submodule status
git status --short

# 6. Install dependencies
npm ci

# 7. Build the application
npm run build

# 8. Commit the foundation
git commit -m "Initialize application using DAMap boilerplate"

# 9. Push the current branch
git push -u origin HEAD
```

### Prerequisites
- Existing repository is initialized and connected to GitHub.
- Existing source code is backed up.
- Current working branch is prepared for migration.
- Local environment files are protected.
  Important: Step 3 replaces the existing tracked application files with the boilerplate foundation; it is not a merge. Check for local file conflicts before executing it.

### Benefits
- Preserves existing repository history.
- Preserves the original origin remote.
- Automatically configures DAMap as a Git submodule.
- Uses the exact DAMap version recorded in the boilerplate.
- Requires no manual copying, ZIP archive or separate boilerplate clone.