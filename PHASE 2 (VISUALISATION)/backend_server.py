"""
Backend Server pour Code Analyzer Dashboard
Sert les données d'analyse au frontend React
"""

from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS
import json
import os
from pathlib import Path

app = Flask(__name__)
CORS(app)  # Active CORS pour les requêtes du frontend

# Configuration
ANALYSIS_DIR = Path('./analysis_output')


@app.route('/api/health')
def health():
    """Healthcheck endpoint"""
    return jsonify({'status': 'ok', 'message': 'Code Analyzer API is running'})


@app.route('/api/dependency_graph.json')
def get_dependency_graph():
    """Retourne le graphe de dépendances"""
    try:
        graph_path = ANALYSIS_DIR / 'dependency_graph.json'
        
        if not graph_path.exists():
            return jsonify({'error': 'No analysis found. Please run analysis first.'}), 404
        
        with open(graph_path, 'r', encoding='utf-8') as f:
            graph_data = json.load(f)
        
        return jsonify(graph_data)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/modules_details.json')
def get_modules_details():
    """Retourne les détails des modules"""
    try:
        details_path = ANALYSIS_DIR / 'modules_details.json'
        
        if not details_path.exists():
            return jsonify({'error': 'No modules details found.'}), 404
        
        with open(details_path, 'r', encoding='utf-8') as f:
            modules_data = json.load(f)
        
        return jsonify(modules_data)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/project_summary')
def get_project_summary():
    """Retourne le résumé du projet"""
    try:
        summary_path = ANALYSIS_DIR / 'project_summary.txt'
        
        if not summary_path.exists():
            return jsonify({'error': 'No project summary found.'}), 404
        
        with open(summary_path, 'r', encoding='utf-8') as f:
            summary = f.read()
        
        return jsonify({'summary': summary})
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/stats')
def get_stats():
    """Retourne les statistiques du projet"""
    try:
        graph_path = ANALYSIS_DIR / 'dependency_graph.json'
        
        if not graph_path.exists():
            return jsonify({'error': 'No analysis found.'}), 404
        
        with open(graph_path, 'r', encoding='utf-8') as f:
            graph_data = json.load(f)
        
        total_files = len(graph_data['nodes'])
        total_dependencies = len(graph_data['edges'])
        total_functions = sum(node.get('functionsCount', 0) for node in graph_data['nodes'])
        total_classes = sum(node.get('classesCount', 0) for node in graph_data['nodes'])
        
        stats = {
            'totalFiles': total_files,
            'totalDependencies': total_dependencies,
            'totalFunctions': total_functions,
            'totalClasses': total_classes,
            'averageFunctionsPerFile': round(total_functions / total_files, 2) if total_files > 0 else 0,
            'averageClassesPerFile': round(total_classes / total_files, 2) if total_files > 0 else 0,
        }
        
        return jsonify(stats)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/search')
def search_modules():
    """Recherche dans les modules"""
    from flask import request
    
    try:
        query = request.args.get('q', '').lower()
        
        if not query:
            return jsonify({'error': 'Missing query parameter'}), 400
        
        details_path = ANALYSIS_DIR / 'modules_details.json'
        
        if not details_path.exists():
            return jsonify({'error': 'No modules details found.'}), 404
        
        with open(details_path, 'r', encoding='utf-8') as f:
            modules_data = json.load(f)
        
        # Recherche dans les noms de modules, fonctions, classes
        results = []
        
        for file_path, module in modules_data.items():
            file_name = Path(file_path).name
            
            # Recherche dans le nom du fichier
            if query in file_name.lower():
                results.append({
                    'type': 'file',
                    'path': file_path,
                    'name': file_name,
                    'summary': module.get('ai_summary', '')
                })
            
            # Recherche dans les fonctions
            for func in module.get('functions', []):
                if query in func['name'].lower():
                    results.append({
                        'type': 'function',
                        'path': file_path,
                        'name': func['name'],
                        'file': file_name,
                        'line': func.get('line_number')
                    })
            
            # Recherche dans les classes
            for cls in module.get('classes', []):
                if query in cls['name'].lower():
                    results.append({
                        'type': 'class',
                        'path': file_path,
                        'name': cls['name'],
                        'file': file_name,
                        'line': cls.get('line_number')
                    })
        
        return jsonify({'results': results, 'count': len(results)})
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/module/<path:module_path>')
def get_module_details(module_path):
    """Retourne les détails d'un module spécifique"""
    try:
        details_path = ANALYSIS_DIR / 'modules_details.json'
        
        if not details_path.exists():
            return jsonify({'error': 'No modules details found.'}), 404
        
        with open(details_path, 'r', encoding='utf-8') as f:
            modules_data = json.load(f)
        
        # Cherche le module
        for file_path, module in modules_data.items():
            if module_path in file_path:
                return jsonify(module)
        
        return jsonify({'error': 'Module not found'}), 404
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/analyze', methods=['POST'])
def trigger_analysis():
    """Déclenche une nouvelle analyse"""
    from flask import request
    import subprocess
    
    try:
        data = request.get_json()
        project_path = data.get('projectPath', '.')
        
        # Lance l'analyseur Python
        result = subprocess.run(
            ['python', 'code_analyzer.py', project_path],
            capture_output=True,
            text=True
        )
        
        if result.returncode == 0:
            return jsonify({
                'success': True,
                'message': 'Analysis completed successfully',
                'output': result.stdout
            })
        else:
            return jsonify({
                'success': False,
                'error': result.stderr
            }), 500
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# Serve React app (en production)
@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve_react(path):
    """Sert l'application React en production"""
    react_build_dir = Path('./web-dashboard/dist')
    
    if path and (react_build_dir / path).exists():
        return send_from_directory(react_build_dir, path)
    else:
        return send_from_directory(react_build_dir, 'index.html')


if __name__ == '__main__':
    print("🚀 Code Analyzer Backend Server")
    print("=" * 50)
    print(f"📂 Analysis directory: {ANALYSIS_DIR.absolute()}")
    print("🌐 API endpoints:")
    print("   GET  /api/health")
    print("   GET  /api/dependency_graph.json")
    print("   GET  /api/modules_details.json")
    print("   GET  /api/project_summary")
    print("   GET  /api/stats")
    print("   GET  /api/search?q=<query>")
    print("   GET  /api/module/<path>")
    print("   POST /api/analyze")
    print("=" * 50)
    print("✅ Server running on http://localhost:5000")
    print()
    
    app.run(debug=True, port=5000, host='0.0.0.0')
