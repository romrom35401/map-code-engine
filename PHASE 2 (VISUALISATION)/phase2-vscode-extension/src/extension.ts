/**
 * Code Analyzer - Extension VSCode Améliorée (Phase 2)
 * Visualisation interactive intégrée
 */

import * as vscode from 'vscode';
import { TypeScriptAnalyzer } from './typescript_analyzer';
import * as path from 'path';
import * as fs from 'fs';

let currentPanel: vscode.WebviewPanel | undefined = undefined;

export function activate(context: vscode.ExtensionContext) {
    console.log('🚀 Code Analyzer Phase 2 activée!');

    // Commande: Analyser et visualiser le projet
    let analyzeAndVisualizeCommand = vscode.commands.registerCommand(
        'code-analyzer.analyzeAndVisualize',
        async () => {
            await analyzeAndVisualize(context);
        }
    );

    // Commande: Analyser le projet (comme avant)
    let analyzeCommand = vscode.commands.registerCommand(
        'code-analyzer.analyzeProject',
        async () => {
            await analyzeProject(context);
        }
    );

    // Commande: Ouvrir la visualisation
    let openVisualizationCommand = vscode.commands.registerCommand(
        'code-analyzer.openVisualization',
        async () => {
            await openVisualization(context);
        }
    );

    // Commande: Analyser le fichier courant
    let analyzeFileCommand = vscode.commands.registerCommand(
        'code-analyzer.analyzeCurrentFile',
        async () => {
            await analyzeCurrentFile();
        }
    );

    context.subscriptions.push(
        analyzeAndVisualizeCommand,
        analyzeCommand,
        openVisualizationCommand,
        analyzeFileCommand
    );

    // Status bar item
    const statusBarItem = vscode.window.createStatusBarItem(
        vscode.StatusBarAlignment.Right,
        100
    );
    statusBarItem.text = "$(graph) Code Analyzer";
    statusBarItem.command = 'code-analyzer.analyzeAndVisualize';
    statusBarItem.tooltip = 'Analyser et visualiser le projet';
    statusBarItem.show();
    context.subscriptions.push(statusBarItem);
}

/**
 * Analyse et ouvre immédiatement la visualisation
 */
async function analyzeAndVisualize(context: vscode.ExtensionContext) {
    const workspaceFolders = vscode.workspace.workspaceFolders;
    
    if (!workspaceFolders) {
        vscode.window.showErrorMessage('Aucun projet ouvert!');
        return;
    }

    const projectPath = workspaceFolders[0].uri.fsPath;
    const config = vscode.workspace.getConfiguration('codeAnalyzer');
    let apiKey = config.get<string>('anthropicApiKey');

    // Demander la clé API si pas configurée
    if (!apiKey) {
        const response = await vscode.window.showInformationMessage(
            'Voulez-vous utiliser l\'IA pour des résumés intelligents?',
            'Oui, configurer',
            'Non, continuer sans IA'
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

    // Analyse avec progression
    await vscode.window.withProgress({
        location: vscode.ProgressLocation.Notification,
        title: "Code Analyzer",
        cancellable: false
    }, async (progress) => {
        try {
            progress.report({ increment: 0, message: "🔍 Scan des fichiers..." });

            const analyzer = new TypeScriptAnalyzer(apiKey);

            progress.report({ increment: 30, message: "📊 Analyse AST..." });
            await analyzer.analyzeDirectory(projectPath);

            if (apiKey) {
                progress.report({ increment: 50, message: "🤖 Génération des résumés IA..." });
                await analyzer.generateAISummaries();
            }

            progress.report({ increment: 80, message: "💾 Sauvegarde..." });
            const outputPath = analyzer.saveResults(path.join(projectPath, '.code-analysis'));

            progress.report({ increment: 100, message: "✅ Terminé!" });

            // Ouvrir la visualisation
            await openVisualization(context);

            vscode.window.showInformationMessage(
                `✅ ${analyzer.modules.size} fichiers analysés!`
            );

        } catch (error) {
            vscode.window.showErrorMessage(`Erreur: ${error}`);
            console.error(error);
        }
    });
}

/**
 * Analyse le projet (sans visualisation automatique)
 */
async function analyzeProject(context: vscode.ExtensionContext) {
    const workspaceFolders = vscode.workspace.workspaceFolders;
    
    if (!workspaceFolders) {
        vscode.window.showErrorMessage('Aucun projet ouvert!');
        return;
    }

    const projectPath = workspaceFolders[0].uri.fsPath;
    const config = vscode.workspace.getConfiguration('codeAnalyzer');
    const apiKey = config.get<string>('anthropicApiKey');

    await vscode.window.withProgress({
        location: vscode.ProgressLocation.Notification,
        title: "Analyse en cours...",
        cancellable: false
    }, async (progress) => {
        try {
            const analyzer = new TypeScriptAnalyzer(apiKey);

            progress.report({ increment: 30, message: "Analyse des fichiers..." });
            await analyzer.analyzeDirectory(projectPath);

            if (apiKey) {
                progress.report({ increment: 60, message: "Résumés IA..." });
                await analyzer.generateAISummaries();
            }

            progress.report({ increment: 90, message: "Sauvegarde..." });
            analyzer.saveResults(path.join(projectPath, '.code-analysis'));

            vscode.window.showInformationMessage(
                '✅ Analyse terminée!',
                'Visualiser'
            ).then(selection => {
                if (selection === 'Visualiser') {
                    openVisualization(context);
                }
            });

        } catch (error) {
            vscode.window.showErrorMessage(`Erreur: ${error}`);
        }
    });
}

/**
 * Ouvre la visualisation dans un WebView
 */
async function openVisualization(context: vscode.ExtensionContext) {
    const workspaceFolders = vscode.workspace.workspaceFolders;
    
    if (!workspaceFolders) {
        vscode.window.showErrorMessage('Aucun projet ouvert!');
        return;
    }

    const projectPath = workspaceFolders[0].uri.fsPath;
    const analysisPath = path.join(projectPath, '.code-analysis');

    // Vérifier si l'analyse existe
    if (!fs.existsSync(analysisPath)) {
        const response = await vscode.window.showWarningMessage(
            'Aucune analyse trouvée. Voulez-vous analyser maintenant?',
            'Analyser',
            'Annuler'
        );

        if (response === 'Analyser') {
            await analyzeAndVisualize(context);
        }
        return;
    }

    // Réutiliser le panel existant ou en créer un nouveau
    if (currentPanel) {
        currentPanel.reveal(vscode.ViewColumn.One);
    } else {
        currentPanel = vscode.window.createWebviewPanel(
            'codeAnalyzerVisualization',
            '🚀 Code Analyzer - Visualisation',
            vscode.ViewColumn.One,
            {
                enableScripts: true,
                retainContextWhenHidden: true,
                localResourceRoots: [
                    vscode.Uri.file(analysisPath)
                ]
            }
        );

        currentPanel.onDidDispose(() => {
            currentPanel = undefined;
        }, null, context.subscriptions);
    }

    // Charger les données
    const graphPath = path.join(analysisPath, 'dependency_graph.json');
    const detailsPath = path.join(analysisPath, 'modules_details.json');

    const graphData = JSON.parse(fs.readFileSync(graphPath, 'utf-8'));
    const modulesDetails = JSON.parse(fs.readFileSync(detailsPath, 'utf-8'));

    // Générer le HTML
    currentPanel.webview.html = getWebviewContent(graphData, modulesDetails);

    // Écouter les messages du webview
    currentPanel.webview.onDidReceiveMessage(
        async message => {
            switch (message.command) {
                case 'openFile':
                    const doc = await vscode.workspace.openTextDocument(message.filePath);
                    await vscode.window.showTextDocument(doc);
                    break;
                case 'reanalyze':
                    await analyzeAndVisualize(context);
                    break;
            }
        },
        undefined,
        context.subscriptions
    );
}

/**
 * Génère le HTML pour le WebView
 */
function getWebviewContent(graphData: any, modulesDetails: any): string {
    return `<!DOCTYPE html>
    <html lang="fr">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Code Analyzer - Visualisation</title>
        <script src="https://d3js.org/d3.v7.min.js"></script>
        <style>
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }

            body {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                background: var(--vscode-editor-background);
                color: var(--vscode-editor-foreground);
                overflow: hidden;
            }

            .container {
                display: flex;
                height: 100vh;
            }

            .sidebar {
                width: 300px;
                background: var(--vscode-sideBar-background);
                border-right: 1px solid var(--vscode-panel-border);
                padding: 20px;
                overflow-y: auto;
            }

            .main-canvas {
                flex: 1;
                position: relative;
            }

            #graph {
                width: 100%;
                height: 100%;
            }

            .details-panel {
                position: absolute;
                right: 0;
                top: 0;
                bottom: 0;
                width: 400px;
                background: var(--vscode-sideBar-background);
                border-left: 1px solid var(--vscode-panel-border);
                padding: 20px;
                overflow-y: auto;
                transform: translateX(100%);
                transition: transform 0.3s;
            }

            .details-panel.visible {
                transform: translateX(0);
            }

            .stats {
                margin-bottom: 30px;
            }

            .stat-card {
                background: var(--vscode-input-background);
                border: 1px solid var(--vscode-input-border);
                border-radius: 8px;
                padding: 15px;
                margin-bottom: 10px;
            }

            .stat-number {
                font-size: 32px;
                font-weight: bold;
                color: var(--vscode-textLink-foreground);
            }

            .stat-label {
                font-size: 12px;
                color: var(--vscode-descriptionForeground);
                text-transform: uppercase;
                margin-top: 5px;
            }

            .search-box {
                width: 100%;
                padding: 10px;
                background: var(--vscode-input-background);
                border: 1px solid var(--vscode-input-border);
                border-radius: 4px;
                color: var(--vscode-input-foreground);
                margin-bottom: 20px;
            }

            button {
                width: 100%;
                padding: 10px;
                background: var(--vscode-button-background);
                color: var(--vscode-button-foreground);
                border: none;
                border-radius: 4px;
                cursor: pointer;
                margin-bottom: 10px;
            }

            button:hover {
                background: var(--vscode-button-hoverBackground);
            }

            .node {
                cursor: pointer;
                transition: all 0.2s;
            }

            .node:hover {
                stroke-width: 3px;
            }

            .node-label {
                font-size: 11px;
                pointer-events: none;
                text-anchor: middle;
            }

            .link {
                stroke: var(--vscode-descriptionForeground);
                stroke-opacity: 0.3;
                stroke-width: 2px;
                fill: none;
            }

            .link.highlighted {
                stroke: var(--vscode-textLink-foreground);
                stroke-opacity: 0.8;
                stroke-width: 3px;
            }

            h2 {
                font-size: 16px;
                margin-bottom: 15px;
                color: var(--vscode-textLink-foreground);
            }

            .close-btn {
                position: absolute;
                top: 10px;
                right: 10px;
                width: 30px;
                padding: 5px;
            }

            .ai-summary {
                background: var(--vscode-textBlockQuote-background);
                border-left: 3px solid var(--vscode-textLink-foreground);
                padding: 15px;
                margin: 15px 0;
                border-radius: 4px;
            }

            .function-list, .class-list {
                margin-top: 15px;
            }

            .function-item, .class-item {
                background: var(--vscode-input-background);
                padding: 8px;
                margin: 5px 0;
                border-radius: 4px;
                font-family: 'Courier New', monospace;
                font-size: 12px;
            }

            .controls {
                position: absolute;
                top: 20px;
                left: 20px;
                z-index: 100;
            }

            .control-btn {
                width: 40px;
                height: 40px;
                margin: 0 5px;
                padding: 0;
                border-radius: 50%;
                font-size: 18px;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="sidebar">
                <h2>📊 Statistiques</h2>
                <div class="stats">
                    <div class="stat-card">
                        <div class="stat-number" id="total-files">${graphData.nodes.length}</div>
                        <div class="stat-label">Fichiers</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number" id="total-deps">${graphData.edges.length}</div>
                        <div class="stat-label">Dépendances</div>
                    </div>
                </div>

                <h2>🔍 Recherche</h2>
                <input 
                    type="text" 
                    class="search-box" 
                    id="search-input" 
                    placeholder="Rechercher un fichier..."
                />

                <button onclick="resetView()">🎯 Centrer la vue</button>
                <button onclick="reanalyze()">🔄 Réanalyser</button>
            </div>

            <div class="main-canvas">
                <div class="controls">
                    <button class="control-btn" onclick="zoomIn()">+</button>
                    <button class="control-btn" onclick="zoomOut()">−</button>
                </div>
                <svg id="graph"></svg>
            </div>

            <div class="details-panel" id="details-panel">
                <button class="close-btn" onclick="closeDetails()">✕</button>
                <div id="details-content"></div>
            </div>
        </div>

        <script>
            const vscode = acquireVsCodeApi();
            const graphData = ${JSON.stringify(graphData)};
            const modulesDetails = ${JSON.stringify(modulesDetails)};

            // Configuration du graphe
            const width = window.innerWidth - 700;
            const height = window.innerHeight;

            const svg = d3.select('#graph')
                .attr('width', width)
                .attr('height', height);

            const g = svg.append('g');

            // Zoom
            const zoom = d3.zoom()
                .scaleExtent([0.1, 4])
                .on('zoom', (event) => {
                    g.attr('transform', event.transform);
                });

            svg.call(zoom);

            // Force simulation
            const simulation = d3.forceSimulation(graphData.nodes)
                .force('link', d3.forceLink(graphData.edges)
                    .id(d => d.id)
                    .distance(100))
                .force('charge', d3.forceManyBody().strength(-300))
                .force('center', d3.forceCenter(width / 2, height / 2))
                .force('collision', d3.forceCollide().radius(50));

            // Liens
            const links = g.append('g')
                .selectAll('path')
                .data(graphData.edges)
                .join('path')
                .attr('class', 'link')
                .attr('marker-end', 'url(#arrowhead)');

            // Marker pour les flèches
            svg.append('defs').append('marker')
                .attr('id', 'arrowhead')
                .attr('viewBox', '-0 -5 10 10')
                .attr('refX', 25)
                .attr('refY', 0)
                .attr('orient', 'auto')
                .attr('markerWidth', 8)
                .attr('markerHeight', 8)
                .append('path')
                .attr('d', 'M 0,-5 L 10,0 L 0,5')
                .attr('fill', 'var(--vscode-descriptionForeground)');

            // Nœuds
            const nodes = g.append('g')
                .selectAll('circle')
                .data(graphData.nodes)
                .join('circle')
                .attr('class', 'node')
                .attr('r', d => Math.max(15, Math.min(30, (d.functionsCount + d.classesCount) * 2)))
                .attr('fill', d => getNodeColor(d))
                .attr('stroke', 'var(--vscode-textLink-foreground)')
                .attr('stroke-width', 2)
                .on('click', (event, d) => showDetails(d))
                .call(d3.drag()
                    .on('start', dragstarted)
                    .on('drag', dragged)
                    .on('end', dragended));

            // Labels
            const labels = g.append('g')
                .selectAll('text')
                .data(graphData.nodes)
                .join('text')
                .attr('class', 'node-label')
                .text(d => d.label)
                .attr('fill', 'var(--vscode-editor-foreground)');

            // Simulation
            simulation.on('tick', () => {
                links.attr('d', d => {
                    const dx = d.target.x - d.source.x;
                    const dy = d.target.y - d.source.y;
                    return \`M\${d.source.x},\${d.source.y} L\${d.target.x},\${d.target.y}\`;
                });

                nodes
                    .attr('cx', d => d.x)
                    .attr('cy', d => d.y);

                labels
                    .attr('x', d => d.x)
                    .attr('y', d => d.y + 5);
            });

            // Fonctions
            function getNodeColor(node) {
                const complexity = (node.functionsCount || 0) + (node.classesCount || 0);
                if (complexity > 20) return '#ef4444';
                if (complexity > 10) return '#f59e0b';
                if (complexity > 5) return '#3b82f6';
                return '#10b981';
            }

            function showDetails(node) {
                const panel = document.getElementById('details-panel');
                const content = document.getElementById('details-content');
                
                const details = modulesDetails[node.id] || {};
                
                let html = \`
                    <h2>📄 \${node.label}</h2>
                    \${node.summary ? \`<div class="ai-summary">💡 \${node.summary}</div>\` : ''}
                    
                    <div class="stat-card">
                        <div class="stat-number">\${node.functionsCount || 0}</div>
                        <div class="stat-label">Fonctions</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number">\${node.classesCount || 0}</div>
                        <div class="stat-label">Classes</div>
                    </div>
                \`;

                if (details.functions && details.functions.length > 0) {
                    html += '<div class="function-list"><h3>⚙️ Fonctions</h3>';
                    details.functions.slice(0, 10).forEach(func => {
                        html += \`<div class="function-item">\${func.name}()</div>\`;
                    });
                    html += '</div>';
                }

                if (details.classes && details.classes.length > 0) {
                    html += '<div class="class-list"><h3>🏗️ Classes</h3>';
                    details.classes.slice(0, 5).forEach(cls => {
                        html += \`<div class="class-item">\${cls.name}</div>\`;
                    });
                    html += '</div>';
                }

                html += \`<button onclick="openFile('\${node.id}')">📂 Ouvrir le fichier</button>\`;

                content.innerHTML = html;
                panel.classList.add('visible');
            }

            function closeDetails() {
                document.getElementById('details-panel').classList.remove('visible');
            }

            function openFile(filePath) {
                vscode.postMessage({ command: 'openFile', filePath });
            }

            function resetView() {
                svg.transition().duration(750).call(
                    zoom.transform,
                    d3.zoomIdentity
                );
            }

            function zoomIn() {
                svg.transition().call(zoom.scaleBy, 1.3);
            }

            function zoomOut() {
                svg.transition().call(zoom.scaleBy, 0.7);
            }

            function reanalyze() {
                vscode.postMessage({ command: 'reanalyze' });
            }

            // Recherche
            document.getElementById('search-input').addEventListener('input', (e) => {
                const term = e.target.value.toLowerCase();
                nodes.style('opacity', d => 
                    !term || d.label.toLowerCase().includes(term) ? 1 : 0.2
                );
                labels.style('opacity', d => 
                    !term || d.label.toLowerCase().includes(term) ? 1 : 0.2
                );
            });

            // Drag functions
            function dragstarted(event) {
                if (!event.active) simulation.alphaTarget(0.3).restart();
                event.subject.fx = event.subject.x;
                event.subject.fy = event.subject.y;
            }

            function dragged(event) {
                event.subject.fx = event.x;
                event.subject.fy = event.y;
            }

            function dragended(event) {
                if (!event.active) simulation.alphaTarget(0);
                event.subject.fx = null;
                event.subject.fy = null;
            }
        </script>
    </body>
    </html>`;
}

/**
 * Analyse le fichier courant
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
        vscode.window.showWarningMessage('Ce fichier n\'est pas TypeScript/JavaScript');
        return;
    }

    try {
        const analyzer = new TypeScriptAnalyzer();
        const moduleInfo = analyzer.analyzeFile(filePath);

        if (moduleInfo) {
            const info = [
                `📄 **${path.basename(filePath)}**\n`,
                `⚙️  Fonctions: ${moduleInfo.functions.length}`,
                `🏗️  Classes: ${moduleInfo.classes.length}`,
                `📦 Imports: ${moduleInfo.imports.length}\n`,
                '---\n'
            ];

            if (moduleInfo.functions.length > 0) {
                info.push('**Fonctions:**');
                moduleInfo.functions.forEach(f => {
                    info.push(`  • \`${f.name}\` (ligne ${f.lineNumber})`);
                });
            }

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

export function deactivate() {
    if (currentPanel) {
        currentPanel.dispose();
    }
}
