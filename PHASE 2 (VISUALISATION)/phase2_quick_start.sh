#!/bin/bash

# 🎨 Code Analyzer Phase 2 - Quick Start Script

echo "🎨 Code Analyzer - Phase 2 : La Visualisation"
echo "=============================================="
echo ""

# Vérifier Python
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 requis. Installe-le d'abord."
    exit 1
fi

# Vérifier Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js requis. Installe-le d'abord."
    echo "   https://nodejs.org/"
    exit 1
fi

echo "✅ Prérequis OK"
echo ""

# Menu de choix
echo "Que veux-tu faire ?"
echo ""
echo "1. 🌐 Lancer le Dashboard Web"
echo "2. 🔌 Tester l'Extension VSCode"
echo "3. 📦 Installer toutes les dépendances"
echo "4. 🚀 Tout en un (analyse + dashboard)"
echo ""
read -p "Ton choix (1-4) : " choice

case $choice in
    1)
        echo ""
        echo "🌐 Lancement du Dashboard Web..."
        echo "================================"
        echo ""
        
        # Installer dépendances backend
        echo "📦 Installation dépendances Python..."
        pip3 install flask flask-cors --break-system-packages 2>/dev/null || pip3 install flask flask-cors
        
        # Installer dépendances frontend
        echo "📦 Installation dépendances Node.js..."
        cd web-dashboard
        npm install
        
        # Vérifier si analyse existe
        if [ ! -d "../analysis_output" ]; then
            echo ""
            echo "⚠️  Aucune analyse trouvée."
            read -p "Analyser le projet courant ? (O/n) : " analyze
            
            if [[ ! $analyze =~ ^[Nn]$ ]]; then
                cd ..
                python3 code_analyzer.py .
                cd web-dashboard
            fi
        fi
        
        echo ""
        echo "🚀 Lancement du serveur..."
        echo ""
        echo "Backend: http://localhost:5000"
        echo "Frontend: http://localhost:3000"
        echo ""
        
        # Lance les deux serveurs en parallèle
        (cd .. && python3 backend_server.py) &
        BACKEND_PID=$!
        
        sleep 3
        npm run dev &
        FRONTEND_PID=$!
        
        echo ""
        echo "✅ Serveurs lancés !"
        echo "📍 Ouvre ton navigateur sur http://localhost:3000"
        echo ""
        echo "Appuie sur Ctrl+C pour arrêter les serveurs"
        
        # Attendre Ctrl+C
        trap "kill $BACKEND_PID $FRONTEND_PID; exit" INT
        wait
        ;;
        
    2)
        echo ""
        echo "🔌 Test de l'Extension VSCode..."
        echo "==============================="
        echo ""
        
        cd vscode-extension-v2
        
        echo "📦 Installation dépendances..."
        npm install
        
        echo "🔨 Compilation TypeScript..."
        npm run compile
        
        echo ""
        echo "✅ Extension prête !"
        echo ""
        echo "Prochaines étapes :"
        echo "1. Ouvre VSCode : code ."
        echo "2. Appuie sur F5 pour lancer l'extension"
        echo "3. Dans la nouvelle fenêtre, ouvre un projet"
        echo "4. Ctrl+Shift+P → 'Code Analyzer: Analyser et Visualiser'"
        echo ""
        
        read -p "Ouvrir VSCode maintenant ? (O/n) : " open_vscode
        
        if [[ ! $open_vscode =~ ^[Nn]$ ]]; then
            code .
        fi
        ;;
        
    3)
        echo ""
        echo "📦 Installation de toutes les dépendances..."
        echo "==========================================="
        echo ""
        
        # Python (Phase 1)
        echo "1️⃣ Python (Phase 1)..."
        pip3 install -r requirements.txt --break-system-packages 2>/dev/null || pip3 install -r requirements.txt
        
        # Backend
        echo "2️⃣ Backend Flask..."
        pip3 install flask flask-cors --break-system-packages 2>/dev/null || pip3 install flask flask-cors
        
        # Dashboard Web
        echo "3️⃣ Dashboard Web..."
        cd web-dashboard
        npm install
        cd ..
        
        # Extension VSCode
        echo "4️⃣ Extension VSCode..."
        cd vscode-extension-v2
        npm install
        npm run compile
        cd ..
        
        echo ""
        echo "✅ Toutes les dépendances installées !"
        echo ""
        ;;
        
    4)
        echo ""
        echo "🚀 Tout en un : Analyse + Dashboard"
        echo "==================================="
        echo ""
        
        # Demander le projet à analyser
        read -p "Chemin du projet à analyser (. pour courant) : " project_path
        
        if [ -z "$project_path" ]; then
            project_path="."
        fi
        
        # Demander la clé API
        echo ""
        read -p "Utiliser l'IA pour les résumés ? (O/n) : " use_ai
        
        if [[ ! $use_ai =~ ^[Nn]$ ]]; then
            read -sp "Clé API Anthropic (sk-ant-...) : " api_key
            echo ""
            export ANTHROPIC_API_KEY="$api_key"
        fi
        
        # Installer dépendances si nécessaire
        if [ ! -d "web-dashboard/node_modules" ]; then
            echo ""
            echo "📦 Installation dépendances..."
            pip3 install flask flask-cors anthropic --break-system-packages 2>/dev/null || pip3 install flask flask-cors anthropic
            cd web-dashboard && npm install && cd ..
        fi
        
        # Lancer l'analyse
        echo ""
        echo "🔍 Analyse du projet..."
        python3 code_analyzer.py "$project_path"
        
        if [ $? -eq 0 ]; then
            echo ""
            echo "✅ Analyse terminée !"
            echo ""
            echo "🚀 Lancement du dashboard..."
            
            # Lance les serveurs
            (python3 backend_server.py) &
            BACKEND_PID=$!
            
            sleep 3
            
            (cd web-dashboard && npm run dev) &
            FRONTEND_PID=$!
            
            echo ""
            echo "✅ Dashboard lancé !"
            echo "📍 Ouvre http://localhost:3000 dans ton navigateur"
            echo ""
            echo "Appuie sur Ctrl+C pour arrêter"
            
            trap "kill $BACKEND_PID $FRONTEND_PID; exit" INT
            wait
        else
            echo ""
            echo "❌ Erreur lors de l'analyse"
        fi
        ;;
        
    *)
        echo "❌ Choix invalide"
        exit 1
        ;;
esac

echo ""
echo "🎉 Merci d'utiliser Code Analyzer !"
