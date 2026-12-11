function escapeHtml(value) {
    return String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function block(title, value) {
    return value ? `<h3>${title}</h3><pre>${escapeHtml(value)}</pre>` : '';
}

function section(row) {
    const status = { concluido: 'Completed', erro: 'Error' }[row.status] || row.status;
    const details = [row.provedor, row.modelo, row.mode, status].filter(Boolean).join(' · ');
    return `<section><h2>${escapeHtml(row.arquivo)}</h2><small>${escapeHtml(details)}</small>
        ${block('Auditor', row.auditor)}${block('Reviewer', row.revisor)}${block('Error', row.erro)}</section>`;
}

function renderBatch(rows, total) {
    return `<!doctype html><html lang="en"><head><meta charset="utf-8">
        <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
        <title>Analysis Report</title><style>
        body{max-width:90ch;margin:auto;padding:1em}section{border-top:1px solid currentColor;margin-top:2em}
        pre{white-space:pre-wrap;overflow-wrap:anywhere;font:inherit}h2{overflow-wrap:anywhere}
        </style></head><body><h1>Analysis Report</h1><p>Files processed: ${rows.length}/${total}</p>
        ${rows.map(section).join('')}</body></html>`;
}

module.exports = { renderBatch };
