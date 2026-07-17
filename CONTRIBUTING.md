# Contributing to Alice & Spectral Backend

Thank you for your interest in contributing! This guide explains how to get involved.

## What We Welcome

- **Bug reports**: Issues with coherence scoring, tokenization, or mode routing
- **Feature requests**: New suggestion types, improved calibration approaches
- **Code improvements**: Performance optimizations, cleaner algorithms
- **Documentation**: Better guides, examples, translations
- **Test data**: Additional asks for calibration (especially domain-specific)
- **Deployment guides**: Instructions for new platforms (Docker, K8s, etc.)

## What We're Building

**Alice** is an ask → mode routing system based on spectral reasoning.

**Core components:**
- **Spectral Analyzer**: Measures ask coherence using eigenvalue decomposition
- **ICM Tokenizer**: Custom grammar for parsing asks
- **Mode Router**: Maps asks to 12 phronesis modes (Ground, Know, See, Flow, etc.)
- **Studio 2.0**: Interactive refinement engine for improving ask clarity

## Development Setup

### Prerequisites
- Node.js 18+
- TypeScript
- Git

### Local development

```bash
# Clone the repo
git clone https://github.com/your-username/alice.git
cd alice

# Install dependencies
npm install

# Run tests
npm test

# Run dev server
npm run dev

# Build for production
npm run build
```

### Project structure

```
.
├── worker/                    # Cloudflare Worker (backend)
│   ├── src/
│   │   ├── spectral-analyzer.ts   # Core spectral logic
│   │   ├── spectral.ts            # API endpoints
│   │   └── index.ts               # Router
│   └── wrangler.toml
├── app/                       # Next.js frontend
│   ├── alice/                 # Ask input page
│   ├── alice-result/          # Results + feedback
│   └── studio/                # Studio 2.0 refinement
├── components/                # Reusable React components
│   ├── Alice.tsx
│   ├── CoherenceFeedback.tsx
│   └── ...
├── lib/                       # Shared utilities
│   ├── spectral-client.ts     # API client
│   ├── studio-suggestions.ts  # Rule-based suggestions
│   └── alice.ts               # Mode routing logic
└── calibration-dataset.json   # Test data (100 asks)
```

## Making Changes

### 1. Fork and branch

```bash
# Fork the repo on GitHub, then:
git clone https://github.com/your-username/alice.git
git checkout -b feature/your-feature-name
```

### 2. Make changes

- Follow existing code style
- Add tests for new features
- Update relevant docs
- Run `npm run build` to verify compilation

### 3. Test locally

```bash
npm run dev
# Open http://localhost:3000/alice to test
```

### 4. Commit and push

```bash
git add .
git commit -m "Brief description of changes

More detailed explanation if needed.
- Specific change 1
- Specific change 2
"
git push origin feature/your-feature-name
```

### 5. Create a pull request

- Title: Concise summary (50 chars max)
- Description: What changed and why
- Link any related issues
- Request review from maintainers

## Contribution Guidelines

### Code Quality
- Use TypeScript (no `any` types)
- Format with Prettier: `npm run format`
- Lint with ESLint: `npm run lint`
- Write self-documenting code (clear variable names, minimal comments)

### Testing
- Unit tests for new functions
- Integration tests for API endpoints
- Add test data to `calibration-dataset.json` if appropriate

### Documentation
- Update README.md for user-facing changes
- Update INSTALL.md for deployment changes
- Add inline comments only for non-obvious logic
- Document new endpoints in API reference

### Commit Messages
```
Verb (add/fix/improve/refactor/docs/test): Brief description

Longer explanation of why this change is needed and how it works.
- Bullet point 1
- Bullet point 2
```

Good examples:
- `fix: correct coherence calculation when spectral_gap < 0.5`
- `improve: reduce tokenization time by 40% with regex caching`
- `add: new suggestion type for vague verb detection`
- `docs: add self-hosting guide for Kubernetes`

## Reporting Issues

### Bug reports

Include:
- What you were doing
- What you expected
- What happened instead
- Environment (Node version, OS, browser if applicable)
- Error messages or logs

Example:
```
Title: Coherence score is 0 for all asks

I'm testing the spectral analyzer on asks with clear structure.
Expected: coherence > 50 for well-formed asks
Actual: coherence = 0 for all inputs
Environment: Node 18.16.0, macOS 14.1, spectral-backend v1.0.0
Error: None, just returns 0
```

### Feature requests

Include:
- Current behavior
- Desired behavior
- Why it matters
- Possible implementation approach (if you have ideas)

## Areas for Contribution

### High priority
- [ ] D1 database integration (save feedback to Cloudflare D1)
- [ ] Recalibration pipeline (auto-retrain when 200+ new labeled asks collected)
- [ ] Admin dashboard (`/admin/spectral-calibration`)
- [ ] Docker deployment guide

### Medium priority
- [ ] Domain-specific calibration (technical asks vs. personal asks)
- [ ] Improved suggestion algorithm (currently rule-based; could be smarter)
- [ ] Web UI for calibration tool
- [ ] Performance optimizations for large ask batches

### Low priority (nice-to-have)
- [ ] Mobile app
- [ ] Browser extension
- [ ] Integration with other platforms (Slack, Discord)
- [ ] Visualization of coherence improvements over time

## Getting Help

- **Questions?** Open a discussion on GitHub
- **Bug?** File an issue with [bug] tag
- **Feature idea?** Start a discussion first
- **Want to discuss approach?** Comment on related issue

## Code of Conduct

Be respectful, inclusive, and constructive. We welcome all backgrounds and perspectives.

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing! 🎉
