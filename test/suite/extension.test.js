const assert = require('assert');
const vscode = require('vscode');
const { contributes } = require('../../package.json');

suite('MN-Análise', () => {
    test('activates and registers the commands exposed in the sidebar', async () => {
        const extension = vscode.extensions.getExtension('MustafaNeto.mn-analise');
        await extension.activate();
        const commands = (await vscode.commands.getCommands(true))
            .filter(id => id.startsWith('mn-analise.'));
        assert.deepStrictEqual(commands.sort(), contributes.commands.map(c => c.command).sort());
    });
});
