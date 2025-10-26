import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';

interface Task {
  id: string;
  title: string;
  dueDate: string | null;
  isCompleted: boolean;
  projectId: string;
}

interface Project {
  id: string;
  title: string;
  description: string;
  creationDate: string;
  tasks: Task[];
}

const styles = {
  header: {
    borderBottom: '2px solid #eee',
    paddingBottom: '1rem',
  },
  tasksContainer: {
    marginTop: '2rem',
  },
  taskItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem',
    border: '1px solid #ddd',
    borderRadius: '4px',
    marginBottom: '1rem',
  },
  taskTitle: (isCompleted: boolean) => ({
    textDecoration: isCompleted ? 'line-through' : 'none',
    color: isCompleted ? '#888' : '#000',
  }),
  taskActions: {
    display: 'flex',
    gap: '0.5rem',
  },
  deleteButton: {
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    padding: '0.5rem',
    cursor: 'pointer',
    borderRadius: '4px',
  },
  toggleButton: {
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    padding: '0.5rem',
    cursor: 'pointer',
    borderRadius: '4px',
  },
  form: {
    display: 'flex',
    gap: '1rem',
    margin: '2rem 0',
  },
  input: {
    flexGrow: 1,
    padding: '0.75rem',
  },
  submitButton: {
    padding: '0.75rem 1.5rem',
    backgroundColor: '#28a745',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  }
} as const;

const ProjectDetailsPage = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  
  const [newTaskDueDate, setNewTaskDueDate] = useState('');

  const fetchProject = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get<Project>(`/projects/${projectId}`);
      setProject(response.data);
    } catch (err) {
      setError('Failed to load project details.');
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    fetchProject();
  }, [fetchProject]);

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    const dueDateToSend = newTaskDueDate || null;

    try {
      const response = await api.post<Task>(`/projects/${projectId}/tasks`, {
        title: newTaskTitle,
        dueDate: dueDateToSend,
      });

      setProject(prevProject => prevProject ? {
        ...prevProject,
        tasks: [...prevProject.tasks, response.data]
      } : null);

      setNewTaskTitle('');
      setNewTaskDueDate('');

    } catch (err) {
      setError('Failed to add task.');
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;

    try {
      await api.delete(`/tasks/${taskId}`);
      setProject(prevProject => prevProject ? {
        ...prevProject,
        tasks: prevProject.tasks.filter(task => task.id !== taskId)
      } : null);
    } catch (err) {
      setError('Failed to delete task.');
    }
  };

  const handleToggleTask = async (task: Task) => {
    try {
      await api.put(`/tasks/${task.id}`, {
        title: task.title,
        dueDate: task.dueDate,
        isCompleted: !task.isCompleted,
      });

      setProject(prevProject => prevProject ? {
        ...prevProject,
        tasks: prevProject.tasks.map(t =>
          t.id === task.id ? { ...t, isCompleted: !t.isCompleted } : t
        )
      } : null);
    } catch (err) {
      setError('Failed to update task.');
    }
  };


  if (loading) return <div>Loading project...</div>;
  if (error) return <div style={{ color: 'red' }}>{error}</div>;
  if (!project) return <div>Project not found.</div>;

  return (
    <div>
      <header style={styles.header}>
        <h1>{project.title}</h1>
        <p>{project.description}</p>
      </header>

      <div style={styles.tasksContainer}>
        <h2>Tasks</h2>

        <form onSubmit={handleAddTask} style={styles.form}>
          <input
            type="text"
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            placeholder="Enter new task title"
            style={styles.input}
          />
          
          <input
            type="date"
            value={newTaskDueDate}
            onChange={(e) => setNewTaskDueDate(e.target.value)}
            style={{...styles.input, flexGrow: 0.5}} 
          />

          <button type= "submit" style={styles.submitButton}>Add Task</button>
        </form>

        <div>
          {project.tasks.length === 0 ? (
            <p>No tasks for this project yet.</p>
          ) : (
            project.tasks.map(task => (
              <div key={task.id} style={styles.taskItem}>
                <div>
                  <span style={styles.taskTitle(task.isCompleted)}>
                    {task.title}
                  </span>
                  {task.dueDate && (
                    <em style={{ marginLeft: '1rem', color: '#555' }}>
                      Due: {new Date(task.dueDate).toLocaleDateString()}
                    </em>
                  )}
                </div>
                <div style={styles.taskActions}>
                  <button
                    onClick={() => handleToggleTask(task)}
                    style={styles.toggleButton}
                  >
                    {task.isCompleted ? 'Mark Active' : 'Mark Done'}
                  </button>
                  <button
                    onClick={() => handleDeleteTask(task.id)}
                    style={styles.deleteButton}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectDetailsPage;