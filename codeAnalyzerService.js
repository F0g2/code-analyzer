const vscode = require('vscode');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const Config = require('./config');
const { evaluate } = require('./analysisPipeline');

class CodeAnalyzerService {
    constructor() {
        this.logger = vscode.window.createOutputChannel('Code Analyzer');
    }

    logError(message) {
        this.logger.appendLine(`[ERROR] ${message}`);
    }

    logInfo(message) {
        this.logger.appendLine(`[INFO] ${message}`);
    }

    async analyzeWithChatGPT(code, instruction) {
        const request = {
            model: 'gpt-3.5-turbo',
            messages: [
                { role: 'system', content: instruction },
                { role: 'user', content: code },
            ],
        };

        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                Authorization: `Bearer ${Config.openaiApiKey}`,
            },
            body: JSON.stringify(request),
        });

        const json = await response.json();

        if (!response.ok) {
            this.logError(`OpenAI API Error: ${json.error.message}`);
            throw new Error(json.error.message);
        }

        return json.choices[0].message.content;
    }

    async analyzeWithGemini(code, instruction) {
        const genAI = new GoogleGenerativeAI(Config.geminiApiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

        const result = await model.generateContent(`${instruction}\n${code}`);
        return result.response.text();
    }

    async analyzeWithOllama(code, instruction, model) {
        const endpoint = Config.ollamaEndpoint || 'http://localhost:11434';

        const response = await fetch(`${endpoint}/api/generate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model,
                prompt: `${instruction}\n${code}`,
                stream: false
            }),
        });

        if (!response.ok) {
            const error = await response.text();
            this.logError(`Ollama API Error: ${error}`);
            throw new Error(`Ollama API Error: ${error}`);
        }

        const json = await response.json();
        return json.response;
    }

    async analyzeCode(code, result) {
        Config.validateApiKeys();
        result.provedor = Config.aiProvider;
        result.mode = Config.analysisMode;
        let ask;
        switch (result.provedor) {
            case 'chatgpt':
                ask = this.analyzeWithChatGPT.bind(this);
                break;
            case 'gemini':
                ask = this.analyzeWithGemini.bind(this);
                break;
            case 'ollama': {
                const model = Config.ollamaModel;
                result.modelo = model;
                ask = (input, instruction) => this.analyzeWithOllama(input, instruction, model);
                break;
            }
            default:
                throw new Error('Invalid AI provider selected');
        }
        await evaluate(code, result, {
            ask,
            prompt: Config.prompt,
            language: Config.preferredLanguage,
            log: message => this.logInfo(message)
        });
    }

    dispose() {
        this.logger.dispose();
    }
}

module.exports = CodeAnalyzerService;
