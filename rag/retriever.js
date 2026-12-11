const corpus = require('./references.json');

const K1 = 1.2;
const B = 0.75;
const MAX_REFERENCES = 3;

function tokenize(text) {
    return text
        .toLowerCase()
        .match(/[\p{L}_][\p{L}\p{N}_]*/gu) || [];
}

function countTerms(tokens) {
    const counts = new Map();
    for (const token of tokens) {
        counts.set(token, (counts.get(token) || 0) + 1);
    }
    return counts;
}

const documents = corpus.map(reference => {
    const tokens = tokenize(reference.terms);
    return {
        reference,
        length: tokens.length,
        counts: countTerms(tokens)
    };
});

const documentFrequency = new Map();
for (const document of documents) {
    for (const term of document.counts.keys()) {
        documentFrequency.set(term, (documentFrequency.get(term) || 0) + 1);
    }
}

const averageLength =
    documents.reduce((sum, document) => sum + document.length, 0) /
    (documents.length || 1);

function scoreDocument(document, queryTerms) {
    let score = 0;
    const lengthFactor = 1 - B + B * document.length / averageLength;

    for (const term of queryTerms) {
        const frequency = document.counts.get(term);
        if (!frequency) continue;

        const df = documentFrequency.get(term);
        const idf = Math.log1p((documents.length - df + 0.5) / (df + 0.5));
        score += idf * frequency * (K1 + 1) /
                 (frequency + K1 * lengthFactor);
    }
    return score;
}

function augmentPrompt(basePrompt, code) {
    const queryTerms = new Set(
        tokenize(code).filter(term => documentFrequency.has(term))
    );

    const matches = documents
        .map(document => ({
            reference: document.reference,
            score: scoreDocument(document, queryTerms)
        }))
        .filter(match => match.score > 0)
        .sort((a, b) => b.score - a.score ||
            a.reference.id.localeCompare(b.reference.id))
        .slice(0, MAX_REFERENCES)
        .map(match => match.reference);

    if (matches.length === 0) {
        return { prompt: basePrompt, references: [] };
    }

    const notes = matches
        .map(reference => `[${reference.id}] ${reference.guidance}`)
        .join('\n');

    return {
        prompt: `${basePrompt}\nReview references for the code above:\n${notes}\n`,
        references: matches.map(reference => reference.id)
    };
}

module.exports = { augmentPrompt };