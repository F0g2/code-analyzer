const assert = require('assert');
const { evaluate } = require('../../analysisPipeline');
const { renderBatch } = require('../../batchReport');

suite('Analysis pipeline and report', () => {
    for (const mode of ['Baseline', 'RAG', 'RAG + Reviewer']) {
        test(mode + ' uses the expected inputs and number of calls', async () => {
            const calls = [];
            const row = { mode, provedor: 'ollama' };
            const source = 'pdo.prepare(sql)';
            await evaluate(source, row, {
                ask: async (input, instruction) => {
                    calls.push({ input, instruction });
                    return 'response ' + calls.length;
                },
                prompt: 'Audit.', language: 'English', log() {}
            });

            assert.strictEqual(row.auditor, 'response 1');
            if (mode === 'Baseline') assert.strictEqual(calls[0].input, source);
            else assert.match(calls[0].input, /\[CWE-89\]/);
            assert.strictEqual(calls.length, mode === 'RAG + Reviewer' ? 2 : 1);
            if (calls.length === 2) {
                assert.deepStrictEqual(JSON.parse(calls[1].input), { source, audit: row.auditor });
                assert.strictEqual(row.revisor, 'response 2');
            }
        });
    }

    test('report escapes source-derived names and model output', () => {
        const html = renderBatch([{ arquivo: '<file>', auditor: 'A & B', revisor: '<tag>' }], 2);
        assert.ok(html.includes('&lt;file&gt;') && html.includes('A &amp; B'));
        assert.ok(html.includes('&lt;tag&gt;') && html.includes('1/2'));
    });
});
