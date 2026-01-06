# Question Quality Control MVP - Frontend

> Automated quality control system for MCQ question creation with multi-layer validation

## Overview

This is a React-based frontend application that provides **real-time validation** for educational question creation. It uses a cascading validation approach combining frontend rules, grammar checking, and spell checking to ensure high-quality content before submission.

---

## Features

✅ **Multi-layer validation** (Custom → Grammar → Spelling)
✅ **Real-time feedback** (600ms debounce)
✅ **One-click fixes** for common errors
✅ **Deterministic frontend rules** (no AI, fast)
✅ **Clean, simple UI** with error highlighting
✅ **Production-ready** and testable

---

## Architecture

### Validation Flow

```
User Input (Question)
        ↓
   Empty Check
        ↓
┌──────────────────────────┐
│  1. Custom Frontend Rules │
│  (Instant, Deterministic) │
└──────────────────────────┘
        ↓ (if pass)
┌──────────────────────────┐
│  2. LanguageTool API      │
│  Grammar & Punctuation    │
│  Port: 8010               │
└──────────────────────────┘
        ↓ (if pass)
┌──────────────────────────┐
│  3. Spellcheck API        │
│  Deep Spelling Check      │
│  Port: 8020               │
└──────────────────────────┘
        ↓
   Display Errors
```

### Custom Frontend Rules

**1. End Punctuation Check**
- Ensures sentences end with `.`, `?`, or `!`
- Auto-fix: Adds period at end

**2. Repeated Punctuation Check**
- Catches patterns like `!!`, `..`, `;;`
- Auto-fix: Removes duplicates

**3. Plural Demonstrative Grammar Check**
- Catches "These are a..." / "Those are a..."
- Manual fix required (context-dependent)

**4. Capital Letter Check** (for options)
- Ensures text starts with capital letter
- Auto-fix: Capitalizes first character

---

## Server Requirements

### 1. LanguageTool Server (Port 8010)

**Purpose:** Grammar, punctuation, and basic spelling validation

**Endpoint:**
```
POST http://localhost:8010/v2/check
Content-Type: application/x-www-form-urlencoded

Body:
text=<text>&language=en
```

**Response Format:**
```json
{
  "matches": [
    {
      "message": "Error description",
      "offset": 10,
      "length": 4,
      "replacements": [
        { "value": "suggested fix" }
      ],
      "rule": {
        "issueType": "grammar" | "misspelling"
      }
    }
  ]
}
```

**Setup:**
- Install LanguageTool server
- Run on port 8010
- Ensure CORS is enabled or use Vite proxy (included)

---

### 2. Spellcheck Server (Port 8020)

**Purpose:** Deep spelling validation using pyspellchecker

**Endpoint:**
```
POST http://localhost:8020/spellcheck
Content-Type: application/json

Body:
{
  "text": "Text to check"
}
```

**Response Format:**
```json
{
  "errors": [
    {
      "word": "misspelled",
      "suggestion": "misspelled",
      "candidates": ["misspelled", "mis-spelled"]
    }
  ],
  "count": 1
}
```

**Setup:**
- Python backend with pyspellchecker
- Run on port 8020
- Ensure CORS is enabled or use Vite proxy (included)

---

## Installation & Setup

### Prerequisites

- Node.js (v16+)
- npm or yarn
- LanguageTool server running on port 8010
- Spellcheck server running on port 8020

### Frontend Setup

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

The app will run on `http://localhost:5173`

---

## Project Structure

```
grammar-mvp-frontend/
├── src/
│   ├── App.jsx                    # Main component with validation logic
│   ├── validationRules.js         # Custom frontend validation rules
│   ├── validationRules.test.js    # Test cases for rules
│   └── main.jsx                   # App entry point
├── vite.config.js                 # Vite config with API proxies
├── package.json                   # Dependencies
├── index.html                     # HTML template
└── README.md                      # This file
```

---

## Configuration

### Vite Proxy (CORS Handling)

The `vite.config.js` includes proxy configuration to avoid CORS issues:

```javascript
proxy: {
  '/api/languagetool': {
    target: 'http://localhost:8010',
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/api\/languagetool/, '')
  },
  '/api/spellcheck': {
    target: 'http://localhost:8020',
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/api\/spellcheck/, '')
  }
}
```

---

## How It Works

### 1. User Input
- User types in the question textarea
- 600ms debounce prevents excessive API calls

### 2. Validation Cascade

**Step 1: Custom Rules (Instant)**
- Runs pure JavaScript validation
- Checks: punctuation, format, grammar patterns
- If errors found → Display immediately, skip API calls

**Step 2: LanguageTool Check**
- Only runs if custom rules pass
- Checks: grammar, punctuation, typos
- If errors found → Display them, skip spellcheck

**Step 3: Spellcheck**
- Only runs if LanguageTool passes
- Deep spelling validation
- If errors found → Display them

**Step 4: Clean State**
- All checks passed → No errors shown
- Ready for submission

### 3. Error Display

**Custom Errors:**
```
⚠ Sentence must end with punctuation
💡 Suggested fix: Add a full stop at the end of the sentence.
[✓ Apply Fix]  ← Click to auto-fix
```

**API Errors:**
```
⚠ Possible spelling mistake: "recieved"
Click to fix → [received] [relieved]  ← Click to apply
```

### 4. Fix Application

- **Auto-fix (Custom):** Direct text transformation
- **Click-to-fix (API):** Replaces exact text position
- **Manual fix:** Some errors require user intervention

---

## Usage Examples

### Example 1: Missing Punctuation

**Input:**
```
What is the capital of France
```

**Error:**
```
⚠ Sentence must end with punctuation (., ?, or !)
💡 Suggested fix: Add a full stop at the end of the sentence.
[✓ Apply Fix]
```

**After Fix:**
```
What is the capital of France.
```

---

### Example 2: Repeated Punctuation

**Input:**
```
This is amazing!!
```

**Error:**
```
⚠ Repeated punctuation found: "!!"
💡 Suggested fix: Use a single punctuation mark.
[✓ Apply Fix]
```

**After Fix:**
```
This is amazing!
```

---

### Example 3: Grammar Error

**Input:**
```
He go to school everyday
```

**Error (from LanguageTool):**
```
⚠ The pronoun 'He' is usually used with a third-person or past tense verb.
Click to fix → [goes] [went]
```

---

### Example 4: Spelling Error

**Input:**
```
The government is responsible
```

*If "government" is misspelled as "goverment":*

**Error (from Spellcheck):**
```
⚠ Possible spelling mistake: "goverment"
Click to fix → [government]
```

---

## Testing

### Manual Testing

1. **Empty State:**
   - Leave textarea blank → No errors shown

2. **Custom Rules:**
   - Type: `hello world` → Missing punctuation + lowercase
   - Click fix → `Hello world.`

3. **Grammar:**
   - Type: `He go to school.` → Grammar error from LanguageTool

4. **Spelling:**
   - Type: `This is a sentense.` → Spelling error from Spellcheck

### Automated Testing

Run the test assertions in browser console:
```javascript
import * as rules from './src/validationRules.js';
// See validationRules.test.js for test cases
```

---

## API Troubleshooting

### LanguageTool Issues

**Problem:** Connection refused on port 8010

**Solutions:**
- Check if LanguageTool server is running
- Verify port 8010 is not blocked
- Check proxy configuration in `vite.config.js`

### Spellcheck Issues

**Problem:** Connection refused on port 8020

**Solutions:**
- Check if Python backend is running
- Verify pyspellchecker is installed
- Check proxy configuration in `vite.config.js`

### CORS Errors

**Problem:** CORS policy blocking requests

**Solutions:**
- Ensure Vite dev server is running (proxy handles CORS)
- Restart dev server after config changes
- Check browser console for detailed CORS errors

---

## Development Notes

### Adding New Rules

1. Create rule function in `src/validationRules.js`:
```javascript
export function checkMyRule(text) {
  if (/* condition */) {
    return {
      source: "custom",
      type: "format" | "grammar",
      message: "Error message",
      field: "question" | "option",
      suggestion: "How to fix",
      autoFix: (text) => /* fixed text */ // Optional
    };
  }
  return null;
}
```

2. Add to rule runner:
```javascript
const rules = [
  checkEndPunctuation,
  checkMyRule, // Add here
  ...
];
```

3. Test thoroughly before deploying

---

## Performance

- **Custom validation:** < 1ms (pure JS)
- **LanguageTool:** ~50-200ms (depends on text length)
- **Spellcheck:** ~30-100ms (depends on text length)
- **Total (worst case):** ~300ms for full validation cascade

---

## Technology Stack

**Frontend:**
- React 18
- Vite 5
- Vanilla CSS (inline styles)

**APIs:**
- LanguageTool (Java-based grammar checker)
- pyspellchecker (Python spelling library)

**Build Tools:**
- Vite (dev server, bundler, proxy)
- ESM modules

---

## Future Enhancements

- [ ] Add support for multiple choice options validation
- [ ] Implement solution validation
- [ ] Add answer correctness checking
- [ ] Support for mathematical notation
- [ ] Export validation reports
- [ ] Bulk validation for multiple questions
- [ ] Integration with Claude API for advanced validation
- [ ] Undo/Redo functionality
- [ ] Keyboard shortcuts

---

## License

Internal EdTech project - All rights reserved

---

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review browser console logs
3. Verify all servers are running
4. Check network tab for API failures

---

## Changelog

**v1.0.0** - Initial MVP Release
- Custom frontend validation rules
- LanguageTool integration
- Spellcheck API integration
- One-click fix functionality
- Clean UI with error highlighting
