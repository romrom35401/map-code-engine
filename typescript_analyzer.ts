/**
 * Code Analyzer - TypeScript Version
 * Pour extension VSCode
 */

import * as ts from 'typescript';
import * as fs from 'fs';
import * as path from 'path';
import Anthropic from '@anthropic-ai/sdk';

interface FunctionInfo {
    name: string;
    lineNumber: number;
    calls: string[];
    isAsync: boolean;
    parameters: string[];
}

interface ClassInfo {
    name: string;
    lineNumber: number;
    methods: string[];
    extends?: string[];
}

interface ModuleInfo {
    filePath: string;
    imports: string[];
    exports: string[];
    functions: FunctionInfo[];
    classes: ClassInfo[];
    aiSummary?: string;
}

interface DependencyGraph {
    nodes: Array<{
        id: string;
        label: string;
        summary: string;
        functionsCount: number;
        classesCount: number;
    }>;
    edges: Array<{
        from: string;
        to: string;
        type: string;
    }>;
}

export class TypeScriptAnalyzer {
    private modules: Map<string, ModuleInfo> = new Map();
    private anthropicClient?: Anthropic;

    constructor(anthropicApiKey?: string) {
        if (anthropicApiKey) {
            this.anthropicClient = new Anthropic({ apiKey: anthropicApiKey });
        }
    }

    /**
     * Analyse un fichier TypeScript/JavaScript
     */
    analyzeFile(filePath: string): ModuleInfo | null {
        try {
            const sourceCode = fs.readFileSync(filePath, 'utf-8');
            const sourceFile = ts.createSourceFile(
                filePath,
                sourceCode,
                ts.ScriptTarget.Latest,
                true
            );

            const moduleInfo: ModuleInfo = {
                filePath,
                imports: [],
                exports: [],
                functions: [],
                classes: []
            };

            // Parcours l'AST TypeScript
            this.visitNode(sourceFile, moduleInfo);

            return moduleInfo;

        } catch (error) {
            console.error(`❌ Erreur lors de l'analyse de ${filePath}:`, error);
            return null;
        }
    }

    /**
     * Visite récursive de l'AST
     */
    private visitNode(node: ts.Node, moduleInfo: ModuleInfo): void {
        // Détecte les imports
        if (ts.isImportDeclaration(node)) {
            const moduleSpecifier = (node.moduleSpecifier as ts.StringLiteral).text;
            moduleInfo.imports.push(moduleSpecifier);
        }

        // Détecte les exports
        if (ts.isExportDeclaration(node) && node.moduleSpecifier) {
            const moduleSpecifier = (node.moduleSpecifier as ts.StringLiteral).text;
            moduleInfo.exports.push(moduleSpecifier);
        }

        // Détecte les fonctions
        if (ts.isFunctionDeclaration(node) && node.name) {
            const functionInfo = this.extractFunctionInfo(node);
            moduleInfo.functions.push(functionInfo);
        }

        // Détecte les arrow functions assignées
        if (ts.isVariableStatement(node)) {
            node.declarationList.declarations.forEach(declaration => {
                if (declaration.initializer && ts.isArrowFunction(declaration.initializer)) {
                    const name = (declaration.name as ts.Identifier).text;
                    const functionInfo = this.extractArrowFunctionInfo(name, declaration.initializer);
                    moduleInfo.functions.push(functionInfo);
                }
            });
        }

        // Détecte les classes
        if (ts.isClassDeclaration(node) && node.name) {
            const classInfo = this.extractClassInfo(node);
            moduleInfo.classes.push(classInfo);
        }

        // Continue la visite récursive
        ts.forEachChild(node, child => this.visitNode(child, moduleInfo));
    }

    /**
     * Extrait les infos d'une fonction
     */
    private extractFunctionInfo(node: ts.FunctionDeclaration): FunctionInfo {
        const calls: string[] = [];
        
        // Cherche les appels de fonction dans le corps
        const visitCalls = (n: ts.Node) => {
            if (ts.isCallExpression(n)) {
                if (ts.isIdentifier(n.expression)) {
                    calls.push(n.expression.text);
                } else if (ts.isPropertyAccessExpression(n.expression)) {
                    calls.push(n.expression.name.text);
                }
            }
            ts.forEachChild(n, visitCalls);
        };

        if (node.body) {
            visitCalls(node.body);
        }

        return {
            name: node.name!.text,
            lineNumber: ts.getLineAndCharacterOfPosition(
                node.getSourceFile(),
                node.getStart()
            ).line + 1,
            calls: [...new Set(calls)], // Déduplique
            isAsync: node.modifiers?.some(m => m.kind === ts.SyntaxKind.AsyncKeyword) || false,
            parameters: node.parameters.map(p => (p.name as ts.Identifier).text)
        };
    }

    /**
     * Extrait les infos d'une arrow function
     */
    private extractArrowFunctionInfo(name: string, node: ts.ArrowFunction): FunctionInfo {
        const calls: string[] = [];
        
        const visitCalls = (n: ts.Node) => {
            if (ts.isCallExpression(n)) {
                if (ts.isIdentifier(n.expression)) {
                    calls.push(n.expression.text);
                }
            }
            ts.forEachChild(n, visitCalls);
        };

        visitCalls(node.body);

        return {
            name,
            lineNumber: ts.getLineAndCharacterOfPosition(
                node.getSourceFile(),
                node.getStart()
            ).line + 1,
            calls: [...new Set(calls)],
            isAsync: node.modifiers?.some(m => m.kind === ts.SyntaxKind.AsyncKeyword) || false,
            parameters: node.parameters.map(p => (p.name as ts.Identifier).text)
        };
    }

    /**
     * Extrait les infos d'une classe
     */
    private extractClassInfo(node: ts.ClassDeclaration): ClassInfo {
        const methods: string[] = [];
        const extendsClause: string[] = [];

        // Extrait les méthodes
        node.members.forEach(member => {
            if (ts.isMethodDeclaration(member) && member.name) {
                methods.push((member.name as ts.Identifier).text);
            }
        });

        // Extrait les classes héritées
        if (node.heritageClauses) {
            node.heritageClauses.forEach(clause => {
                clause.types.forEach(type => {
                    extendsClause.push(type.expression.getText());
                });
            });
        }

        return {
            name: node.name!.text,
            lineNumber: ts.getLineAndCharacterOfPosition(
                node.getSourceFile(),
                node.getStart()
            ).line + 1,
            methods,
            extends: extendsClause.length > 0 ? extendsClause : undefined
        };
    }

    /**
     * Analyse un répertoire entier
     */
    async analyzeDirectory(
        dirPath: string,
        excludeDirs: Set<string> = new Set(['node_modules', 'dist', 'build', '.git'])
    ): Promise<void> {
        const files = this.getTypeScriptFiles(dirPath, excludeDirs);
        
        console.log(`🔍 Analyse de ${files.length} fichiers TypeScript/JavaScript...`);

        for (const file of files) {
            const moduleInfo = this.analyzeFile(file);
            if (moduleInfo) {
                this.modules.set(file, moduleInfo);
                console.log(`✅ ${path.basename(file)}`);
            }
        }
    }

    /**
     * Récupère tous les fichiers TS/JS d'un répertoire
     */
    private getTypeScriptFiles(dirPath: string, excludeDirs: Set<string>): string[] {
        const files: string[] = [];

        const walk = (dir: string) => {
            const entries = fs.readdirSync(dir, { withFileTypes: true });

            for (const entry of entries) {
                const fullPath = path.join(dir, entry.name);

                if (entry.isDirectory()) {
                    if (!excludeDirs.has(entry.name)) {
                        walk(fullPath);
                    }
                } else if (entry.isFile()) {
                    const ext = path.extname(entry.name);
                    if (['.ts', '.tsx', '.js', '.jsx'].includes(ext)) {
                        files.push(fullPath);
                    }
                }
            }
        };

        walk(dirPath);
        return files;
    }

    /**
     * Génère des résumés IA avec Claude
     */
    async generateAISummaries(): Promise<void> {
        if (!this.anthropicClient) {
            console.log('⚠️  API Claude non configurée. Résumés IA ignorés.');
            return;
        }

        console.log(`\n🤖 Génération de résumés IA pour ${this.modules.size} modules...`);

        for (const [filePath, module] of this.modules.entries()) {
            try {
                const context = this.buildContext(module);
                
                const message = await this.anthropicClient.messages.create({
                    model: 'claude-sonnet-4-20250514',
                    max_tokens: 150,
                    messages: [{
                        role: 'user',
                        content: `Résume ce module TypeScript/JavaScript en UNE phrase courte et claire (maximum 15 mots).
Concentre-toi sur l'objectif principal du module.

Contexte:
${context}

Réponds UNIQUEMENT avec la phrase de résumé, sans préambule.`
                    }]
                });

                const summary = message.content[0].type === 'text' 
                    ? message.content[0].text.trim() 
                    : 'Résumé non disponible';
                    
                module.aiSummary = summary;
                console.log(`  ✨ ${path.basename(filePath)}: ${summary}`);

            } catch (error) {
                console.error(`  ⚠️  Erreur IA pour ${filePath}:`, error);
                module.aiSummary = 'Résumé non disponible';
            }
        }
    }

    /**
     * Construit le contexte pour l'IA
     */
    private buildContext(module: ModuleInfo): string {
        const parts: string[] = [];

        if (module.imports.length > 0) {
            parts.push(`Imports: ${module.imports.slice(0, 5).join(', ')}`);
        }

        if (module.classes.length > 0) {
            const classNames = module.classes.slice(0, 3).map(c => c.name);
            parts.push(`Classes: ${classNames.join(', ')}`);
        }

        if (module.functions.length > 0) {
            const funcNames = module.functions.slice(0, 5).map(f => f.name);
            parts.push(`Fonctions: ${funcNames.join(', ')}`);
        }

        return parts.join('\n');
    }

    /**
     * Construit le graphe de dépendances
     */
    buildDependencyGraph(): DependencyGraph {
        const graph: DependencyGraph = {
            nodes: [],
            edges: []
        };

        // Créer les nœuds
        for (const [filePath, module] of this.modules.entries()) {
            graph.nodes.push({
                id: filePath,
                label: path.basename(filePath),
                summary: module.aiSummary || 'Pas de résumé',
                functionsCount: module.functions.length,
                classesCount: module.classes.length
            });
        }

        // Créer les arêtes (imports)
        for (const [filePath, module] of this.modules.entries()) {
            for (const importPath of module.imports) {
                // Cherche si l'import correspond à un module du projet
                for (const [otherPath] of this.modules.entries()) {
                    if (otherPath.includes(importPath) || importPath.includes(path.basename(otherPath, path.extname(otherPath)))) {
                        graph.edges.push({
                            from: filePath,
                            to: otherPath,
                            type: 'import'
                        });
                    }
                }
            }
        }

        return graph;
    }

    /**
     * Génère un résumé textuel
     */
    generateHumanSummary(): string {
        const lines: string[] = [
            '='.repeat(70),
            '📊 RÉSUMÉ DU PROJET',
            '='.repeat(70),
            '',
            `📁 Nombre total de fichiers analysés: ${this.modules.size}`,
            ''
        ];

        let totalFunctions = 0;
        let totalClasses = 0;

        for (const module of this.modules.values()) {
            totalFunctions += module.functions.length;
            totalClasses += module.classes.length;
        }

        lines.push(
            `⚙️  Fonctions totales: ${totalFunctions}`,
            `🏗️  Classes totales: ${totalClasses}`,
            '',
            '='.repeat(70),
            '📄 MODULES DU PROJET',
            '='.repeat(70),
            ''
        );

        for (const [filePath, module] of this.modules.entries()) {
            const fileName = path.basename(filePath);
            lines.push(`📌 ${fileName}`);

            if (module.aiSummary) {
                lines.push(`   💡 ${module.aiSummary}`);
            }

            lines.push(`   • ${module.functions.length} fonction(s), ${module.classes.length} classe(s)`);

            if (module.classes.length > 0) {
                const classNames = module.classes.slice(0, 3).map(c => c.name);
                lines.push(`   • Classes: ${classNames.join(', ')}`);
            }

            if (module.functions.length > 0) {
                const funcNames = module.functions.slice(0, 5).map(f => f.name);
                lines.push(`   • Fonctions: ${funcNames.join(', ')}`);
            }

            lines.push('');
        }

        return lines.join('\n');
    }

    /**
     * Sauvegarde les résultats
     */
    saveResults(outputDir: string = 'analysis_output'): string {
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
        }

        // 1. Graphe JSON
        const graph = this.buildDependencyGraph();
        fs.writeFileSync(
            path.join(outputDir, 'dependency_graph.json'),
            JSON.stringify(graph, null, 2),
            'utf-8'
        );
        console.log(`💾 Graphe sauvegardé: ${path.join(outputDir, 'dependency_graph.json')}`);

        // 2. Détails des modules
        const modulesData = Array.from(this.modules.entries()).reduce((acc, [filePath, module]) => {
            acc[filePath] = module;
            return acc;
        }, {} as Record<string, ModuleInfo>);

        fs.writeFileSync(
            path.join(outputDir, 'modules_details.json'),
            JSON.stringify(modulesData, null, 2),
            'utf-8'
        );
        console.log(`💾 Détails sauvegardés: ${path.join(outputDir, 'modules_details.json')}`);

        // 3. Résumé humain
        const summary = this.generateHumanSummary();
        fs.writeFileSync(
            path.join(outputDir, 'project_summary.txt'),
            summary,
            'utf-8'
        );
        console.log(`💾 Résumé humain: ${path.join(outputDir, 'project_summary.txt')}`);

        return outputDir;
    }
}

// Export pour utilisation dans l'extension VSCode
export default TypeScriptAnalyzer;
