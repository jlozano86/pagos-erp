import React from 'react';
import { useNavigate } from 'react-router-dom';

function Dashboard() {
    const navigate = useNavigate();
    const username = localStorage.getItem('username') || 'Usuario';

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        navigate('/login');
    };

    return (
        <div className="dashboard-container">
            <header className="dashboard-header">
                <div className="header-brand">
                    <span className="brand-logo">💳</span>
                    <h1>Control de Préstamos</h1>
                </div>
                <div className="user-info">
                    <span>Bienvenido, <strong>{username}</strong></span>
                    <button onClick={handleLogout} className="btn-logout">
                        Cerrar Sesión
                    </button>
                </div>
            </header>

            <main className="dashboard-content">
                <div className="welcome-banner">
                    <h2>Panel de Control</h2>
                    <p>Selecciona una opción para comenzar a administrar el sistema</p>
                </div>

                {/* Rejilla de Módulos */}
                <div className="modules-grid">
                    {/* Módulo Clientes */}
                    <div
                        className="module-card"
                        onClick={() => navigate('/clientes')}
                    >
                        <div className="module-avatar">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="user-icon">
                                <path fillRule="evenodd" d="M7.5 6a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM3.751 20.105a8.25 8.25 0 0116.498 0 .75.75 0 01-.437.695A18.683 18.683 0 0112 22.5c-2.786 0-5.433-.6-7.812-1.7a.75.75 0 01-.437-.695z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <div className="module-info">
                            <h3>Gestionar clientes</h3>
                            <p>Registra y edita deudores con DUI, teléfono y correo electrónico.</p>
                        </div>
                        <span className="module-link">Ingresar &rarr;</span>
                    </div>

                    {/* Módulo Préstamos */}
                    <div
                        className="module-card"
                        onClick={() => navigate('/prestamos')}
                    >
                        <div className="module-avatar module-avatar-green">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="user-icon">
                                <path d="M12 7.5a2.25 2.25 0 100 4.5 2.25 2.25 0 000-4.5z" />
                                <path fillRule="evenodd" d="M1.5 4.875C1.5 3.839 2.34 3 3.375 3h17.25c1.035 0 1.875.84 1.875 1.875v14.25c0 1.035-.84 1.875-1.875 1.875H3.375A1.875 1.875 0 011.5 19.125V4.875zM3 9.75h18A.75.75 0 0021.75 9V4.875a.375.375 0 00-.375-.375H3.375a.375.375 0 00-.375.375V9zm0 1.5V19.125c0 .207.168.375.375.375h17.25a.375.375 0 00.375-.375V11.25H3z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <div className="module-info">
                            <h3>Gestionar préstamos</h3>
                            <p>Visualiza el historial de préstamos otorgados por persona.</p>
                        </div>
                        <span className="module-link">Ingresar &rarr;</span>
                    </div>
                </div>
            </main>
        </div>
    );
}

export default Dashboard;