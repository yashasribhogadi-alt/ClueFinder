// Simple, deterministic text-matching utility for Lost & Found items.
// Compares title, description, category, and location without external AI APIs.

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'was',
  'near',
  'left',
  'found',
  'lost',
  'this',
  'that',
  'from',
  'into',
  'have',
  'has',
  'are',
  'item',
  'my',
  'in',
  'on',
  'at',
  'of',
  'to',
  'is',
  'it',
  'by',
  'or',
  'as',
  'an',
  'no',
  'extra',
  'verification',
  'clue',
  'provided',
]);

function normalizeWord(word) {
  const cleaned = word.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (cleaned.length > 3 && cleaned.endsWith('s')) {
    return cleaned.slice(0, -1);
  }
  return cleaned;
}

export function tokenize(text = '') {
  const words = String(text).split(/\s+/);
  const unique = new Set();

  for (const raw of words) {
    const token = normalizeWord(raw);
    if (token.length >= 2 && !STOP_WORDS.has(token)) {
      unique.add(token);
    }
  }

  return [...unique];
}

function getSharedTokens(tokensA, tokensB) {
  const setB = new Set(tokensB);
  return tokensA.filter((token) => setB.has(token));
}

export function scoreItemPair(sourceItem, candidateItem) {
  const reasons = [];

  // 1. Category comparison (up to 25 pts)
  let categoryScore = 0;
  const sourceCategory = String(sourceItem.category || '').trim().toLowerCase();
  const candCategory = String(candidateItem.category || '').trim().toLowerCase();
  if (sourceCategory && sourceCategory === candCategory) {
    categoryScore = 25;
    reasons.push(`Same category (${candidateItem.category})`);
  }

  // 2. Location comparison (up to 20 pts)
  let locationScore = 0;
  const sourceLoc = String(sourceItem.location || '').trim().toLowerCase();
  const candLoc = String(candidateItem.location || '').trim().toLowerCase();
  if (sourceLoc && sourceLoc === candLoc) {
    locationScore = 20;
    reasons.push(`Exact location match (${candidateItem.location})`);
  } else {
    const sharedLocWords = getSharedTokens(tokenize(sourceLoc), tokenize(candLoc));
    if (sharedLocWords.length > 0) {
      locationScore = Math.min(14, sharedLocWords.length * 7);
      reasons.push(`Similar location (${sharedLocWords.join(', ')})`);
    }
  }

  // 3. Title keyword similarity (up to 35 pts)
  const sourceTitleTokens = tokenize(sourceItem.title);
  const candTitleTokens = tokenize(candidateItem.title);
  const sharedTitleTokens = getSharedTokens(sourceTitleTokens, candTitleTokens);
  let titleScore = 0;
  if (sharedTitleTokens.length > 0) {
    const denom = Math.max(
      1,
      Math.min(sourceTitleTokens.length, candTitleTokens.length)
    );
    titleScore = Math.round((sharedTitleTokens.length / denom) * 35);
    reasons.push(
      `Matching title keywords (${sharedTitleTokens.slice(0, 4).join(', ')})`
    );
  }

  // 4. Description & clue keyword overlap (up to 20 pts)
  const sourceBodyTokens = tokenize(
    `${sourceItem.title || ''} ${sourceItem.description || ''} ${sourceItem.clue || ''}`
  );
  const candBodyTokens = tokenize(
    `${candidateItem.title || ''} ${candidateItem.description || ''} ${candidateItem.clue || ''}`
  );
  const sharedBodyTokens = getSharedTokens(sourceBodyTokens, candBodyTokens);
  let descriptionScore = 0;
  if (sharedBodyTokens.length > 0) {
    const denom = Math.max(
      1,
      Math.min(sourceBodyTokens.length, candBodyTokens.length)
    );
    descriptionScore = Math.round((sharedBodyTokens.length / denom) * 20);

    const extraKeywords = sharedBodyTokens.filter(
      (word) => !sharedTitleTokens.includes(word)
    );
    if (extraKeywords.length > 0) {
      reasons.push(
        `Shared description clues (${extraKeywords.slice(0, 4).join(', ')})`
      );
    }
  }

  const score = Math.min(
    100,
    categoryScore + locationScore + titleScore + descriptionScore
  );

  const explanation =
    reasons.length > 0
      ? `${reasons.join('; ')}.`
      : 'Partial attribute similarity.';

  return {
    score,
    explanation,
    matchedKeywords: sharedBodyTokens,
  };
}

export function findMatches(
  sourceItem,
  candidateItems,
  { minScore = 25, limit = 5 } = {}
) {
  const sourceId = String(sourceItem._id || sourceItem.id || '');
  const expectedType = sourceItem.type === 'lost' ? 'found' : 'lost';

  return candidateItems
    .filter((candidate) => {
      const candId = String(candidate._id || candidate.id || '');
      return candId !== sourceId && candidate.type === expectedType;
    })
    .map((candidate) => {
      const { score, explanation, matchedKeywords } = scoreItemPair(
        sourceItem,
        candidate
      );
      return {
        item: candidate,
        score,
        explanation,
        matchedKeywords,
      };
    })
    .filter((match) => match.score >= minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export function findAllMatchPairs(
  lostItems,
  foundItems,
  { minScore = 25, limit = 6 } = {}
) {
  const pairs = [];

  for (const lostItem of lostItems) {
    for (const foundItem of foundItems) {
      const { score, explanation, matchedKeywords } = scoreItemPair(
        lostItem,
        foundItem
      );

      if (score >= minScore) {
        pairs.push({
          id: `${lostItem._id || lostItem.id}-${foundItem._id || foundItem.id}`,
          confidence: score,
          lostTitle: lostItem.title,
          foundTitle: foundItem.title,
          lostItemId: lostItem._id || lostItem.id,
          foundItemId: foundItem._id || foundItem.id,
          lostItem,
          foundItem,
          locationMatch:
            lostItem.location === foundItem.location
              ? lostItem.location
              : `${lostItem.location} ↔ ${foundItem.location}`,
          reason: explanation,
          matchedKeywords,
        });
      }
    }
  }

  return pairs.sort((a, b) => b.confidence - a.confidence).slice(0, limit);
}
