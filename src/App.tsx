import React from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';

const styles = {
  nav: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem 2rem',
    backgroundColor: '#333',
    color: 'white',
  },
  navLink: {
    color: 'white',
    textDecoration: 'none',
    margin: '0 0.5rem',
  },
  logoutButton: {
    background: 'none',
    border: '1px solid white',
    color: 'white',
    padding: '0.5rem 1rem',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  mainContent: {
    padding: '2rem',
  }
} as const;

const App = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('jwt_token');
    navigate('/login');
  };

  const token = localStorage.getItem('jwt_token');
  React.useEffect(() => {
    if (!token) {
      navigate('/login');
    }
  }, [token, navigate]);

  return (
    <div>
      <nav style={styles.nav}>
        <div>
          <Link to="/" style={styles.navLink}>
            <h2>Project Manager</h2>
          </Link>
        </div>
        <div>
          <Link to="/" style={styles.navLink}>Dashboard</Link>
          <button onClick={handleLogout} style={styles.logoutButton}>
            Logout
          </button>
        </div>
      </nav>
      <main style={styles.mainContent}>
        <Outlet />
      </main>
    </div>
  );
};

export default App;
