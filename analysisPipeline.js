const { augmentPrompt } = require('./rag/retriever');
const { auditPolicy, reviewPolicy } = require('./reviewPolicy');

async function evaluate(code, result, { ask, prompt, language, log }) {
    if (!code.trim()) throw new Error('The file or selection is empty.');

    let input = code;
    if (result.mode !== 'Baseline') {
        const { prompt: augmented, references } = augmentPrompt(code, code);
        input = augmented;
        log('RAG BM25: ' + (references.join(', ') || 'no matches'));
    }

    const languageInstruction = ' Answer in ' + language;
    result.auditor = await ask(input, prompt + '\n' + auditPolicy + languageInstruction);
    if (!result.auditor?.trim()) throw new Error('The auditor returned an empty response.');

    if (result.mode === 'RAG + Reviewer') {
        log('Reviewer: ' + result.provedor);
        const reviewInput = JSON.stringify({ source: code, audit: result.auditor });
        result.revisor = await ask(reviewInput, reviewPolicy + languageInstruction);
        if (!result.revisor?.trim()) throw new Error('The reviewer returned an empty response.');
    }
}

module.exports = { evaluate };
