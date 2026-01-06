
import { useEffect, useState } from "react";
import { runValidationRules } from "./validationRules";

const LANGUAGETOOL_URL = "/api/languagetool/v2/check";
const SPELLCHECK_URL = "/api/spellcheck/spellcheck";

async function checkGrammar(text) {
  const res = await fetch(LANGUAGETOOL_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      text,
      language: "en",
    }),
  });

  return res.json();
}

async function checkSpelling(text) {
  const res = await fetch(SPELLCHECK_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ text }),
  });

  return res.json();
}

export default function App() {
  const [question, setQuestion] = useState("");
  const [errors, setErrors] = useState([]);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    // If blank, clear errors and don't validate
    if (!question.trim()) {
      setErrors([]);
      setChecking(false);
      return;
    }

    const timer = setTimeout(async () => {
      setChecking(true);

      // Step 1: Run custom frontend validation (instant, deterministic)
      const customErrors = runValidationRules(question, "question");
      console.log("Custom validation errors:", customErrors.length);

      if (customErrors.length > 0) {
        // Custom validation failed, show errors immediately
        setErrors(customErrors);
        setChecking(false);
        return;
      }

      // Step 2: Custom validation passed, check with LanguageTool
      try {
        const grammarResult = await checkGrammar(question);
        console.log("LanguageTool Response:", grammarResult);
        console.log("Grammar errors found:", grammarResult.matches?.length || 0);

        if (grammarResult.matches && grammarResult.matches.length > 0) {
          // Has grammar/punctuation errors, show them
          setErrors(grammarResult.matches);
        } else {
          // Step 3: No grammar errors, check spelling
          console.log("No grammar errors, checking spelling...");
          const spellResult = await checkSpelling(question);
          console.log("Spellcheck Response:", spellResult);
          console.log("Spelling errors found:", spellResult.count || 0);

          if (spellResult.errors && spellResult.errors.length > 0) {
            // Transform spelling errors to match display format
            const spellingErrors = spellResult.errors.map(err => ({
              message: `Possible spelling mistake: "${err.word}"`,
              shortMessage: "Spelling",
              word: err.word,
              replacements: err.candidates.map(c => ({ value: c })),
              type: "spelling",
            }));
            setErrors(spellingErrors);
          } else {
            setErrors([]);
          }
        }
      } catch (e) {
        console.error("Error checking:", e);
      }
      setChecking(false);
    }, 600);

    return () => clearTimeout(timer);
  }, [question]);

  function applyFix(error, replacementValue) {
    if (error.source === "custom" && error.autoFix) {
      // Custom validation with autoFix function
      const fixed = error.autoFix(question);
      setQuestion(fixed);
    } else if (error.type === "spelling") {
      // Spelling error: find and replace the word
      // Escape special regex characters and use word boundaries
      const escapedWord = error.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const wordRegex = new RegExp(`\\b${escapedWord}\\b`, 'gi'); // Case insensitive
      const fixed = question.replace(wordRegex, replacementValue);
      setQuestion(fixed);
      console.log('Spelling fix applied:', error.word, '→', replacementValue);
    } else {
      // Grammar/punctuation error: use offset and length
      const offset = error.offset;
      const length = error.length;
      const fixed = question.slice(0, offset) + replacementValue + question.slice(offset + length);
      setQuestion(fixed);
      console.log('Grammar fix applied at offset:', offset);
    }
  }

  return (
    <div style={{ maxWidth: 900, margin: "40px auto", fontFamily: "Arial" }}>
      <h2>Question Quality Frontend MVP</h2>

      <label>Question</label>
      <textarea
        rows={4}
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        style={{ width: "100%", marginBottom: 20 }}
      />

      {checking && <p>Checking grammar…</p>}

      {errors.length > 0 && (
        <div style={{
          border: "1px solid #ffcdd2",
          background: "#ffebee",
          padding: "15px",
          borderRadius: "5px",
          marginBottom: "20px"
        }}>
          <h4 style={{ margin: "0 0 10px 0", color: "#c62828" }}>
            Issues Found ({errors.length})
          </h4>
          <ul style={{ margin: 0, paddingLeft: "20px" }}>
            {errors.map((e, i) => (
              <li key={i} style={{ marginBottom: "10px", color: "#333" }}>
                <strong>{e.message}</strong>

                {/* Custom validation suggestions */}
                {e.source === "custom" && (
                  <div style={{
                    marginTop: "5px",
                    padding: "8px",
                    background: "#fff3e0",
                    borderLeft: "3px solid #ff9800",
                    fontSize: "14px"
                  }}>
                    <div><strong>💡 Suggested fix:</strong> {e.suggestion}</div>
                    {e.autoFix && (
                      <button
                        onClick={() => applyFix(e)}
                        style={{
                          marginTop: "8px",
                          background: "#ff9800",
                          color: "white",
                          border: "none",
                          padding: "6px 12px",
                          cursor: "pointer",
                          borderRadius: "3px",
                          fontSize: "13px",
                          fontWeight: "bold"
                        }}
                      >
                        ✓ Apply Fix
                      </button>
                    )}
                  </div>
                )}

                {/* API-based replacements (clickable buttons) */}
                {e.replacements?.length > 0 && (
                  <div style={{ marginTop: "5px" }}>
                    <span style={{ fontSize: "14px", color: "#666" }}>Click to fix → </span>
                    {e.replacements.slice(0, 3).map((r, j) => (
                      <span key={j}>
                        {j > 0 && " "}
                        <button
                          onClick={() => {
                            console.log('Fix button clicked:', { error: e, replacement: r.value });
                            applyFix(e, r.value);
                          }}
                          style={{
                            background: "#4CAF50",
                            color: "white",
                            border: "none",
                            padding: "4px 10px",
                            cursor: "pointer",
                            borderRadius: "3px",
                            fontSize: "13px",
                            marginRight: "5px"
                          }}
                        >
                          {r.value}
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
