# Spectral Backend: Ask Coherence Engine

Measure the clarity and structure of written asks using spectral analysis of parse trees.

**Status**: Production-ready · **License**: MIT · **Cost**: Free (open source)

## What It Does

Given an ask (a question or request), the spectral backend:

1. **Parses** it into a semantic structure (ICM tokenizer)
2. **Analyzes** the structure using eigenvalue decomposition
3. **Scores** coherence on a 0–100 scale
4. **Routes** to appropriate modes (Ground, Flow, Learn, etc.)
5. **Suggests** refinements to improve clarity

**Example:**

```
Input:  "I want to build an AI that understands coherence"
Output: 
  coherence: 72%
  dominant_mode: "flow"
  lambda_1: 2.45
  spectral_gap: 1.2
```

## How It Works

### 1. ICM Tokenization

Parses asks into conceptual tokens with explicit boundaries:

```
"I want to build an AI"
→ [START Entity:0] I [END Entity:0]
  [START Action:1] want [END Action:1]
  [START Action:2] build [END Action:2]
  [START Entity:3] AI [END Entity:3]
```

**Token types**: Entity, Action, Property, Goal, Context

### 2. Weighted Adjacency Matrix

Builds a graph where tokens are nodes and semantic relationships are weighted edges:

| Edge type | Weight | Meaning |
|-----------|--------|---------|
| Intra-group | 0.9 | Tokens in same semantic unit |
| Inter-group | 0.6 | Transitions between units |
| Modifier | 0.7 | Adjectives/properties |
| Context | 0.4 | Peripheral information |

### 3. Eigenvalue Decomposition

Computes the dominant eigenvalue (λ₁) using power iteration:

- **High λ₁** (> 2.0): Tightly integrated ideas, clear structure
- **Low λ₁** (< 1.5): Fragmented, loose connections
- **Spectral gap** (λ₁ − λ₂): Strength of dominant structure

### 4. Coherence Score

Maps λ₁ to coherence (0–100):

```
coherence = 100 × (λ₁ − 1.13) / (3.18 − 1.13)
```

**Calibration**: Tested on 100 hand-rated asks. Correlation: 0.37 (moderate predictor).

### 5. Mode Activation

Eigenvector components activate 12 reasoning modes:

```
v₁ = [0.15, 0.08, 0.12, 0.25, ...]
      ↓     ↓     ↓     ↓
    Ground Know  See   Flow  ...
```

Dominant mode = highest activation component.

## Architecture

### Frontend (Next.js)

- **`/alice`**: Ask input page
- **`/alice-result`**: Results + coherence feedback widget
- **`/studio`**: Interactive refinement engine

### Backend (Cloudflare Worker)

- **`/api/spectral/analyze`**: Core analysis endpoint
- **`/api/spectral/feedback`**: Save user coherence ratings
- **`/api/spectral/stats`**: Calibration progress

### Deployment

- **Frontend**: Cloudflare Pages
- **Backend**: Cloudflare Workers
- **Database**: D1 (optional, for feedback storage)

## Getting Started

### 1. Clone and install

```bash
git clone https://github.com/diegorincon/alice.git
cd alice
npm install
```

### 2. Run locally

```bash
npm run dev
# Open http://localhost:3000/alice
```

### 3. Test the API

```bash
curl -X POST http://localhost:3000/api/spectral/analyze \
  -H "Content-Type: application/json" \
  -d '{"text":"I want to build an AI that understands coherence"}'
```

### 4. Deploy to Cloudflare

See [INSTALL.md](./INSTALL.md) for full deployment guide.

## API Reference

### POST `/api/spectral/analyze`

Analyze ask text for coherence and mode routing.

**Request:**
```json
{
  "text": "I want to build an AI that understands coherence"
}
```

**Response:**
```json
{
  "text": "...",
  "spectral_gap": 1.2,
  "eigenvalues": [2.45, 1.25],
  "frequency": 7.25,
  "confidence": 0.72,
  "structure_clarity": 0.72
}
```

### POST `/api/spectral/feedback`

Save user coherence rating for calibration.

**Request:**
```json
{
  "ask_text": "...",
  "lambda_1": 2.45,
  "spectral_gap": 1.2,
  "coherence_predicted": 72,
  "coherence_rated": 75,
  "confidence_rating": 0.9,
  "user_notes": "Clear and well-structured"
}
```

**Response:**
```json
{
  "id": "uuid",
  "status": "saved",
  "coherence_predicted": 72,
  "coherence_rated": 75,
  "error": 3
}
```

### GET `/api/spectral/stats`

Get calibration statistics.

**Response:**
```json
{
  "total_entries": 347,
  "entries_with_rating": 128,
  "correlation": 0.51,
  "rmse": 15.3,
  "needs_recalibration": false
}
```

## Calibration

### Current state

- **Dataset**: 100 test asks (coherence range: 5–88)
- **λ₁ range**: 1.13–3.18
- **Correlation**: 0.37 (moderate)
- **RMSE**: 18.5
- **MAE**: 14.2

### Improving calibration

1. Collect user ratings via feedback widget
2. Run recalibration script:
   ```bash
   node calibrate.js
   ```
3. Review new LAMBDA_MIN/LAMBDA_MAX
4. Deploy updated worker

Target: 500+ labeled asks for > 0.60 correlation.

## Use Cases

### 1. Ask Clarity Scoring

Before someone asks for help, measure how clear their request is.

```javascript
const analysis = await analyzeText(ask)
if (analysis.structure_clarity < 0.5) {
  console.log("Please clarify your ask")
}
```

### 2. Interactive Refinement (Studio 2.0)

Help users improve their asks iteratively:

```
1. User enters ask
2. System scores coherence
3. User sees suggestions (if coherence < 75)
4. User applies suggestion
5. System re-analyzes
6. Repeat until coherence > 75
```

### 3. Mode Routing

Route users to the mode that best helps their situation:

```javascript
const analysis = await analyzeText(ask)
const dominantMode = modeRouter.activate(
  tokens,
  analysis.eigenvector_1
).dominant_mode
// Route to /modes/[dominantMode]
```

### 4. Content Moderation

Flag unclear requests before they reach support:

```javascript
if (analysis.coherence < 30) {
  return "Your request is unclear. Please be more specific."
}
```

## Performance

- **Latency**: 5–50 ms per ask (depends on ask length)
- **Bundle size**: ~70 KB (gzipped: ~13 KB)
- **Memory**: < 10 MB per request
- **Concurrency**: Unlimited (Cloudflare Workers)
- **Cost**: Free (on Cloudflare's free tier)

## Limitations

- **Moderate correlation** (0.37): λ₁ is a reasonable but imperfect predictor of coherence
- **English-only**: Tokenizer and suggestions tailored to English
- **No semantic understanding**: Uses syntactic structure, not meaning
- **Calibration needed**: Different ask domains may need separate calibration

## Roadmap

- [ ] D1 database integration
- [ ] Auto-recalibration pipeline
- [ ] Admin dashboard
- [ ] Domain-specific models (technical vs. personal asks)
- [ ] Multi-language support
- [ ] Semantic weighting of edges

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.

**Quick start:**
```bash
git checkout -b feature/your-idea
npm install
npm run dev
# Make changes
npm run test
git commit -m "Add feature: ..."
git push origin feature/your-idea
# Open pull request
```

## References

- **Displacement framework**: https://zenodo.org/records/21403447
- **Phronesis modes**: Ground, Know, See, Flow, Grow, Ignite, Learn, Connect, Transform, Integrate, Receive, Reflect
- **Eigenvalue decomposition**: https://en.wikipedia.org/wiki/Eigendecomposition_of_a_matrix
- **Spectral analysis**: https://en.wikipedia.org/wiki/Spectral_analysis

## License

MIT © 2026 Diego Rincon

## Support

- **Issues**: https://github.com/diegorincon/alice/issues
- **Discussions**: https://github.com/diegorincon/alice/discussions
- **Email**: degibug@icloud.com

---

Built with ❤️ for clearer thinking.
