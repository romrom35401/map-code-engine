"""
Exemple avancé d'utilisation de Code Analyzer
Montre des cas d'usage plus sophistiqués
"""

from code_analyzer import CodeAnalyzer, ModuleInfo
from pathlib import Path
import json
import os


def example_basic_analysis():
    """Exemple 1 : Analyse basique avec résumés IA"""
    print("=" * 70)
    print("EXEMPLE 1 : Analyse basique")
    print("=" * 70)
    
    analyzer = CodeAnalyzer(anthropic_api_key=os.getenv("ANTHROPIC_API_KEY"))
    
    # Analyse le projet courant
    analyzer.analyze_directory(".")
    
    # Génère les résumés IA
    analyzer.generate_ai_summaries()
    
    # Affiche un résumé
    print(analyzer.generate_human_summary())


def example_selective_analysis():
    """Exemple 2 : Analyse sélective (uniquement certains fichiers)"""
    print("\n" + "=" * 70)
    print("EXEMPLE 2 : Analyse sélective")
    print("=" * 70)
    
    analyzer = CodeAnalyzer()
    
    # Analyse seulement des fichiers spécifiques
    files_to_analyze = [
        "code_analyzer.py",
        "example_usage.py"
    ]
    
    for file in files_to_analyze:
        if Path(file).exists():
            module_info = analyzer.analyze_file(file)
            if module_info:
                analyzer.modules[file] = module_info
                print(f"✅ Analysé: {file}")
    
    # Statistiques
    total_funcs = sum(len(m.functions) for m in analyzer.modules.values())
    total_classes = sum(len(m.classes) for m in analyzer.modules.values())
    
    print(f"\n📊 Stats: {len(analyzer.modules)} fichiers, {total_funcs} fonctions, {total_classes} classes")


def example_find_complex_functions():
    """Exemple 3 : Trouve les fonctions les plus complexes"""
    print("\n" + "=" * 70)
    print("EXEMPLE 3 : Détection des fonctions complexes")
    print("=" * 70)
    
    analyzer = CodeAnalyzer()
    analyzer.analyze_directory(".")
    
    # Collecte toutes les fonctions
    all_functions = []
    for file_path, module in analyzer.modules.items():
        for func in module.functions:
            all_functions.append({
                'file': Path(file_path).name,
                'name': func.name,
                'calls_count': len(func.calls),
                'param_count': len(func.parameters),
                'complexity': len(func.calls) + len(func.parameters)  # Métrique simple
            })
    
    # Trie par complexité
    all_functions.sort(key=lambda x: x['complexity'], reverse=True)
    
    print("\n🔥 Top 10 des fonctions les plus complexes :\n")
    for i, func in enumerate(all_functions[:10], 1):
        print(f"{i}. {func['file']}::{func['name']}")
        print(f"   Complexité: {func['complexity']} (appels: {func['calls_count']}, params: {func['param_count']})")


def example_dependency_analysis():
    """Exemple 4 : Analyse détaillée des dépendances"""
    print("\n" + "=" * 70)
    print("EXEMPLE 4 : Analyse des dépendances")
    print("=" * 70)
    
    analyzer = CodeAnalyzer()
    analyzer.analyze_directory(".")
    
    # Trouve les modules les plus importés
    import_counts = {}
    
    for module in analyzer.modules.values():
        for imp in module.imports:
            # Extrait le nom du module principal
            main_module = imp.split('.')[0]
            import_counts[main_module] = import_counts.get(main_module, 0) + 1
    
    # Trie par fréquence
    sorted_imports = sorted(import_counts.items(), key=lambda x: x[1], reverse=True)
    
    print("\n📦 Top 10 des modules les plus importés :\n")
    for module, count in sorted_imports[:10]:
        print(f"  {module}: {count} fois")
    
    # Trouve les modules isolés (pas d'imports internes)
    print("\n🏝️  Modules isolés (aucune dépendance interne) :\n")
    for file_path, module in analyzer.modules.items():
        has_internal_deps = False
        for imp in module.imports:
            for other_path in analyzer.modules.keys():
                if Path(other_path).stem in imp:
                    has_internal_deps = True
                    break
        
        if not has_internal_deps and len(module.imports) > 0:
            print(f"  • {Path(file_path).name}")


def example_generate_module_stats():
    """Exemple 5 : Statistiques détaillées par module"""
    print("\n" + "=" * 70)
    print("EXEMPLE 5 : Statistiques par module")
    print("=" * 70)
    
    analyzer = CodeAnalyzer()
    analyzer.analyze_directory(".")
    
    stats = []
    
    for file_path, module in analyzer.modules.items():
        # Compte les fonctions async
        async_count = sum(1 for f in module.functions if f.is_async)
        
        # Compte les décorateurs
        decorated_count = sum(1 for f in module.functions if f.decorators)
        
        stats.append({
            'file': Path(file_path).name,
            'functions': len(module.functions),
            'async_functions': async_count,
            'decorated': decorated_count,
            'classes': len(module.classes),
            'imports': len(module.imports),
            'loc': 0  # Pourrait être ajouté
        })
    
    # Affiche sous forme de tableau
    print("\n📋 Tableau des statistiques :\n")
    print(f"{'Fichier':<30} {'Fonc':<6} {'Async':<6} {'Déco':<6} {'Classes':<8} {'Imports':<8}")
    print("-" * 70)
    
    for stat in sorted(stats, key=lambda x: x['functions'], reverse=True):
        print(f"{stat['file']:<30} {stat['functions']:<6} {stat['async_functions']:<6} "
              f"{stat['decorated']:<6} {stat['classes']:<8} {stat['imports']:<8}")


def example_export_to_custom_format():
    """Exemple 6 : Export dans un format personnalisé"""
    print("\n" + "=" * 70)
    print("EXEMPLE 6 : Export personnalisé")
    print("=" * 70)
    
    analyzer = CodeAnalyzer()
    analyzer.analyze_directory(".")
    
    # Crée un format Markdown pour documentation
    markdown = ["# 📚 Documentation du Projet\n"]
    markdown.append(f"*Généré automatiquement par Code Analyzer*\n")
    markdown.append(f"**Modules analysés:** {len(analyzer.modules)}\n")
    markdown.append("---\n")
    
    for file_path, module in sorted(analyzer.modules.items()):
        markdown.append(f"\n## 📄 {Path(file_path).name}\n")
        
        if module.classes:
            markdown.append("### Classes\n")
            for cls in module.classes:
                markdown.append(f"- **{cls.name}** (ligne {cls.line_number})")
                if cls.methods:
                    markdown.append(f"  - Méthodes: {', '.join(cls.methods)}")
                markdown.append("")
        
        if module.functions:
            markdown.append("### Fonctions\n")
            for func in module.functions[:5]:  # Limite à 5
                markdown.append(f"- **{func.name}**({', '.join(func.parameters)})")
                if func.is_async:
                    markdown.append("  - ⚡ Asynchrone")
                if func.calls:
                    markdown.append(f"  - Appelle: {', '.join(func.calls[:3])}")
                markdown.append("")
    
    # Sauvegarde
    output_path = Path("analysis_output") / "documentation.md"
    output_path.parent.mkdir(exist_ok=True)
    
    with open(output_path, 'w', encoding='utf-8') as f:
        f.write('\n'.join(markdown))
    
    print(f"\n✅ Documentation exportée vers: {output_path}")


def example_ai_batch_analysis():
    """Exemple 7 : Analyse par lots avec IA (plus efficace)"""
    print("\n" + "=" * 70)
    print("EXEMPLE 7 : Analyse IA optimisée")
    print("=" * 70)
    
    analyzer = CodeAnalyzer(anthropic_api_key=os.getenv("ANTHROPIC_API_KEY"))
    analyzer.analyze_directory(".")
    
    # Génère uniquement pour les modules importants (>3 fonctions)
    important_modules = {
        path: module 
        for path, module in analyzer.modules.items() 
        if len(module.functions) >= 3 or len(module.classes) >= 1
    }
    
    print(f"\n🎯 Génération de résumés IA pour {len(important_modules)} modules importants...")
    
    # Remplace temporairement les modules
    original_modules = analyzer.modules
    analyzer.modules = important_modules
    
    analyzer.generate_ai_summaries()
    
    # Restaure tous les modules
    for path, module in important_modules.items():
        original_modules[path] = module
    
    analyzer.modules = original_modules
    
    print("\n✅ Analyse optimisée terminée !")


# Menu interactif
def main():
    print("""
    ╔═══════════════════════════════════════════════════════════╗
    ║        🚀 Code Analyzer - Exemples Avancés               ║
    ╚═══════════════════════════════════════════════════════════╝
    
    Choisis un exemple :
    
    1. Analyse basique avec résumés IA
    2. Analyse sélective (fichiers spécifiques)
    3. Détection des fonctions complexes
    4. Analyse des dépendances
    5. Statistiques détaillées par module
    6. Export documentation Markdown
    7. Analyse IA optimisée (batch)
    0. Lancer tous les exemples
    """)
    
    choice = input("Ton choix (0-7) : ").strip()
    
    examples = {
        '1': example_basic_analysis,
        '2': example_selective_analysis,
        '3': example_find_complex_functions,
        '4': example_dependency_analysis,
        '5': example_generate_module_stats,
        '6': example_export_to_custom_format,
        '7': example_ai_batch_analysis,
    }
    
    if choice == '0':
        for func in examples.values():
            func()
    elif choice in examples:
        examples[choice]()
    else:
        print("❌ Choix invalide")


if __name__ == "__main__":
    main()
