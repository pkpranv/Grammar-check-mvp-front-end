/**
 * Custom frontend validation rules for exam question creation.
 * All rules are deterministic, fast, and return clear fix suggestions.
 */

/**
 * Rule 1: Sentence must end with proper punctuation
 * Why: Editorial standards require complete sentences
 */
export function checkEndPunctuation(text) {
  const trimmed = text.trim();
  if (!trimmed) return null; // Empty check handled separately

  const lastChar = trimmed[trimmed.length - 1];
  const validEndings = ['.', '?', '!'];

  if (!validEndings.includes(lastChar)) {
    return {
      source: "custom",
      type: "format",
      message: "Sentence must end with punctuation (., ?, or !)",
      field: "question",
      suggestion: "Add a full stop at the end of the sentence.",
      autoFix: (originalText) => originalText.trim() + '.'
    };
  }

  return null;
}

/**
 * Rule 2: No repeated punctuation marks
 * Why: Prevents typos and enforces clean formatting
 */
export function checkRepeatedPunctuation(text) {
  // Match any punctuation character repeated 2+ times
  const repeatedPattern = /([.,;:!?])\1+/g;
  const match = text.match(repeatedPattern);

  if (match) {
    return {
      source: "custom",
      type: "format",
      message: `Repeated punctuation found: "${match[0]}"`,
      field: "question",
      suggestion: "Use a single punctuation mark.",
      autoFix: (originalText) => originalText.replace(/([.,;:!?])\1+/g, '$1')
    };
  }

  return null;
}

/**
 * Rule 3: Plural demonstratives + "are a" + singular noun is grammatically wrong
 * Why: Common error pattern that slips past basic checkers
 * Examples to catch: "These are a sentence", "Those are a problem"
 */
export function checkPluralDemonstrativeError(text) {
  // Pattern: "these/those" + "are a" (case insensitive)
  // This catches the specific error pattern
  const pattern = /\b(these|those)\s+are\s+a\s+/i;
  const match = text.match(pattern);

  if (match) {
    const demonstrative = match[1].toLowerCase();
    const singular = demonstrative === 'these' ? 'This' : 'That';

    return {
      source: "custom",
      type: "grammar",
      message: `"${match[1]} are a" is incorrect grammar`,
      field: "question",
      suggestion: `Change to "${singular} is a..." (singular) OR "${match[1]} are..." without "a" (plural)`
    };
  }

  return null;
}

/**
 * Rule 4: Text must not be empty
 * Why: Required field validation
 */
export function checkNotEmpty(text) {
  if (!text || text.trim().length === 0) {
    return {
      source: "custom",
      type: "format",
      message: "This field cannot be empty",
      field: "question",
      suggestion: "Enter a valid sentence."
    };
  }

  return null;
}

/**
 * Rule 5: Option text must start with capital letter
 * Why: Editorial standards for multiple choice options
 */
export function checkCapitalStart(text) {
  const trimmed = text.trim();
  if (!trimmed) return null; // Empty check handled separately

  const firstChar = trimmed[0];

  // Check if first character is a letter and if it's lowercase
  if (/[a-z]/.test(firstChar)) {
    return {
      source: "custom",
      type: "format",
      message: "Option must start with a capital letter",
      field: "option",
      suggestion: "Start the option with a capital letter.",
      autoFix: (originalText) => {
        const trimmed = originalText.trim();
        return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
      }
    };
  }

  return null;
}

/**
 * Rule runner: Executes all validation rules
 * @param {string} text - Text to validate
 * @param {string} fieldType - "question" or "option"
 * @returns {Array} Array of error objects
 */
export function runValidationRules(text, fieldType = "question") {
  const errors = [];

  if (fieldType === "question") {
    // Rules for question field
    // Note: Empty check is handled at component level
    const rules = [
      checkEndPunctuation,
      checkRepeatedPunctuation,
      checkPluralDemonstrativeError
    ];

    for (const rule of rules) {
      const error = rule(text);
      if (error) {
        errors.push({ ...error, field: fieldType });
      }
    }
  } else if (fieldType === "option") {
    // Rules for option fields
    // Note: Empty check is handled at component level
    const rules = [
      checkCapitalStart,
      checkRepeatedPunctuation
    ];

    for (const rule of rules) {
      const error = rule(text);
      if (error) {
        errors.push({ ...error, field: fieldType });
      }
    }
  }

  return errors;
}
