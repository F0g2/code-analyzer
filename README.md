# MN Analise Extension

## Overview

The **MN Analise** extension for Visual Studio Code provides comprehensive code analysis for security vulnerabilities using multiple AI providers. The extension offers a simple and fast way to detect potential security issues in your code and receive detailed explanations for any vulnerabilities identified.

## Features

- **Multi-AI Provider Support:**
  - OpenAI's ChatGPT (GPT-3.5-turbo)
  - Google's Gemini AI
  - Local Ollama models (codellama, llama2, mistral, etc.)
- **Vulnerability Detection:** Analyze a selection, the active file, a file list, or a PHP/JavaScript folder
- **Detailed Explanations:** Receive comprehensive explanations for detected vulnerabilities
- **Interactive Webview Panel:** View analysis results in a dedicated panel within VS Code
- **Language Support:** Choose between English and Portuguese (BR) for analysis results
- **Customizable Settings:** Configure API keys, AI providers, and analysis preferences
- **Dedicated Sidebar:** Easy access through the VS Code activity bar with quick actions

## Prerequisites

Before using the extension, ensure you have:

- Visual Studio Code installed
- At least one of the following:
  - OpenAI API key (for ChatGPT)
  - Google Gemini API key (for Gemini AI)
  - Ollama installed locally (for local model analysis)

## Installation

To install version 5.0.20 from its VSIX package, open the Command Palette, run **Extensions: Install from VSIX...**, and select the package.

## User Interface

The extension provides a dedicated sidebar accessible through the VS Code activity bar:

### Sidebar Features
- **MN Analise Icon:** Located in the VS Code activity bar (left sidebar)
- **Analysis commands:** Review a selection or files and choose the analysis mode
- **Settings:** Direct link to extension configuration
- **Clean Interface:** Simple and intuitive navigation

### Activity Bar Integration
- The extension adds its own icon to the VS Code activity bar
- Click the icon to open the dedicated sidebar panel
- Provides quick access to all extension features without using the command palette

## Configuration

The extension offers several configuration options to customize your experience:

### 1. Language Settings
- **Language:** Choose between English and Portuguese (BR) for analysis results
- This setting affects the language of auditor and reviewer responses

### 2. AI Provider Selection
- **ChatGPT (OpenAI):** Use OpenAI's GPT models for analysis
- **Gemini (Google):** Use Google's Gemini AI for analysis  
- **Ollama (Local):** Use local Ollama models for offline analysis

### 3. API Configuration
- **OpenAI API Key:** Required when using ChatGPT provider
- **Gemini API Key:** Required when using Gemini provider
- **Ollama Settings:** Configure model name and endpoint for local analysis

## Usage

Configure a provider in **Settings**. Open the MN Analise sidebar or search for **MN-Análise** in the Command Palette.

| Command | Scope |
| --- | --- |
| Analyze Selected Code | The current selection in the editor |
| Analyze Current File | The full document, including unsaved changes |
| Analyze File List | Each selected file, in turn |
| Analyze Folder (PHP and JavaScript) | PHP, JS, MJS and CJS files recursively, excluding `.git`, `vendor`, `node_modules` and `bower_components` |
| Select Analysis Mode | Choose the pipeline for subsequent analyses |

**Baseline** runs the 5.0.20 auditor alone. **RAG** adds up to three local CWE reference notes ranked by BM25 when the code matches indexed terms. **RAG + Reviewer** (default) also sends the original source and auditor response to the same provider for review. Each file is evaluated independently.

Results appear in the Analysis Report panel. List and folder commands also save one JSONL record per processed file. The **Code Analyzer** output channel shows the report path. Cancellation takes effect between files.

## Video Tutorial 

[![Video Tutorial](https://i.ibb.co/cv8t3jT/videotutorial.png)](https://youtu.be/-TUOCCtkHns?si=eaXw8YbiHux9r5iH)

Click Here to Dive Into Our Step-by-Step Video Guide.

## Release Notes

### Version 1.0.0
- Initial release of the MN Analysis extension

### Version 2.0.1
- Added setting to use one's own OpenAI API Key

### Version 3.0.0
- Added setting to select the language
- UI/UX improvements

### Version 4.0.0
- Added support for Google's Gemini AI
- Added setting to specify the AI provider (OpenAI or Gemini)

### Version 5.0.0
- Added support for local Ollama models
- Enhanced configuration options for AI providers
- Improved error handling and logging
- Added support for multiple language options


### Version 5.0.3
- Fixed configuration order using numbered prefixes
- Language selection now appears first in settings (01.language)
- AI provider selection appears second (02.aiProvider)
- API keys and Ollama settings follow in logical order
- Ensures consistent display order in VS Code settings

### Version 5.0.20

This fork builds on Mustafa Ribeiro de Almeida Neto’s MN-Análise 5.0.4. In that version, users selected code in the editor and sent it to ChatGPT, Gemini, or Ollama for analysis.

- **Analysis scope.** Keep using the editor selection, or analyze the entire active file, a list of files, or a folder of PHP and JavaScript files. Each file receives its own analysis.
- **CWE references and review.** Choose the auditor alone (Baseline), add local CWE guidance retrieved with BM25 (RAG), or have a reviewer check the auditor’s findings against the source code (RAG + Reviewer).
- **Reports.** All four analysis commands use the same report view. File list and folder analyses also save one JSONL record per processed file.
