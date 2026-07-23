import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const API_PERSONAS_URL = 'http://localhost:8080/api/v1/personas';

function GestionClientes() {
    const navigate = useNavigate();
    const [personas, setPersonas] = useState([]);
    const [editingId, setEditingId] = useState(null);

    const [formData, setFormData] = useState({
        stNombre: '',
        stDui: '',
        stTelefono: '',
        stEmail: ''
    });

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    // Cargar lista de clientes
    const fetchPersonas = async () => {
        const token = localStorage.getItem('token');
        try {
            const response = await fetch(API_PERSONAS_URL, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setPersonas(data);
            }
        } catch (error) {
            console.error('Error al obtener clientes:', error);
        }
    };

    useEffect(() => {
        fetchPersonas();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const resetForm = () => {
        setFormData({ stNombre: '', stDui: '', stTelefono: '', stEmail: '' });
        setEditingId(null);
    };

    const handleEditClick = (persona) => {
        setEditingId(persona.skPersona);
        setFormData({
            stNombre: persona.stNombre || '',
            stDui: persona.stDui || '',
            stTelefono: persona.stTelefono || '',
            stEmail: persona.stEmail || ''
        });
        setMessage({ type: '', text: '' });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage({ type: '', text: '' });
        setLoading(true);

        const token = localStorage.getItem('token');
        const isEditing = editingId !== null;
        const url = isEditing ? `${API_PERSONAS_URL}/${editingId}` : API_PERSONAS_URL;
        const method = isEditing ? 'PUT' : 'POST';

        try {
            const response = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });

            const resData = await response.json();

            if (!response.ok) {
                throw new Error(resData.error || 'Ocurrió un error al procesar la solicitud.');
            }

            setMessage({
                type: 'success',
                text: isEditing ? '¡Cliente actualizado con éxito!' : '¡Cliente registrado con éxito!'
            });

            resetForm();
            fetchPersonas(); // Recargar tabla
        } catch (error) {
            setMessage({ type: 'error', text: error.message });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="dashboard-container">
            <header className="dashboard-header">
                <div className="header-brand">
                    <span className="brand-logo">💳</span>
                    <h1>Control de Préstamos</h1>
                </div>
                <button onClick={() => navigate('/dashboard')} className="btn-back">
                    &larr; Volver al Panel
                </button>
            </header>

            <main className="dashboard-content">
                {/* Formulario de Registro / Edición */}
                <div className="form-wrapper">
                    <div className="form-card-header">
                        <div className="avatar-preview">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                                <path fillRule="evenodd" d="M18.685 19.097A9.723 9.723 0 0021.75 12c0-5.385-4.365-9.75-9.75-9.75S2.25 6.615 2.25 12a9.723 9.723 0 003.065 7.097A9.716 9.716 0 0012 21.75a9.716 9.716 0 006.685-2.653zm-12.54-1.285A7.486 7.486 0 0112 15a7.486 7.486 0 015.855 2.812A8.224 8.224 0 0112 20.25a8.224 8.224 0 01-5.855-2.438zM15.75 9a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <h2>{editingId ? 'Editar Cliente' : 'Nuevo Cliente'}</h2>
                        <p>{editingId ? 'Modifica los datos del cliente seleccionado' : 'Ingresa los datos del cliente para asociarle préstamos futuros'}</p>
                    </div>

                    {message.text && (
                        <div className={`alert-banner ${message.type}`}>
                            {message.text}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="custom-form">
                        <div className="form-group">
                            <label htmlFor="stNombre">Nombre Completo *</label>
                            <input
                                type="text"
                                id="stNombre"
                                name="stNombre"
                                value={formData.stNombre}
                                onChange={handleChange}
                                placeholder="Ej. Juan Pérez"
                                maxLength={150}
                                required
                                disabled={loading}
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="stDui">DUI *</label>
                                <input
                                    type="text"
                                    id="stDui"
                                    name="stDui"
                                    value={formData.stDui}
                                    onChange={handleChange}
                                    placeholder="00000000-0"
                                    maxLength={10}
                                    required
                                    disabled={loading}
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="stTelefono">Teléfono</label>
                                <input
                                    type="text"
                                    id="stTelefono"
                                    name="stTelefono"
                                    value={formData.stTelefono}
                                    onChange={handleChange}
                                    placeholder="7000-0000"
                                    maxLength={20}
                                    disabled={loading}
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="stEmail">Correo Electrónico</label>
                            <input
                                type="email"
                                id="stEmail"
                                name="stEmail"
                                value={formData.stEmail}
                                onChange={handleChange}
                                placeholder="cliente@correo.com"
                                maxLength={100}
                                disabled={loading}
                            />
                        </div>

                        <div className="form-actions">
                            {editingId && (
                                <button
                                    type="button"
                                    className="btn-secondary"
                                    onClick={resetForm}
                                    disabled={loading}
                                >
                                    Cancelar Edición
                                </button>
                            )}
                            <button type="submit" className="btn-primary" disabled={loading}>
                                {loading ? 'Guardando...' : editingId ? 'Actualizar Cliente' : 'Guardar Cliente'}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Tabla / Listado de Clientes */}
                <div className="table-wrapper">
                    <div className="table-header">
                        <h3>Clientes Registrados ({personas.length})</h3>
                    </div>

                    {personas.length === 0 ? (
                        <div className="empty-state">
                            <p>No hay clientes registrados aún.</p>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="custom-table">
                                <thead>
                                <tr>
                                    <th>Nombre</th>
                                    <th>DUI</th>
                                    <th>Teléfono</th>
                                    <th>Correo Electrónico</th>
                                    <th className="text-center">Acciones</th>
                                </tr>
                                </thead>
                                <tbody>
                                {personas.map((persona) => (
                                    <tr key={persona.skPersona} className={editingId === persona.skPersona ? 'row-editing' : ''}>
                                        <td className="font-medium">{persona.stNombre}</td>
                                        <td><span className="badge-dui">{persona.stDui}</span></td>
                                        <td>{persona.stTelefono || '—'}</td>
                                        <td>{persona.stEmail || '—'}</td>
                                        <td className="text-center">
                                            <button
                                                type="button"
                                                className="btn-edit"
                                                onClick={() => handleEditClick(persona)}
                                                title="Editar cliente"
                                            >
                                                ✏️ Editar
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}

export default GestionClientes;