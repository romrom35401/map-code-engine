import React, { useState, useCallback, useEffect } from 'react';
import ReactFlow, {
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Panel,
} from 'reactflow';
import 'reactflow/dist/style.css';
import './App.css';

// Composant pour afficher les détails d'un module
const ModuleDetails = ({ module, onClose }) => {
  if (!module) return null;

  return (
    <div className="module-details">
      <div className="details-header">
        <h2>📄 {module.label}</h2>
        <button onClick={onClose} className="close-btn">✕</button>
      </div>
      
      <div className="details-content">
        {module.aiSummary && (
          <div className="ai-summary">
            <h3>💡 Résumé IA</h3>
            <p>{module.aiSummary}</p>
          </div>
        )}

        <div className="stats">
          <div className="stat-item">
            <span className="stat-label">⚙️ Fonctions</span>
            <span className="stat-value">{module.functionsCount || 0}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">🏗️ Classes</span>
            <span className="stat-value">{module.classesCount || 0}</span>
          </div>
        </div>

        {module.functions && module.functions.length > 0 && (
          <div className="functions-list">
            <h3>Fonctions</h3>
            <ul>
              {module.functions.slice(0, 10).map((func, idx) => (
                <li key={idx}>
                  <code>{func.name}</code>
                  {func.isAsync && <span className="badge">async</span>}
                </li>
              ))}
            </ul>
          </div>
        )}

        {module.classes && module.classes.length > 0 && (
          <div className="classes-list">
            <h3>Classes</h3>
            <ul>
              {module.classes.slice(0, 5).map((cls, idx) => (
                <li key={idx}>
                  <code>{cls.name}</code>
                  {cls.methods && (
                    <span className="methods-count">
                      {cls.methods.length} méthode(s)
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        {module.code && (
          <div className="code-preview">
            <h3>Code Source</h3>
            <pre>
              <code>{module.code}</code>
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};

// Composant principal
function App() {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedModule, setSelectedModule] = useState(null);
  const [projectStats, setProjectStats] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Charger les données du projet
  useEffect(() => {
    loadProjectData();
  }, []);

  const loadProjectData = async () => {
    try {
      // Charger le graphe de dépendances
      const graphResponse = await fetch('/api/dependency_graph.json');
      const graphData = await graphResponse.json();

      // Charger les détails des modules
      const detailsResponse = await fetch('/api/modules_details.json');
      const modulesDetails = await detailsResponse.json();

      // Convertir en format React Flow
      const flowNodes = graphData.nodes.map((node, index) => {
        const details = modulesDetails[node.id] || {};
        
        return {
          id: node.id,
          type: 'default',
          data: { 
            label: node.label,
            aiSummary: node.summary,
            functionsCount: node.functionsCount,
            classesCount: node.classesCount,
            ...details
          },
          position: calculatePosition(index, graphData.nodes.length),
          style: {
            background: getNodeColor(node),
            border: '2px solid #4a9eff',
            borderRadius: '8px',
            padding: '10px',
            fontSize: '12px',
            width: 150,
          },
        };
      });

      const flowEdges = graphData.edges.map((edge, index) => ({
        id: `edge-${index}`,
        source: edge.from,
        target: edge.to,
        type: 'smoothstep',
        animated: true,
        style: { stroke: '#64748b' },
      }));

      setNodes(flowNodes);
      setEdges(flowEdges);

      // Calculer les stats du projet
      setProjectStats({
        totalFiles: graphData.nodes.length,
        totalDependencies: graphData.edges.length,
        totalFunctions: graphData.nodes.reduce((sum, n) => sum + (n.functionsCount || 0), 0),
        totalClasses: graphData.nodes.reduce((sum, n) => sum + (n.classesCount || 0), 0),
      });

    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
    }
  };

  const calculatePosition = (index, total) => {
    const radius = 300;
    const angle = (index / total) * 2 * Math.PI;
    return {
      x: 400 + radius * Math.cos(angle),
      y: 400 + radius * Math.sin(angle),
    };
  };

  const getNodeColor = (node) => {
    const complexity = (node.functionsCount || 0) + (node.classesCount || 0);
    if (complexity > 20) return '#ef4444';
    if (complexity > 10) return '#f59e0b';
    if (complexity > 5) return '#3b82f6';
    return '#10b981';
  };

  const onNodeClick = useCallback((event, node) => {
    setSelectedModule(node.data);
  }, []);

  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const handleSearch = (term) => {
    setSearchTerm(term);
    
    if (!term) {
      // Reset highlight
      setNodes((nds) => 
        nds.map((node) => ({
          ...node,
          style: { ...node.style, opacity: 1 }
        }))
      );
      return;
    }

    // Highlight matching nodes
    setNodes((nds) => 
      nds.map((node) => ({
        ...node,
        style: {
          ...node.style,
          opacity: node.data.label.toLowerCase().includes(term.toLowerCase()) ? 1 : 0.3
        }
      }))
    );
  };

  const fitView = () => {
    // Centrer la vue sur tous les nœuds
    // Cette fonction sera gérée par React Flow
  };

  return (
    <div className="app">
      <div className="sidebar">
        <div className="logo">
          <h1>🚀 Code Analyzer</h1>
          <p className="version">Phase 2 - Visualisation</p>
        </div>

        {projectStats && (
          <div className="project-stats">
            <h3>📊 Statistiques du Projet</h3>
            <div className="stat-grid">
              <div className="stat-card">
                <span className="stat-icon">📁</span>
                <div>
                  <div className="stat-number">{projectStats.totalFiles}</div>
                  <div className="stat-label">Fichiers</div>
                </div>
              </div>
              <div className="stat-card">
                <span className="stat-icon">🔗</span>
                <div>
                  <div className="stat-number">{projectStats.totalDependencies}</div>
                  <div className="stat-label">Dépendances</div>
                </div>
              </div>
              <div className="stat-card">
                <span className="stat-icon">⚙️</span>
                <div>
                  <div className="stat-number">{projectStats.totalFunctions}</div>
                  <div className="stat-label">Fonctions</div>
                </div>
              </div>
              <div className="stat-card">
                <span className="stat-icon">🏗️</span>
                <div>
                  <div className="stat-number">{projectStats.totalClasses}</div>
                  <div className="stat-label">Classes</div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="search-section">
          <h3>🔍 Recherche</h3>
          <input
            type="text"
            placeholder="Rechercher un fichier..."
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="legend">
          <h3>🎨 Légende</h3>
          <div className="legend-item">
            <span className="color-box" style={{ background: '#10b981' }}></span>
            <span>Simple (≤5 items)</span>
          </div>
          <div className="legend-item">
            <span className="color-box" style={{ background: '#3b82f6' }}></span>
            <span>Moyen (6-10 items)</span>
          </div>
          <div className="legend-item">
            <span className="color-box" style={{ background: '#f59e0b' }}></span>
            <span>Complexe (11-20 items)</span>
          </div>
          <div className="legend-item">
            <span className="color-box" style={{ background: '#ef4444' }}></span>
            <span>Très complexe (>20 items)</span>
          </div>
        </div>

        <div className="actions">
          <button className="action-btn" onClick={fitView}>
            🎯 Centrer la vue
          </button>
          <button className="action-btn" onClick={() => window.location.reload()}>
            🔄 Recharger
          </button>
        </div>
      </div>

      <div className="main-content">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={onNodeClick}
          fitView
        >
          <Controls />
          <MiniMap />
          <Background variant="dots" gap={12} size={1} />
          <Panel position="top-right">
            <div className="info-panel">
              <p>💡 Clique sur un nœud pour voir les détails</p>
            </div>
          </Panel>
        </ReactFlow>
      </div>

      {selectedModule && (
        <ModuleDetails 
          module={selectedModule} 
          onClose={() => setSelectedModule(null)} 
        />
      )}
    </div>
  );
}

export default App;
