"""
Exemple d'utilisation du Code Analyzer
"""

from code_analyzer import CodeAnalyzer
import os


def main():
    # Configure ta clé API Claude (optionnel mais recommandé)
    # Tu peux aussi la mettre dans une variable d'environnement: ANTHROPIC_API_KEY
    api_key = "sk-ant-..."  # ⬅️ Remplace par ta clé API
    
    # Ou utilise la variable d'environnement
    api_key = os.getenv("ANTHROPIC_API_KEY")
    
    # Crée l'analyseur
    analyzer = CodeAnalyzer(anthropic_api_key=api_key)
    
    # Analyse un projet (remplace par le chemin de ton projet)
    project_path = "./mon_projet"
    
    print("🔍 Analyse du projet...")
    analyzer.analyze_directory(project_path)
    
    # Génère les résumés IA (nécessite une clé API)
    if api_key:
        print("\n🤖 Génération des résumés IA...")
        analyzer.generate_ai_summaries()
    
    # Sauvegarde les résultats
    print("\n💾 Sauvegarde des résultats...")
    output_path = analyzer.save_results()
    
    # Affiche le résumé
    print("\n" + analyzer.generate_human_summary())
    
    print(f"\n✅ Analyse terminée!")
    print(f"📁 Résultats dans: {output_path}")


if __name__ == "__main__":
    main()
