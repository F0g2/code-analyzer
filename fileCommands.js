const vscode = require('vscode');
const fs = require('fs/promises');
const path = require('path');
const { randomUUID } = require('crypto');
const { renderBatch } = require('./batchReport');

async function pickFiles(folder) {
    const selected = await vscode.window.showOpenDialog({
        canSelectFiles: !folder,
        canSelectFolders: folder,
        canSelectMany: !folder
    });
    if (!selected?.length || !folder) return selected;
    const pattern = new vscode.RelativePattern(selected[0], '**/*.{php,js,mjs,cjs}');
    const exclude = '**/{.git,node_modules,vendor,bower_components}/**';
    const files = await vscode.workspace.findFiles(pattern, exclude);
    return files.sort((a, b) => a.toString().localeCompare(b.toString()));
}

function display(rows, total) {
    const panel = vscode.window.createWebviewPanel(
        'mnBatchReport', 'MN-Análise · Analysis Report', vscode.ViewColumn.Beside, {}
    );
    panel.webview.html = renderBatch(rows, total);
}

async function analyzeEditor(service, selectionOnly) {
    const editor = vscode.window.activeTextEditor;
    if (!editor) throw new Error('Open a file in the editor.');
    const code = editor.document.getText(selectionOnly ? editor.selection : undefined);
    if (selectionOnly && !code.length) throw new Error('Please select some code to analyze.');
    const row = { arquivo: vscode.workspace.asRelativePath(editor.document.uri) };
    await vscode.window.withProgress({
        location: vscode.ProgressLocation.Notification, title: 'Analyzing code…'
    }, async () => {
        await service.analyzeCode(code, row);
        row.status = 'concluido';
        display([row], 1);
    });
}

async function analyzeBatch(service, context, folder) {
    const files = await pickFiles(folder);
    if (!files) return;
    if (!files.length) {
        vscode.window.showInformationMessage('No files found.');
        return;
    }

    const dir = path.join(context.globalStorageUri.fsPath, 'relatorios');
    await fs.mkdir(dir, { recursive: true });
    const report = path.join(dir, randomUUID() + '.jsonl');
    const rows = [];
    let errors = 0;
    await vscode.window.withProgress({
        location: vscode.ProgressLocation.Notification,
        title: folder ? 'Analyzing folder' : 'Analyzing file list',
        cancellable: true
    }, async (progress, token) => {
        for (const uri of files) {
            if (token.isCancellationRequested) break;
            const row = { arquivo: vscode.workspace.asRelativePath(uri) };
            progress.report({ message: `${rows.length + 1}/${files.length} ${row.arquivo}` });
            try {
                const doc = await vscode.workspace.openTextDocument(uri);
                await service.analyzeCode(doc.getText(), row);
                row.status = 'concluido';
            } catch (error) {
                row.status = 'erro';
                row.erro = error.message;
                errors++;
            }
            await fs.appendFile(report, JSON.stringify(row) + '\n', { mode: 0o600 });
            rows.push(row);
            if (rows.length === 1) service.logInfo('Report: ' + report);
        }
    });
    if (rows.length) display(rows, files.length);
    vscode.window.showInformationMessage(`Processed ${rows.length}/${files.length} · errors: ${errors}`);
}

function registerAnalysisCommands(context, service) {
    const commands = {
        analyzeCodeCommand: () => analyzeEditor(service, true),
        file: () => analyzeEditor(service, false),
        list: () => analyzeBatch(service, context, false),
        folder: () => analyzeBatch(service, context, true)
    };
    for (const [name, run] of Object.entries(commands)) {
        context.subscriptions.push(vscode.commands.registerCommand('mn-analise.' + name, async () => {
            try {
                await run();
            } catch (error) {
                service.logError(error.message);
                vscode.window.showErrorMessage(error.message);
            }
        }));
    }
}

module.exports = { registerAnalysisCommands };
