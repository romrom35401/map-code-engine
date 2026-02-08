/**
 * Extension VSCode: Code Analyzer
 * Analyse automatique de projets avec résumés IA
 */

import * as vscode from 'vscode';
import { TypeScriptAnalyzer } from './typescript_analyzer';
import * as path from 'path';

export function activate(context: vscode.ExtensionContext) {
    console.log('🚀 Code Analyzer extension activée!');

    // Commande: Analyser le projet
    let analyzeCommand = vscode.commands.registerCommand(
        'code-analyzer.analyzeProject',
        async () => {
            await analyzeProject(context);
        }
    );

    // Commande: Analyser le fichier courant
    let analyzeFileCommand = vscode.commands.registerCommand(
        'code-analyzer.analyzeCurrentFile',
        async () => {
            await analyzeCurrentFile();
        }
    );

    // Commande: Afficher le graphe de dépendances
    let showGraphCommand = vscode.commands.registerCommand(
        'code-analyzer.showDependencyGraph',
        async () => {
            await showDependencyGraph(context);
        }
    );

    context.subscriptions.push(analyzeCommand, analyzeFileCommand, showGraphCommand);
}

/**
 * Analyse tout le projet
 */
async function analyzeProject(context: vscode.ExtensionContext) {
    const workspaceFolders = vscode.workspace.workspaceFolders;
    
    if (!workspaceFolders) {
        vscode.window.showErrorMessage('Aucun projet ouvert!');
        return;
    }

    const projectPath = workspaceFolders[0].uri.fsPath;

    // Demande la clé API (optionnel)
    const config = vscode.workspace.getConfiguration('codeAnalyzer');
    let apiKey = config.get<string>('anthropicApiKey');

    if (!apiKey) {
        const response = await vscode.window.showInformationMessage(
            'Voulez-vous utiliser l\'IA pour générer des résumés? (Nécessite une clé API Anthropic)',
            'Oui, configurer',
            'Non, analyser sans IA'
        );

        if (response === 'Oui, configurer') {
            apiKey = await vscode.window.showInputBox({
                prompt: 'Entrez votre clé API Anthropic',
                password: true,
                placeHolder: 'sk-ant-...'
            });

            if (apiKey) {
                await config.update('anthropicApiKey', apiKey, vscode.ConfigurationTarget.Global);
            }
        }
    }

    // Affiche un indicateur de progression
    await vscode.window.withProgress({
        location: vscode.ProgressLocation.Notification,
        title: "Analyse du projet en cours...",
        cancellable: false
    }, async (progress) => {
        try {
            progress.report({ increment: 0, message: "Initialisation..." });

            const analyzer = new TypeScriptAnalyzer(apiKey);

            progress.report({ increment: 30, message: "Analyse des fichiers..." });
            await analyzer.analyzeDirectory(projectPath);

            if (apiKey) {
                progress.report({ increment: 50, message: "Génération des résumés IA..." });
                await analyzer.generateAISummaries();
            }

            progress.report({ increment: 80, message: "Sauvegarde des résultats..." });
            const outputPath = analyzer.saveResults(path.join(projectPath, '.code-analysis'));

            progress.report({ increment: 100, message: "Terminé!" });

            // Affiche le résumé dans un nouveau fichier
            const summaryPath = path.join(outputPath, 'project_summary.txt');
            const summaryDoc = await vscode.workspace.openTextDocument(summaryPath);
            await vscode.window.showTextDocument(summaryDoc);

            vscode.window.showInformationMessage(
                `✅ Analyse terminée! Résultats dans .code-analysis/`,
                'Voir le graphe'
            ).then(selection => {
                if (selection === 'Voir le graphe') {
                    showDependencyGraph(context);
                }
            });

        } catch (error) {
            vscode.window.showErrorMessage(`Erreur lors de l'analyse: ${error}`);
            console.error(error);
        }
    });
}

/**
 * Analyse uniquement le fichier courant
 */
async function analyzeCurrentFile() {
    const editor = vscode.window.activeTextEditor;
    
    if (!editor) {
        vscode.window.showErrorMessage('Aucun fichier ouvert!');
        return;
    }

    const filePath = editor.document.uri.fsPath;
    const ext = path.extname(filePath);

    if (!['.ts', '.tsx', '.js', '.jsx'].includes(ext)) {
        vscode.window.showWarningMessage('Ce fichier n\'est pas un fichier TypeScript/JavaScript');
        return;
    }

    try {
        const analyzer = new TypeScriptAnalyzer();
        const moduleInfo = analyzer.analyzeFile(filePath);

        if (moduleInfo) {
            const info = [
                `📄 Fichier: ${path.basename(filePath)}`,
                '',
                `⚙️  Fonctions: ${moduleInfo.functions.length}`,
                `🏗️  Classes: ${moduleInfo.classes.length}`,
                `📦 Imports: ${moduleInfo.imports.length}`,
                '',
                '='.repeat(50),
                ''
            ];

            if (moduleInfo.functions.length > 0) {
                info.push('Fonctions:');
                moduleInfo.functions.forEach(f => {
                    info.push(`  • ${f.name} (ligne ${f.lineNumber})`);
                    if (f.calls.length > 0) {
                        info.push(`    Appelle: ${f.calls.join(', ')}`);
                    }
                });
                info.push('');
            }

            if (moduleInfo.classes.length > 0) {
                info.push('Classes:');
                moduleInfo.classes.forEach(c => {
                    info.push(`  • ${c.name} (ligne ${c.lineNumber})`);
                    if (c.methods.length > 0) {
                        info.push(`    Méthodes: ${c.methods.join(', ')}`);
                    }
                });
            }

            // Affiche dans un nouveau document
            const doc = await vscode.workspace.openTextDocument({
                content: info.join('\n'),
                language: 'markdown'
            });
            await vscode.window.showTextDocument(doc, vscode.ViewColumn.Beside);
        }

    } catch (error) {
        vscode.window.showErrorMessage(`Erreur: ${error}`);
    }
}

/**
 * Affiche le graphe de dépendances dans un webview
 */
async function showDependencyGraph(context: vscode.ExtensionContext) {
    const workspaceFolders = vscode.workspace.workspaceFolders;
    
    if (!workspaceFolders) {
        vscode.window.showErrorMessage('Aucun projet ouvert!');
        return;
    }

    const projectPath = workspaceFolders[0].uri.fsPath;
    const graphPath = path.join(projectPath, '.code-analysis', 'dependency_graph.json');

    try {
        const graphDoc = await vscode.workspace.openTextDocument(graphPath);
        const graphData = JSON.parse(graphDoc.getText());

        // Crée un webview pour afficher le graphe
        const panel = vscode.window.createWebviewPanel(
            'dependencyGraph',
            'Graphe de dépendances',
            vscode.ViewColumn.One,
            {
                enableScripts: true
            }
        );

        panel.webview.html = getWebviewContent(graphData);

    } catch (error) {
        vscode.window.showErrorMessage(
            'Graphe non trouvé. Lancez d\'abord une analyse du projet.',
            'Analyser maintenant'
        ).then(selection => {
            if (selection === 'Analyser maintenant') {
                vscode.commands.executeCommand('code-analyzer.analyzeProject');
            }
        });
    }
}

/**
 * Génère le HTML pour le webview du graphe
 */
function getWebviewContent(graphData: any): string {
    return `<!DOCTYPE html>
    <html lang="fr">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Graphe de dépendances</title>
        <script src="https://cdnjs.cloudflare.com/ajax/libs/vis-network/9.1.2/dist/vis-network.min.js"></script>
        <style>
            body {
                margin: 0;
                padding: 20px;
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
                background: var(--vscode-editor-background);
                color: var(--vscode-editor-foreground);
            }
            #network {
                width: 100%;
                height: 80vh;
                border: 1px solid var(--vscode-panel-border);
                border-radius: 4px;
            }
            .stats {
                margin-bottom: 20px;
                padding: 15px;
                background: var(--vscode-editor-inactiveSelectionBackground);
                border-radius: 4px;
            }
            .stats h2 {
                margin-top: 0;
            }
            .legend {
                margin-top: 20px;
                padding: 15px;
                background: var(--vscode-editor-inactiveSelectionBackground);
                border-radius: 4px;
            }
        </style>
    </head>
    <body>
        <div class="stats">
            <h2>📊 Statistiques du projet</h2>
            <p><strong>Modules:</strong> ${graphData.nodes.length}</p>
            <p><strong>Dépendances:</strong> ${graphData.edges.length}</p>
        </div>

        <div id="network"></div>

        <div class="legend">
            <h3>💡 Légende</h3>
            <p><strong>Nœuds:</strong> Chaque fichier du projet</p>
            <p><strong>Flèches:</strong> Dépendances (imports)</p>
            <p><strong>Clic sur un nœud:</strong> Affiche le résumé IA</p>
        </div>

        <script>
            const graphData = ${JSON.stringify(graphData)};

            // Prépare les données pour vis.js
            const nodes = new vis.DataSet(
                graphData.nodes.map(node => ({
                    id: node.id,
                    label: node.label,
                    title: node.summary,
                    value: node.functionsCount + node.classesCount,
                    color: {
                        background: '#4a9eff',
                        border: '#2980b9'
                    }
                }))
            );

            const edges = new vis.DataSet(
                graphData.edges.map(edge => ({
                    from: edge.from,
                    to: edge.to,
                    arrows: 'to',
                    color: { color: '#95a5a6' }
                }))
            );

            const container = document.getElementById('network');
            const data = { nodes, edges };
            
            const options = {
                nodes: {
                    shape: 'dot',
                    scaling: {
                        min: 10,
                        max: 30
                    },
                    font: {
                        size: 12,
                        face: 'Tahoma'
                    }
                },
                edges: {
                    width: 0.15,
                    color: { inherit: 'from' },
                    smooth: {
                        type: 'continuous'
                    }
                },
                physics: {
                    stabilization: false,
                    barnesHut: {
                        gravitationalConstant: -80000,
                        springConstant: 0.001,
                        springLength: 200
                    }
                },
                interaction: {
                    tooltipDelay: 200,
                    hideEdgesOnDrag: true
                }
            };

            const network = new vis.Network(container, data, options);

            // Affiche le résumé au clic
            network.on('click', function(params) {
                if (params.nodes.length > 0) {
                    const nodeId = params.nodes[0];
                    const node = graphData.nodes.find(n => n.id === nodeId);
                    if (node) {
                        alert(\`📄 \${node.label}\\n\\n💡 \${node.summary}\\n\\n⚙️  \${node.functionsCount} fonction(s)\\n🏗️  \${node.classesCount} classe(s)\`);
                    }
                }
            });
        </script>
    </body>
    </html>`;
}

export function deactivate() {
    console.log('Code Analyzer désactivé');
}
