/*
 * APTct offline comparison engine.
 * Ported from Distance.java, PreProcessor.java and Character.java by Ishaan
 * Mishra in the original Auburn University APTct application. This preserves
 * the original character inventory, operation costs, vowel priority and ties.
 * Keep the original application's personal/academic, non-commercial notice.
 */
(function (root) {
  "use strict";

  const baseConsonants = [
    "b", "c", "d", "f", "g", "h", "j", "k", "l", "m", "n", "p", "q", "r",
    "s", "t", "v", "w", "x", "z", "B", "C", "D", "F", "G", "H", "J",
    "K", "L", "M", "N", "P", "Q", "R", "S", "T", "V", "W", "X", "Z",
    "p", "t", "k", "b", "d", "g", "s", "ʃ", "z", "ʒ", "f", "θ", "v", "ð",
    "h", "n", "m", "ŋ", "ʔ", "l", "r", "w", "j", "ɾ", "ʈ", "ɖ", "c", "ɟ",
    "q", "ɢ", "ɱ", "ɳ", "ɳ", "ɲ", "ŋ", "ɴ", "ʙ", "ʀ", "ⱱ", "ɽ", "ɸ", "β",
    "ʂ", "ʐ", "ç", "ʝ", "x", "ɣ", "χ", "ʁ", "ħ", "ʕ", "ɦ", "ɬ", "ɮ", "ʋ",
    "ɹ", "ɻ", "ɰ", "ɭ", "ʎ", "ʟ", "ʘ", "\u01C0", "ǃ", "ǂ", "\u01C1", "ɓ",
    "ɗ", "ʄ", "ɠ", "ʛ", "ʍ", "ɥ", "ʜ", "ʢ", "ʡ", "ɕ", "ʑ", "ɺ", "ɧ", "\u0261",
    "p\u032A", "b\u032A", "p\u0347", "b\u0347", "p\u0346", "b\u0346", "t\u033C",
    "d\u033C", "t\u0346\u032A", "d\u0346\u032A", "m\u030A\u0347", "m\u0347",
    "m\u0346\u0325", "m\u0346", "n\u030A\u033C", "n\u033C", "n\u0346\u032A\u0325",
    "n\u0346\u032A", "r\u033C", "r\u0346\u032A", "f\u0347", "v\u0347", "f\u0346",
    "v\u0346", "h\u0346\u032A", "\u0266\u0346\u032A", "θ\u033C", "ð\u033C",
    "θ\u0346\u032A", "ð\u0346\u032A", "θ\u0347", "ð\u0347", "\u2180\u0361r\u0346\u032A",
    "\u02A9", "\u02A9\u032C", "\u026C\u033C", "\u026E\u033C", "\u026C\u0346\u032A",
    "\u026E\u0346\u032A", "\uA78E", "\u02AA", "\u02AB", "m\u034B\u0325", "m\u034B",
    "\u0271\u034B\u0325", "\u0271\u034B", "n\u034B\u0325", "n\u034B",
    "\u0273\u034B\u0325", "\u0273\u034B", "\u0272\u034B\u0325", "\u0272\u034B",
    "\u014B\u034B\u0325", "\u014B\u034B", "\u006C\u033C", "\u006C\u0346\u032A",
    "\u02AC", "\u02AD", "\u0279\u033A", "\u0279\u0308", "s\u033B", "z\u033B",
    "t\u0361\u033C\u03B8\u033C", "\uA71F", "\uA71D\uA71F", "\u13E3", "\u01EB",
    "\u02A9\u033C", "\u026D\u0292", "\u019B", "\u019B\u032C", "\u029F\u0334",
    "\u029F\u0334\u032C", "\u029E", "\u03C1"
  ];

  const baseVowels = [
    "a", "e", "i", "o", "u", "y", "A", "E", "I", "O", "U", "Y",
    "i", "ɪ", "ɛ", "æ", "ɑ", "ʌ", "ɔ", "ʊ", "u", "ɝ", "ə", "ɚ", "n̩", "m̩", "l̩",
    "ɨ", "ʉ", "ɯ", "ɪ", "ʏ", "ø", "ɵ", "ʊ", "ɤ", "œ", "ɜ", "ɞ", "a", "ɐ", "ɶ",
    "ɑ", "ɒ", "\u0065", "\u0258", "\u006F", "\u0279\u0329"
  ];

  const diacritics = new Set([
    "\u02C8", "\u02CC", "\u0303", "\u034A", "\u034B", "\u02D0", "\u0325", "\u032C", "\u02B0",
    "\u031D", "\u031E", "\u031F", "\u0320", "\u031A", "\u0324", "\u0330", "\u0339", "\u031C",
    "\u0308", "\u033D", "\u032F", "\u02DE", "\u033C", "\u02B7", "\u02B2", "\u02E0", "\u02E4",
    "\u0318", "\u0319", "\u032A", "\u033A", "\u033B", "\u207F", "\u02E1", "\u030B", "\u02D1",
    "\u0301", "\u0304", "\u0300", "\u030F", "\u030C", "\u0302", "\u1DC4", "\u1DC5", "\u1DC8",
    "\u0306", "\u0334", "\u02BC", "\u034D", "\u0348", "\u0349", "\\", "\u034A", "\u034B",
    "\u034C", "\u2193", "\u02F1", "\u02F2", "\u034E", "\u0362", "\u02EC", "\u02ED", "\u02B0",
    ".", "\u007C", "\u2016", "‿", "ꜜ", "ꜛ", "↗", "↘", "\u0361", "\u035C", "\u0329"
  ]);
  const special = new Set(["*"]);
  const syllabic = "\u0329";

  function classifications() {
    // Both words share a context; comparisons never modify the base inventory.
    const consonants = new Set(baseConsonants);
    const vowels = new Set(baseVowels);
    return {
      consonants: consonants,
      vowels: vowels,
      isConsonant: function (token) { return consonants.has(token); },
      isVowel: function (token) { return vowels.has(token); },
      isConsOrVow: function (token) { return consonants.has(token) || vowels.has(token); },
      type: function (token) {
        if (consonants.has(token)) return "Consonant";
        if (vowels.has(token)) return "Vowel";
        if (diacritics.has(token)) return "Diacritic";
        if (special.has(token)) return "Special";
        throw new Error("Unknown character encountered - " + token);
      },
      editCost: function (token) {
        if (consonants.has(token) || vowels.has(token)) return 1;
        if (diacritics.has(token)) return 0.5;
        if (special.has(token)) return 1;
        throw new Error("Illegal character found - " + token);
      }
    };
  }

  function processSyllabic(tokens, chars) {
    const word = tokens.slice();
    for (let i = 1; i < word.length; i++) {
      if (word[i] !== syllabic) continue;
      let beforeIndex;
      if (chars.isConsonant(word[i - 1])) {
        beforeIndex = i - 1;
      } else if (chars.isVowel(word[i - 1])) {
        continue;
      } else if (i - 2 >= 0 && chars.isConsonant(word[i - 2])) {
        beforeIndex = i - 2;
      } else {
        continue;
      }
      const combinedVowel = word[beforeIndex] + syllabic;
      word[beforeIndex] = combinedVowel;
      chars.vowels.add(combinedVowel);
      word[i] = "$";
    }
    // The same placeholder removal and ordering as the original preprocessor.
    return word.filter(function (token) { return token !== "$"; });
  }

  function processTieBar(tokens, tieBar, chars) {
    const word = tokens.slice();
    for (let i = 1; i < word.length; i++) {
      if (word[i] !== tieBar) continue;
      let beforeIndex = -1;
      let afterIndex = -1;
      for (let offset = 1; offset <= 3; offset++) {
        if (i - offset >= 0 && chars.isConsOrVow(word[i - offset])) {
          beforeIndex = i - offset;
          break;
        }
      }
      if (beforeIndex < 0) continue;
      for (let offset = 1; offset <= 3; offset++) {
        if (i + offset < word.length && chars.isConsOrVow(word[i + offset])) {
          afterIndex = i + offset;
          break;
        }
      }
      if (afterIndex < 0) continue;
      const before = word[beforeIndex];
      const after = word[afterIndex];
      let targetSet;
      if (chars.isConsonant(before) && chars.isConsonant(after)) {
        targetSet = chars.consonants;
      } else if (chars.isVowel(before) && chars.isVowel(after)) {
        targetSet = chars.vowels;
      } else {
        continue;
      }
      const combined = before + tieBar + after;
      word[beforeIndex] = combined;
      word[i] = "$";
      word[afterIndex] = "$";
      targetSet.add(combined);
    }
    return word.filter(function (token) { return token !== "$"; });
  }

  function preprocess(tokens, chars) {
    return processTieBar(processTieBar(processSyllabic(tokens, chars), "\u0361", chars), "\u035C", chars);
  }

  function substitutionCost(first, second, chars) {
    if (first === second) return 0;
    const firstType = chars.type(first);
    const secondType = chars.type(second);
    if (firstType === "Diacritic" && secondType === "Diacritic") return 0.5;
    if (firstType === "Diacritic" || secondType === "Diacritic") return 1.5;
    if ((firstType === "Consonant" && secondType === "Vowel") ||
        (firstType === "Vowel" && secondType === "Consonant")) return 2;
    return 1;
  }

  function priorityWeight(first, second, chars) {
    return chars.isVowel(first) && chars.isVowel(second) ? -100 : 0;
  }

  function compare(firstTokens, secondTokens) {
    if (!Array.isArray(firstTokens) || !Array.isArray(secondTokens)) {
      throw new Error("Transcriptions must be arrays of character tokens.");
    }
    if (firstTokens.length === 0 || secondTokens.length === 0) {
      throw new Error("Please input both transcriptions!");
    }
    if (firstTokens.concat(secondTokens).some(function (token) { return typeof token !== "string"; })) {
      throw new Error("Every transcription token must be a string.");
    }
    const chars = classifications();
    const first = preprocess(firstTokens, chars);
    const second = preprocess(secondTokens, chars);
    const firstLength = first.length;
    const secondLength = second.length;
    const distance = Array.from({ length: firstLength + 1 }, function () {
      return new Float64Array(secondLength + 1);
    });
    const priority = Array.from({ length: firstLength + 1 }, function () {
      return new Float64Array(secondLength + 1);
    });
    for (let i = 1; i <= firstLength; i++) {
      const cost = chars.editCost(first[i - 1]);
      distance[i][0] = distance[i - 1][0] + cost;
      priority[i][0] = priority[i - 1][0] + cost;
    }
    for (let j = 1; j <= secondLength; j++) {
      const cost = chars.editCost(second[j - 1]);
      distance[0][j] = distance[0][j - 1] + cost;
      priority[0][j] = priority[0][j - 1] + cost;
    }
    for (let i = 1; i <= firstLength; i++) {
      for (let j = 1; j <= secondLength; j++) {
        const firstToken = first[i - 1];
        const secondToken = second[j - 1];
        const deletionCost = chars.editCost(firstToken);
        const insertionCost = chars.editCost(secondToken);
        const diagonalCost = substitutionCost(firstToken, secondToken, chars);
        const insertionPriority = priority[i][j - 1] + insertionCost;
        const diagonalPriority = priority[i - 1][j - 1] + diagonalCost + priorityWeight(firstToken, secondToken, chars);
        let chosenPriority = priority[i - 1][j] + deletionCost;
        let chosenDistance = distance[i - 1][j] + deletionCost;
        // Strict comparisons preserve deletion > insertion > diagonal on ties.
        if (chosenPriority > insertionPriority) {
          chosenPriority = insertionPriority;
          chosenDistance = distance[i][j - 1] + insertionCost;
        }
        if (chosenPriority > diagonalPriority) {
          chosenPriority = diagonalPriority;
          chosenDistance = distance[i - 1][j - 1] + diagonalCost;
        }
        priority[i][j] = chosenPriority;
        distance[i][j] = chosenDistance;
      }
    }

    const details = {
      firstAlignmentWord: [], secondAlignmentWord: [], operations: [],
      types: [], penalties: [], edits: []
    };
    let i = firstLength;
    let j = secondLength;
    while (i > 0 || j > 0) {
      const firstToken = i > 0 ? first[i - 1] : "";
      const secondToken = j > 0 ? second[j - 1] : "";
      const deletionCost = i > 0 ? chars.editCost(firstToken) : Infinity;
      const insertionCost = j > 0 ? chars.editCost(secondToken) : Infinity;
      const diagonalCost = i > 0 && j > 0 ? substitutionCost(firstToken, secondToken, chars) : Infinity;
      const insertionPriority = j > 0 ? priority[i][j - 1] + insertionCost : Infinity;
      const diagonalPriority = i > 0 && j > 0
        ? priority[i - 1][j - 1] + diagonalCost + priorityWeight(firstToken, secondToken, chars) : Infinity;
      let chosenPriority = i > 0 ? priority[i - 1][j] + deletionCost : Infinity;
      let operation = "d";
      if (chosenPriority > insertionPriority) {
        chosenPriority = insertionPriority;
        operation = "i";
      }
      if (chosenPriority > diagonalPriority) {
        operation = firstToken === secondToken ? "a" : "s";
      }
      details.operations.push(operation);
      if (operation === "d") {
        details.firstAlignmentWord.push(firstToken);
        details.secondAlignmentWord.push(" ");
        details.types.push(chars.type(firstToken));
        details.penalties.push(deletionCost);
        details.edits.push("Delete(" + firstToken + ")");
        i--;
      } else if (operation === "i") {
        details.firstAlignmentWord.push(" ");
        details.secondAlignmentWord.push(secondToken);
        details.types.push(chars.type(secondToken));
        details.penalties.push(insertionCost);
        details.edits.push("Insert(" + secondToken + ")");
        j--;
      } else {
        details.firstAlignmentWord.push(firstToken);
        details.secondAlignmentWord.push(secondToken);
        details.types.push(chars.type(firstToken) + " & " + chars.type(secondToken));
        details.penalties.push(diagonalCost);
        details.edits.push(operation === "a" ? "Align(" + firstToken + ")"
          : "Substitute[(" + firstToken + ")->(" + secondToken + ")]");
        i--;
        j--;
      }
    }
    Object.keys(details).forEach(function (key) { details[key].reverse(); });
    return { distance: distance[firstLength][secondLength], details: details };
  }

  const engine = Object.freeze({ compare: compare });
  root.APTCTEngine = engine;
  if (typeof module !== "undefined" && module.exports) module.exports = engine;
})(typeof window !== "undefined" ? window : globalThis);
