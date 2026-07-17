# Publishing Alice to GitHub

Ready to make Alice open source on GitHub? Follow these steps.

## Prerequisites

1. GitHub account (https://github.com)
2. Git installed locally
3. Current directory: `/Users/diegorincon/phronesis-world`

## Step 1: Create GitHub Repository

### Option A: GitHub CLI (fastest)

```bash
# Install GitHub CLI
brew install gh

# Authenticate
gh auth login

# Create new repo
gh repo create alice \
  --public \
  --description "Spectral reasoning backend for clear thinking" \
  --homepage https://phronesis.world

# Result: Repository created at https://github.com/your-username/alice
```

### Option B: GitHub Web UI

1. Go to https://github.com/new
2. Repository name: `alice`
3. Description: `Spectral reasoning backend for clear thinking`
4. Public
5. **Do NOT** initialize with README (we have one)
6. Click "Create repository"

## Step 2: Add Remote and Push

```bash
# Navigate to project
cd /Users/diegorincon/phronesis-world

# Add GitHub remote
git remote add origin https://github.com/YOUR_USERNAME/alice.git

# Verify remote
git remote -v
# Should show:
# origin  https://github.com/YOUR_USERNAME/alice.git (fetch)
# origin  https://github.com/YOUR_USERNAME/alice.git (push)

# Push to GitHub
git branch -M main
git push -u origin main

# Verify
echo "Repository pushed!"
git remote show origin
```

## Step 3: Verify Publication

```bash
# Check repo exists
open https://github.com/YOUR_USERNAME/alice

# Verify files are there
curl -s https://api.github.com/repos/YOUR_USERNAME/alice | jq .

# Test clone
git clone https://github.com/YOUR_USERNAME/alice /tmp/alice-test
cd /tmp/alice-test
npm install
npm run build
```

## Step 4: Setup Repository Settings

### Branch Protection (Recommended)

```bash
# Require pull request reviews before merge
gh repo edit --enable-merge-commit --require-code-review

# Protect main branch
gh api repos/YOUR_USERNAME/alice/branches/main/protection \
  -X PUT \
  -f required_pull_request_reviews='{"dismiss_stale_reviews":true,"require_code_owner_reviews":false,"required_approving_review_count":1}'
```

### Add Topics

```bash
# Tag the repo for discoverability
gh repo edit --add-topic spectral-analysis
gh repo edit --add-topic coherence
gh repo edit --add-topic reasoning
gh repo edit --add-topic open-source
gh repo edit --add-topic cloudflare
```

### Enable Features

```bash
# Enable Discussions (for Q&A)
gh repo edit --enable-discussions

# Enable Issues (for bug reports)
gh repo edit --enable-issues

# Setup security & analysis
# Done in: Settings → Code security & analysis
```

## Step 5: Create GitHub Pages (Optional)

Host documentation at `alice.YOUR_USERNAME.github.io`:

```bash
# Create gh-pages branch
git checkout --orphan gh-pages
git rm -rf .

# Create simple homepage
cat > index.md <<'EOF'
# Alice - Spectral Reasoning Backend

[View Documentation](./README_SPECTRAL.md)
[Installation Guide](./INSTALL.md)
[Contributing](./CONTRIBUTING.md)

---

Measure the clarity of your written asks using spectral analysis.
EOF

# Push to GitHub Pages
git add index.md
git commit -m "Add GitHub Pages homepage"
git push -u origin gh-pages

# Enable in Settings → Pages
# Branch: gh-pages, folder: / (root)
```

## Step 6: Add CI/CD (GitHub Actions)

### Automatic Testing on Push

```bash
# Create workflow
mkdir -p .github/workflows
cat > .github/workflows/test.yml <<'EOF'
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run build
      - run: npm test
EOF

git add .github/workflows/test.yml
git commit -m "Add GitHub Actions CI workflow"
git push origin main
```

### Deployment on Release

```bash
# Create release workflow
cat > .github/workflows/deploy.yml <<'EOF'
name: Deploy

on:
  release:
    types: [published]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run build
      - name: Deploy to Cloudflare
        run: npm run worker:deploy
        env:
          CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}
EOF

git add .github/workflows/deploy.yml
git commit -m "Add deployment workflow"
git push origin main
```

## Step 7: Create First Release

```bash
# Create a release tag
git tag -a v1.0.0 -m "Initial open-source release

- Spectral reasoning backend with ICM tokenizer
- Coherence scoring via eigenvalue decomposition
- Studio 2.0 interactive refinement
- Mode routing to 12 phronesis modes
- Calibrated on 100-ask dataset
- Deployed to Cloudflare Workers
- Ready for self-hosting (Docker, Kubernetes, etc.)
"

# Push tag to GitHub
git push origin v1.0.0

# Create release via CLI
gh release create v1.0.0 \
  --title "Alice v1.0.0" \
  --notes "Initial open-source release of Spectral Backend"

# Or via web UI:
# Go to https://github.com/YOUR_USERNAME/alice/releases/new
# Tag: v1.0.0
# Title: Alice v1.0.0
# Description: (paste from above)
```

## Step 8: Add Badges to README

Update main README.md:

```markdown
# Alice

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![GitHub stars](https://img.shields.io/github/stars/YOUR_USERNAME/alice)](https://github.com/YOUR_USERNAME/alice)
[![Tests](https://github.com/YOUR_USERNAME/alice/workflows/Tests/badge.svg)](https://github.com/YOUR_USERNAME/alice/actions)
[![Discord](https://img.shields.io/badge/Discord-Join-blue)](https://discord.gg/your-discord)

Spectral reasoning backend for measuring ask coherence.

[Documentation](./README_SPECTRAL.md) · [Installation](./INSTALL.md) · [Contributing](./CONTRIBUTING.md)
```

## Step 9: Announce Release

### Social Media

```
🎉 Excited to announce Alice is now open source!

Spectral reasoning backend for measuring written clarity.

- Coherence scoring via eigenvalue decomposition
- Interactive refinement (Studio 2.0)
- 12-mode reasoning router
- Deployed on Cloudflare Workers
- MIT licensed, free to self-host

🔗 GitHub: https://github.com/YOUR_USERNAME/alice
📖 Docs: https://github.com/YOUR_USERNAME/alice#readme
🚀 Deploy: https://github.com/YOUR_USERNAME/alice/blob/main/INSTALL.md

Contributions welcome! #OpenSource #AI #Reasoning
```

### GitHub Discussions

Create a "Welcome" post:

```
# Welcome to Alice!

Alice is an open-source spectral reasoning backend for measuring the clarity of written asks.

**Quick links:**
- 📖 [Documentation](./README_SPECTRAL.md)
- 🚀 [Installation](./INSTALL.md)
- 🤝 [Contributing](./CONTRIBUTING.md)

**What can you do here?**
- 💬 Ask questions
- 🐛 Report bugs (via Issues)
- 💡 Suggest features
- 📚 Share examples & use cases

Looking forward to building with you!
```

## Step 10: Monitor & Maintain

```bash
# Watch for issues
gh issue list

# Review pull requests
gh pr list

# Check stars and activity
open https://github.com/YOUR_USERNAME/alice/pulse

# Update local copy
git pull origin main
```

## Next Steps

1. **Set up Discord** (for community)
   - Create server
   - Add server URL to GitHub repository
   - Update CONTRIBUTING.md with Discord link

2. **Create GitHub Project** (for tracking)
   - GitHub Projects → New project
   - Add issues for Phase 2 roadmap

3. **Submit to directories**
   - Product Hunt (when ready)
   - Hacker News (Show HN)
   - Awesome Lists (awesome-ai, awesome-ml)

4. **Write blog post**
   - Explain motivation
   - Show examples
   - Link to GitHub

## Troubleshooting

### "git push rejected"

```bash
# Check remote
git remote -v

# Force update (if needed)
git push -u origin main --force
```

### "Repository not found"

```bash
# Verify GitHub CLI auth
gh auth status

# Re-authenticate if needed
gh auth login
```

### "Files not showing on GitHub"

```bash
# Verify pushed commits
git log --oneline

# Check what's on remote
git ls-remote origin main

# Force push if needed
git push -u origin main --force
```

## Success Checklist

- [ ] Repository created on GitHub
- [ ] Code pushed to main branch
- [ ] LICENSE file visible
- [ ] README.md shows correctly
- [ ] CONTRIBUTING.md accessible
- [ ] INSTALL.md has working instructions
- [ ] CI/CD workflows running
- [ ] First release created (v1.0.0)
- [ ] Badges added to README
- [ ] Repository topics added
- [ ] Community announcement posted

🎉 Alice is now open source!

---

**GitHub Repository**: https://github.com/YOUR_USERNAME/alice
**License**: MIT
**Status**: Active, accepting contributions
