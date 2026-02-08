"""
Code Analyzer - Phase 1: Le Moteur
Analyse automatique de projets Python avec AST + IA
"""

import ast
import os
import json
from pathlib import Path
from typing import Dict, List, Set, Optional
from dataclasses import dataclass, asdict
import anthropic


@dataclass
class FunctionInfo:
    """Information sur une fonction"""
    name: str
    line_number: int
    calls: List[str]  # Fonctions appelées
    decorators: List[str]
    is_async: bool
    parameters: List[str]


@dataclass
class ClassInfo:
    """Information sur une classe"""
    name: str
    line_number: int
    methods: List[str]
    base_classes: List[str]


@dataclass
class ModuleInfo:
    """Information complète sur un module"""
    file_path: str
    imports: List[str]
    functions: List[FunctionInfo]
    classes: List[ClassInfo]
    global_variables: List[str]
    ai_summary: Optional[str] = None


class ASTAnalyzer(ast.NodeVisitor):
    """Visiteur AST pour extraire les informations du code"""
    
    def __init__(self):
        self.imports = []
        self.functions = []
        self.classes = []
        self.global_variables = []
        self.current_function_calls = []
        
    def visit_Import(self, node):
        """Capture les imports standards"""
        for alias in node.names:
            self.imports.append(alias.name)
        self.generic_visit(node)
    
    def visit_ImportFrom(self, node):
        """Capture les imports 'from X import Y'"""
        module = node.module or ""
        for alias in node.names:
            self.imports.append(f"{module}.{alias.name}" if module else alias.name)
        self.generic_visit(node)
    
    def visit_FunctionDef(self, node):
        """Analyse une fonction"""
        self.current_function_calls = []
        
        # Extraire les appels de fonction dans le corps
        for child in ast.walk(node):
            if isinstance(child, ast.Call):
                if isinstance(child.func, ast.Name):
                    self.current_function_calls.append(child.func.id)
                elif isinstance(child.func, ast.Attribute):
                    self.current_function_calls.append(child.func.attr)
        
        func_info = FunctionInfo(
            name=node.name,
            line_number=node.lineno,
            calls=list(set(self.current_function_calls)),  # Déduplique
            decorators=[self._get_decorator_name(d) for d in node.decorator_list],
            is_async=isinstance(node, ast.AsyncFunctionDef),
            parameters=[arg.arg for arg in node.args.args]
        )
        
        self.functions.append(func_info)
        self.generic_visit(node)
    
    def visit_AsyncFunctionDef(self, node):
        """Fonction async"""
        self.visit_FunctionDef(node)
    
    def visit_ClassDef(self, node):
        """Analyse une classe"""
        methods = [n.name for n in node.body if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef))]
        base_classes = [self._get_name(base) for base in node.bases]
        
        class_info = ClassInfo(
            name=node.name,
            line_number=node.lineno,
            methods=methods,
            base_classes=base_classes
        )
        
        self.classes.append(class_info)
        self.generic_visit(node)
    
    def visit_Assign(self, node):
        """Capture les variables globales"""
        for target in node.targets:
            if isinstance(target, ast.Name):
                self.global_variables.append(target.id)
        self.generic_visit(node)
    
    def _get_decorator_name(self, decorator):
        """Extrait le nom d'un décorateur"""
        if isinstance(decorator, ast.Name):
            return decorator.id
        elif isinstance(decorator, ast.Call):
            return self._get_name(decorator.func)
        return "unknown"
    
    def _get_name(self, node):
        """Extrait un nom depuis différents types de nœuds"""
        if isinstance(node, ast.Name):
            return node.id
        elif isinstance(node, ast.Attribute):
            return node.attr
        return "unknown"


class CodeAnalyzer:
    """Analyseur principal de code"""
    
    def __init__(self, anthropic_api_key: Optional[str] = None):
        self.modules: Dict[str, ModuleInfo] = {}
        self.client = anthropic.Anthropic(api_key=anthropic_api_key) if anthropic_api_key else None
    
    def analyze_file(self, file_path: str) -> Optional[ModuleInfo]:
        """Analyse un fichier Python"""
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                code = f.read()
            
            tree = ast.parse(code, filename=file_path)
            analyzer = ASTAnalyzer()
            analyzer.visit(tree)
            
            module_info = ModuleInfo(
                file_path=file_path,
                imports=analyzer.imports,
                functions=analyzer.functions,
                classes=analyzer.classes,
                global_variables=analyzer.global_variables
            )
            
            return module_info
            
        except Exception as e:
            print(f"❌ Erreur lors de l'analyse de {file_path}: {e}")
            return None
    
    def analyze_directory(self, directory: str, exclude_dirs: Set[str] = None):
        """Analyse tous les fichiers Python d'un répertoire"""
        if exclude_dirs is None:
            exclude_dirs = {'venv', '__pycache__', '.git', 'node_modules', '.venv'}
        
        path = Path(directory)
        python_files = []
        
        for file_path in path.rglob('*.py'):
            # Skip excluded directories
            if any(excluded in file_path.parts for excluded in exclude_dirs):
                continue
            python_files.append(file_path)
        
        print(f"🔍 Analyse de {len(python_files)} fichiers Python...")
        
        for file_path in python_files:
            module_info = self.analyze_file(str(file_path))
            if module_info:
                self.modules[str(file_path)] = module_info
                print(f"✅ {file_path.name}")
    
    def generate_ai_summaries(self):
        """Génère des résumés IA pour chaque module"""
        if not self.client:
            print("⚠️  API Claude non configurée. Résumés IA ignorés.")
            return
        
        print(f"\n🤖 Génération de résumés IA pour {len(self.modules)} modules...")
        
        for file_path, module in self.modules.items():
            try:
                # Prépare un contexte pour l'IA
                context = self._build_context(module)
                
                message = self.client.messages.create(
                    model="claude-sonnet-4-20250514",
                    max_tokens=150,
                    messages=[{
                        "role": "user",
                        "content": f"""Résume ce module Python en UNE phrase courte et claire (maximum 15 mots).
Concentre-toi sur l'objectif principal du module.

Contexte:
{context}

Réponds UNIQUEMENT avec la phrase de résumé, sans préambule."""
                    }]
                )
                
                summary = message.content[0].text.strip()
                module.ai_summary = summary
                print(f"  ✨ {Path(file_path).name}: {summary}")
                
            except Exception as e:
                print(f"  ⚠️  Erreur IA pour {file_path}: {e}")
                module.ai_summary = "Résumé non disponible"
    
    def _build_context(self, module: ModuleInfo) -> str:
        """Construit un contexte concis pour l'IA"""
        context_parts = []
        
        if module.imports:
            context_parts.append(f"Imports: {', '.join(module.imports[:5])}")
        
        if module.classes:
            class_names = [c.name for c in module.classes[:3]]
            context_parts.append(f"Classes: {', '.join(class_names)}")
        
        if module.functions:
            func_names = [f.name for f in module.functions[:5]]
            context_parts.append(f"Fonctions: {', '.join(func_names)}")
        
        return "\n".join(context_parts)
    
    def build_dependency_graph(self) -> Dict:
        """Construit le graphe de dépendances"""
        graph = {
            "nodes": [],
            "edges": []
        }
        
        # Créer les nœuds
        for file_path, module in self.modules.items():
            node = {
                "id": file_path,
                "label": Path(file_path).name,
                "summary": module.ai_summary or "Pas de résumé",
                "functions_count": len(module.functions),
                "classes_count": len(module.classes)
            }
            graph["nodes"].append(node)
        
        # Créer les arêtes (dépendances entre fichiers)
        for file_path, module in self.modules.items():
            for import_name in module.imports:
                # Cherche si l'import correspond à un autre module du projet
                for other_path in self.modules.keys():
                    if Path(other_path).stem in import_name:
                        graph["edges"].append({
                            "from": file_path,
                            "to": other_path,
                            "type": "import"
                        })
        
        return graph
    
    def generate_human_summary(self) -> str:
        """Génère un résumé textuel pour un humain"""
        summary_lines = [
            "=" * 70,
            "📊 RÉSUMÉ DU PROJET",
            "=" * 70,
            "",
            f"📁 Nombre total de fichiers analysés: {len(self.modules)}",
            ""
        ]
        
        total_functions = sum(len(m.functions) for m in self.modules.values())
        total_classes = sum(len(m.classes) for m in self.modules.values())
        
        summary_lines.extend([
            f"⚙️  Fonctions totales: {total_functions}",
            f"🏗️  Classes totales: {total_classes}",
            "",
            "=" * 70,
            "📄 MODULES DU PROJET",
            "=" * 70,
            ""
        ])
        
        for file_path, module in sorted(self.modules.items()):
            file_name = Path(file_path).name
            summary_lines.append(f"📌 {file_name}")
            
            if module.ai_summary:
                summary_lines.append(f"   💡 {module.ai_summary}")
            
            summary_lines.append(f"   • {len(module.functions)} fonction(s), {len(module.classes)} classe(s)")
            
            if module.classes:
                class_names = [c.name for c in module.classes[:3]]
                summary_lines.append(f"   • Classes: {', '.join(class_names)}")
            
            if module.functions:
                func_names = [f.name for f in module.functions[:5]]
                summary_lines.append(f"   • Fonctions: {', '.join(func_names)}")
            
            summary_lines.append("")
        
        return "\n".join(summary_lines)
    
    def save_results(self, output_dir: str = "analysis_output"):
        """Sauvegarde tous les résultats"""
        output_path = Path(output_dir)
        output_path.mkdir(exist_ok=True)
        
        # 1. Graphe JSON
        graph = self.build_dependency_graph()
        with open(output_path / "dependency_graph.json", 'w', encoding='utf-8') as f:
            json.dump(graph, f, indent=2, ensure_ascii=False)
        print(f"💾 Graphe sauvegardé: {output_path / 'dependency_graph.json'}")
        
        # 2. Détails complets JSON
        modules_dict = {
            path: {
                **asdict(module),
                'functions': [asdict(f) for f in module.functions],
                'classes': [asdict(c) for c in module.classes]
            }
            for path, module in self.modules.items()
        }
        
        with open(output_path / "modules_details.json", 'w', encoding='utf-8') as f:
            json.dump(modules_dict, f, indent=2, ensure_ascii=False)
        print(f"💾 Détails sauvegardés: {output_path / 'modules_details.json'}")
        
        # 3. Résumé humain
        human_summary = self.generate_human_summary()
        with open(output_path / "project_summary.txt", 'w', encoding='utf-8') as f:
            f.write(human_summary)
        print(f"💾 Résumé humain: {output_path / 'project_summary.txt'}")
        
        return output_path


# Point d'entrée principal
if __name__ == "__main__":
    import sys
    
    # Configuration
    project_path = sys.argv[1] if len(sys.argv) > 1 else "."
    api_key = os.getenv("ANTHROPIC_API_KEY")  # Lire depuis variable d'environnement
    
    print("🚀 Code Analyzer - Phase 1")
    print(f"📂 Projet: {project_path}")
    print()
    
    # Analyse
    analyzer = CodeAnalyzer(anthropic_api_key=api_key)
    analyzer.analyze_directory(project_path)
    
    # Génération des résumés IA
    if api_key:
        analyzer.generate_ai_summaries()
    else:
        print("⚠️  ANTHROPIC_API_KEY non définie. Résumés IA désactivés.")
        print("   Pour activer: export ANTHROPIC_API_KEY='votre-clé'")
    
    # Sauvegarde des résultats
    print("\n💾 Sauvegarde des résultats...")
    output_path = analyzer.save_results()
    
    print("\n✅ Analyse terminée!")
    print(f"📁 Résultats disponibles dans: {output_path}")
