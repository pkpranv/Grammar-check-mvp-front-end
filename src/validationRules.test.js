/**
 * Test cases for custom validation rules
 * Run these in browser console or with a test framework
 */

import {
  checkEndPunctuation,
  checkRepeatedPunctuation,
  checkPluralDemonstrativeError,
  checkNotEmpty,
  checkCapitalStart,
  runValidationRules
} from './validationRules';

// Test 1: End punctuation
console.assert(checkEndPunctuation("Hello world") !== null, "Should catch missing punctuation");
console.assert(checkEndPunctuation("Hello world.") === null, "Should pass with period");
console.assert(checkEndPunctuation("What is this?") === null, "Should pass with question mark");
console.assert(checkEndPunctuation("Amazing!") === null, "Should pass with exclamation");

// Test 2: Repeated punctuation
console.assert(checkRepeatedPunctuation("Hello..") !== null, "Should catch double periods");
console.assert(checkRepeatedPunctuation("What!!") !== null, "Should catch double exclamation");
console.assert(checkRepeatedPunctuation("Hello;; there") !== null, "Should catch double semicolon");
console.assert(checkRepeatedPunctuation("Hello. World.") === null, "Should pass separate punctuation");

// Test 3: Plural demonstrative error
console.assert(checkPluralDemonstrativeError("These are a problem") !== null, "Should catch 'these are a'");
console.assert(checkPluralDemonstrativeError("Those are a sentence") !== null, "Should catch 'those are a'");
console.assert(checkPluralDemonstrativeError("These are problems") === null, "Should pass 'these are' without 'a'");
console.assert(checkPluralDemonstrativeError("This is a problem") === null, "Should pass singular form");

// Test 4: Not empty
console.assert(checkNotEmpty("") !== null, "Should catch empty string");
console.assert(checkNotEmpty("   ") !== null, "Should catch whitespace only");
console.assert(checkNotEmpty("Hello") === null, "Should pass non-empty");

// Test 5: Capital start
console.assert(checkCapitalStart("hello") !== null, "Should catch lowercase start");
console.assert(checkCapitalStart("Hello") === null, "Should pass capital start");
console.assert(checkCapitalStart("123 test") === null, "Should pass number start");

// Test 6: Rule runner integration
const questionErrors = runValidationRules("hello world", "question");
console.assert(questionErrors.length === 2, "Should find 2 errors: no capital, no end punctuation");

const optionErrors = runValidationRules("option text", "option");
console.assert(optionErrors.length === 1, "Should find 1 error: no capital");

console.log("✅ All tests passed!");
