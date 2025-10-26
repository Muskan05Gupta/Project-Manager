import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

interface Project {
  id: string;
  title: string;
  description: string | null;
  creationDate: string;
}

const styles = {
  formContainer: {
    padding: '1.5rem',
    border: '1px solid #ddd',
    borderRadius: '8px',
    marginBottom: '2rem',
    backgroundColor: '#f9f9f9',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  input: {
    padding: '0.75rem',
    border: '1px solid #ccc',
    borderRadius: '4px',
  },
  button: {
    padding: '0.75rem',
    backgroundColor: '#28a745',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  list: {
    listStyle: 'none',
    padding: 0,
  },
  listItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem',
    border: '1px solid #ddd',
    borderRadius: '4px',
    marginBottom: '0.5rem',
  },
  projectLink: {
    textDecoration: 'none',
    color: '#007bff',
    fontWeight: 'bold',
  },
  deleteButton: {
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    padding: '0.5rem 1rem',
    cursor: 'pointer',
    borderRadius: '4px',
  }
} as const;

const DashboardPage = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [newProjectTitle, setNewProjectTitle] = useState('');
  const [newProjectDesc, setNewProjectDesc] = useState('');

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoading(true);
        const response = await api.get<Project[]>('/projects');
        setProjects(response.data);
      } catch (err) {
        setError('');
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectTitle.trim()) {
      setError('Project title is required.');
      return;
    }
    setError('');

    try {
      const response = await api.post<Project>('/projects', {
        title: newProjectTitle,
        description: newProjectDesc,
      });

      setProjects([response.data, ...projects]);
      
      setNewProjectTitle('');
      setNewProjectDesc('');
    } catch (err) {
      setError('Failed to create project.');
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    if (!window.confirm('Are you sure you want to delete this project? This will also delete all its tasks.')) {
      return;
    }

    try {
      await api.delete(`/projects/${projectId}`);
      setProjects(projects.filter(p => p.id !== projectId));
    } catch (err) {
      setError('Failed to delete project.');
    }
  };

  return (
    <div>
      <h2>My Projects</h2>

      <div style={styles.formContainer}>
        <h3>Create New Project</h3>
        <form onSubmit={handleCreateProject} style={styles.form}>
          <input
            type="text"
            placeholder="Project Title"
            value={newProjectTitle}
            onChange={(e) => setNewProjectTitle(e.target.value)}
            style={styles.input}
          />
          <input
            type="text"
            placeholder="Project Description (Optional)"
            value={newProjectDesc}
            onChange={(e) => setNewProjectDesc(e.target.value)}
            style={styles.input}
          />
          <button type="submit" style={styles.button}>Create Project</button>
        </form>
      </div>

      {error && <p style={{ color: 'red' }}>{error}</p>}
      
      {loading ? (
        <p>Loading projects...</p>
      ) : (
        <ul style={styles.list}>
          {projects.length === 0 ? (
            <p>You don't have any projects yet. Create one above!</p>
          ) : (
            projects.map(project => (
              <li key={project.id} style={styles.listItem}>
                {/* Wrap title and date in a div */}
                <div>
                  <Link to={`/project/${project.id}`} style={styles.projectLink}>
                    {project.title}
                  </Link>
                  <br />
                  <span style={{ fontSize: '0.8rem', color: '#666' }}>
                    {/* Format the date to be more readable */}
                    Created: {new Date(project.creationDate).toLocaleDateString()}
                  </span>
                </div>
                <button 
                  onClick={() => handleDeleteProject(project.id)}
                  style={styles.deleteButton}
                >
                  Delete
                </button>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
};

export default DashboardPage;