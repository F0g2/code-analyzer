const vscode = require('vscode');
const Config = require('./config');
const CodeAnalyzerService = require('./codeAnalyzerService');
const { registerAnalysisCommands } = require('./fileCommands');
const { contributes } = require('./package.json');

class MnAnaliseTreeItem extends vscode.TreeItem {
    constructor(command) {
        super(command.title);
        this.command = command;
        this.contextValue = 'mnAnaliseItem';
    }
}

class MnAnaliseTreeDataProvider {
    getTreeItem(element) {
        return element;
    }

    getChildren(element) {
        if (element) return [];
        return [
            ...contributes.commands.map(command => new MnAnaliseTreeItem(command)),
            new MnAnaliseTreeItem({
                command: 'workbench.action.openSettings',
                title: 'Settings',
                arguments: ['@ext:MustafaNeto.mn-analise']
            })
        ];
    }
}

async function selectMode() {
    const config = vscode.workspace.getConfiguration('mn-analise');
    const modes = contributes.configuration.properties['mn-analise.analysisMode'].enum;
    const mode = await vscode.window.showQuickPick(modes, {
        title: 'Analysis mode · Current: ' + Config.analysisMode
    });
    if (mode) {
        const target = vscode.workspace.workspaceFolders
            ? vscode.ConfigurationTarget.Workspace : vscode.ConfigurationTarget.Global;
        await config.update('analysisMode', mode, target);
    }
}

function activate(context) {
    const service = new CodeAnalyzerService();
    context.subscriptions.push(
        service,
        vscode.window.registerTreeDataProvider('mnAnaliseView', new MnAnaliseTreeDataProvider()),
        vscode.commands.registerCommand('mn-analise.mode', selectMode)
    );
    registerAnalysisCommands(context, service);
    try {
        Config.validateApiKeys();
    } catch (error) {
        vscode.window.showWarningMessage(error.message);
    }
}

module.exports = { activate };
