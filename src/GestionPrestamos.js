import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const API_PERSONAS_URL = 'http://localhost:8080/api/v1/personas';
const API_PRESTAMOS_URL = 'http://localhost:8080/api/v1/prestamos';
const API_CUOTAS_URL = 'http://localhost:8080/api/v1/cuotas';

function GestionPrestamos() {
    const navigate = useNavigate();
    const [personas, setPersonas] = useState([]);
    const [selectedPersona, setSelectedPersona] = useState(null);
    const [prestamos, setPrestamos] = useState([]);
    const [loadingPrestamos, setLoadingPrestamos] = useState(false);

    // Estados Modal Nuevo Préstamo
    const [showModal, setShowModal] = useState(false);
    const [loadingSave, setLoadingSave] = useState(false);
    const [modalError, setModalError] = useState('');

    // Estados Modal Visualizar / Pagar Cuotas
    const [showCuotasModal, setShowCuotasModal] = useState(false);
    const [cuotas, setCuotas] = useState([]);
    const [loadingCuotas, setLoadingCuotas] = useState(false);
    const [selectedPrestamo, setSelectedPrestamo] = useState(null);
    const [fechasPagoCuota, setFechasPagoCuota] = useState({});
    const [payingCuotaId, setPayingCuotaId] = useState(null);

    // Formulario de nuevo préstamo
    const [loanForm, setLoanForm] = useState({
        numMontoPrincipal: '',
        numTasaInteres: '',
        numCantCuotas: '',
        stFrecuencia: 'QUINCENAL',
        dtFechaInicio: new Date().toISOString().split('T')[0]
    });

    // Cargar lista de personas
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
            console.error('Error al cargar personas:', error);
        }
    };

    useEffect(() => {
        fetchPersonas();
    }, []);

    // Cargar préstamos por cliente
    const fetchPrestamosPorPersona = async (skPersona) => {
        setLoadingPrestamos(true);
        const token = localStorage.getItem('token');
        try {
            const response = await fetch(`${API_PRESTAMOS_URL}/persona/${skPersona}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setPrestamos(data);
            } else {
                setPrestamos([]);
            }
        } catch (error) {
            console.error('Error al consultar préstamos:', error);
            setPrestamos([]);
        } finally {
            setLoadingPrestamos(false);
        }
    };

    const handleSelectPersona = (persona) => {
        setSelectedPersona(persona);
        fetchPrestamosPorPersona(persona.skPersona);
    };

    // Cargar cuotas de un préstamo
    const fetchCuotasPorPrestamo = async (skPrestamo) => {
        setLoadingCuotas(true);
        const token = localStorage.getItem('token');

        try {
            const response = await fetch(`${API_CUOTAS_URL}/prestamo/${skPrestamo}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setCuotas(data);
            } else {
                setCuotas([]);
            }
        } catch (error) {
            console.error('Error al obtener cuotas:', error);
            setCuotas([]);
        } finally {
            setLoadingCuotas(false);
        }
    };

    const handleVerCuotas = (prestamo) => {
        setSelectedPrestamo(prestamo);
        setShowCuotasModal(true);
        fetchCuotasPorPrestamo(prestamo.skPrestamo);
    };

    // Manejador del cambio de fecha de pago por fila
    const handleFechaPagoChange = (skCuota, value) => {
        setFechasPagoCuota((prev) => ({ ...prev, [skCuota]: value }));
    };

    // Registrar el pago de la cuota
    const handleMarcarPagada = async (skCuota) => {
        const token = localStorage.getItem('token');
        const hoyStr = new Date().toISOString().split('T')[0];
        const fechaPagoSeleccionada = fechasPagoCuota[skCuota] || hoyStr;

        setPayingCuotaId(skCuota);

        try {
            const response = await fetch(`${API_CUOTAS_URL}/${skCuota}/pagar`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ dtFechaPago: fechaPagoSeleccionada })
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.error || 'No se pudo marcar la cuota como pagada.');
            }

            // Recargar la lista de cuotas para reflejar el estado actualizado
            await fetchCuotasPorPrestamo(selectedPrestamo.skPrestamo);
        } catch (error) {
            alert(error.message);
        } finally {
            setPayingCuotaId(null);
        }
    };

    // Cálculos dinámicos en tiempo real
    const principal = parseFloat(loanForm.numMontoPrincipal) || 0;
    const tasa = parseFloat(loanForm.numTasaInteres) || 0;
    const cuotasCant = parseInt(loanForm.numCantCuotas) || 0;

    const numMontoInteresTotal = principal * (tasa / 100) * cuotasCant;
    const numMontoTotal = principal + numMontoInteresTotal;

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setLoanForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleOpenModal = () => {
        setModalError('');
        setLoanForm({
            numMontoPrincipal: '',
            numTasaInteres: '',
            numCantCuotas: '',
            stFrecuencia: 'QUINCENAL',
            dtFechaInicio: new Date().toISOString().split('T')[0]
        });
        setShowModal(true);
    };

    const handleCreatePrestamo = async (e) => {
        e.preventDefault();
        setModalError('');
        setLoadingSave(true);

        const token = localStorage.getItem('token');

        const payload = {
            skPersona: selectedPersona.skPersona,
            numMontoPrincipal: principal,
            numTasaInteres: tasa,
            numCantCuotas: cuotasCant,
            stFrecuencia: loanForm.stFrecuencia,
            numMontoInteresTotal: numMontoInteresTotal,
            numMontoTotal: numMontoTotal,
            dtFechaInicio: loanForm.dtFechaInicio
        };

        try {
            const response = await fetch(API_PRESTAMOS_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                const resError = await response.json();
                throw new Error(resError.error || 'Error al guardar el préstamo.');
            }

            setShowModal(false);
            fetchPrestamosPorPersona(selectedPersona.skPersona);
        } catch (error) {
            setModalError(error.message);
        } finally {
            setLoadingSave(false);
        }
    };

    const hoyStr = new Date().toISOString().split('T')[0];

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
                {/* Tabla de Clientes */}
                <div className="table-wrapper">
                    <div className="table-header">
                        <h3>Seleccione una Persona para ver sus Préstamos</h3>
                    </div>

                    {personas.length === 0 ? (
                        <div className="empty-state">
                            <p>No hay clientes registrados en el sistema.</p>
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
                                    <th className="text-center">Acción</th>
                                </tr>
                                </thead>
                                <tbody>
                                {personas.map((persona) => {
                                    const isSelected = selectedPersona?.skPersona === persona.skPersona;
                                    return (
                                        <tr key={persona.skPersona} className={isSelected ? 'row-editing' : ''}>
                                            <td className="font-medium">{persona.stNombre}</td>
                                            <td><span className="badge-dui">{persona.stDui}</span></td>
                                            <td>{persona.stTelefono || '—'}</td>
                                            <td>{persona.stEmail || '—'}</td>
                                            <td className="text-center">
                                                <button
                                                    type="button"
                                                    className={`btn-edit ${isSelected ? 'btn-selected' : ''}`}
                                                    onClick={() => handleSelectPersona(persona)}
                                                >
                                                    {isSelected ? '✓ Seleccionado' : 'Ver Préstamos'}
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Sección de Préstamos del Cliente Seleccionado */}
                {selectedPersona && (
                    <div className="table-wrapper" style={{ marginTop: '24px' }}>
                        <div className="table-header flex-between">
                            <h3>
                                Préstamos de: <span style={{ color: 'var(--primary-color)' }}>{selectedPersona.stNombre}</span>
                            </h3>
                            <button className="btn-primary" onClick={handleOpenModal}>
                                + Nuevo Préstamo
                            </button>
                        </div>

                        {loadingPrestamos ? (
                            <div className="empty-state"><p>Cargando préstamos...</p></div>
                        ) : prestamos.length === 0 ? (
                            <div className="empty-state">
                                <p>Esta persona no posee préstamos registrados.</p>
                            </div>
                        ) : (
                            <div className="table-responsive">
                                <table className="custom-table">
                                    <thead>
                                    <tr>
                                        <th>Monto Principal ($)</th>
                                        <th>Tasa de Interés (%)</th>
                                        <th>Cantidad de Cuotas</th>
                                        <th className="text-center">Acción</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {prestamos.map((prestamo) => (
                                        <tr key={prestamo.skPrestamo}>
                                            <td className="font-medium">
                                                ${Number(prestamo.numMontoPrincipal).toFixed(2)}
                                            </td>
                                            <td>
                                                {Number(prestamo.numTasaInteres).toFixed(2)}%
                                            </td>
                                            <td>
                                                {prestamo.numCantCuotas} cuotas
                                            </td>
                                            <td className="text-center">
                                                <button
                                                    type="button"
                                                    className="btn-edit"
                                                    onClick={() => handleVerCuotas(prestamo)}
                                                >
                                                    📅 Ver Cuotas
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                {/* MODAL NUEVO PRÉSTAMO */}
                {showModal && (
                    <div className="modal-overlay">
                        <div className="modal-card">
                            <div className="modal-header">
                                <h2>Nuevo Préstamo</h2>
                                <button className="btn-close" onClick={() => setShowModal(false)}>&times;</button>
                            </div>

                            {modalError && <div className="alert-banner error">{modalError}</div>}

                            <form onSubmit={handleCreatePrestamo} className="custom-form">
                                <div className="form-row">
                                    <div className="form-group">
                                        <label htmlFor="numMontoPrincipal">Monto Principal ($) *</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="1"
                                            id="numMontoPrincipal"
                                            name="numMontoPrincipal"
                                            value={loanForm.numMontoPrincipal}
                                            onChange={handleInputChange}
                                            placeholder="0.00"
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="numTasaInteres">Tasa Interés Simple (%) *</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            id="numTasaInteres"
                                            name="numTasaInteres"
                                            value={loanForm.numTasaInteres}
                                            onChange={handleInputChange}
                                            placeholder="Ej. 5.0"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label htmlFor="numCantCuotas">Cantidad de Cuotas *</label>
                                        <input
                                            type="number"
                                            min="1"
                                            id="numCantCuotas"
                                            name="numCantCuotas"
                                            value={loanForm.numCantCuotas}
                                            onChange={handleInputChange}
                                            placeholder="Ej. 12"
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="stFrecuencia">Frecuencia *</label>
                                        <select
                                            id="stFrecuencia"
                                            name="stFrecuencia"
                                            value={loanForm.stFrecuencia}
                                            onChange={handleInputChange}
                                        >
                                            <option value="QUINCENAL">Quincenal</option>
                                            <option value="MENSUAL">Mensual</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label htmlFor="dtFechaInicio">Fecha de Inicio del Préstamo *</label>
                                    <input
                                        type="date"
                                        id="dtFechaInicio"
                                        name="dtFechaInicio"
                                        value={loanForm.dtFechaInicio}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>

                                <div className="calculation-summary">
                                    <div className="summary-item">
                                        <span>Interés Total Calculado:</span>
                                        <strong>${numMontoInteresTotal.toFixed(2)}</strong>
                                    </div>
                                    <div className="summary-item highlight">
                                        <span>Monto Total a Pagar:</span>
                                        <strong>${numMontoTotal.toFixed(2)}</strong>
                                    </div>
                                </div>

                                <div className="form-actions">
                                    <button
                                        type="button"
                                        className="btn-secondary"
                                        onClick={() => setShowModal(false)}
                                        disabled={loadingSave}
                                    >
                                        Cancelar
                                    </button>
                                    <button type="submit" className="btn-primary" disabled={loadingSave}>
                                        {loadingSave ? 'Guardando...' : 'Guardar Préstamo'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* MODAL TABLA DE CUOTAS Y GESTIÓN DE PAGO */}
                {showCuotasModal && (
                    <div className="modal-overlay">
                        <div className="modal-card modal-large">
                            <div className="modal-header">
                                <div>
                                    <h2>Calendario de Cuotas</h2>
                                    <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-muted)' }}>
                                        Préstamo por ${selectedPrestamo?.numMontoPrincipal} ({selectedPrestamo?.numCantCuotas} cuotas)
                                    </p>
                                </div>
                                <button className="btn-close" onClick={() => setShowCuotasModal(false)}>&times;</button>
                            </div>

                            {loadingCuotas ? (
                                <div className="empty-state"><p>Cargando calendario de cuotas...</p></div>
                            ) : cuotas.length === 0 ? (
                                <div className="empty-state"><p>No se encontraron cuotas registradas.</p></div>
                            ) : (
                                <div className="table-responsive">
                                    <table className="custom-table">
                                        <thead>
                                        <tr>
                                            <th className="text-center">No.</th>
                                            <th>Monto Cuota</th>
                                            <th>Fecha Vencimiento</th>
                                            <th>Fecha Pago</th>
                                            <th className="text-center">Estado</th>
                                            <th className="text-center">Acción</th>
                                        </tr>
                                        </thead>
                                        <tbody>
                                        {cuotas.map((cuota) => {
                                            const isPagado = cuota.stEstado === 'PAGADO';
                                            const fechaInput = fechasPagoCuota[cuota.skCuota] || hoyStr;

                                            return (
                                                <tr key={cuota.skCuota}>
                                                    <td className="font-medium text-center">{cuota.numNumeroCuota}</td>
                                                    <td>${Number(cuota.numMontoCuota).toFixed(2)}</td>
                                                    <td>{cuota.dtFechaVencimiento}</td>
                                                    <td>
                                                        {isPagado ? (
                                                            cuota.dtFechaPago ? cuota.dtFechaPago.split('T')[0] : '—'
                                                        ) : (
                                                            <input
                                                                type="date"
                                                                className="table-date-input"
                                                                value={fechaInput}
                                                                onChange={(e) => handleFechaPagoChange(cuota.skCuota, e.target.value)}
                                                                disabled={payingCuotaId === cuota.skCuota}
                                                            />
                                                        )}
                                                    </td>
                                                    <td className="text-center">
                              <span className={`badge-status ${cuota.stEstado.toLowerCase()}`}>
                                {cuota.stEstado}
                              </span>
                                                    </td>
                                                    <td className="text-center">
                                                        {isPagado ? (
                                                            <span className="text-success-check">✓ Pagado</span>
                                                        ) : (
                                                            <button
                                                                type="button"
                                                                className="btn-pay"
                                                                onClick={() => handleMarcarPagada(cuota.skCuota)}
                                                                disabled={payingCuotaId === cuota.skCuota}
                                                            >
                                                                {payingCuotaId === cuota.skCuota ? 'Guardando...' : 'Pagar'}
                                                            </button>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            <div className="form-actions" style={{ marginTop: '20px' }}>
                                <button className="btn-secondary" onClick={() => setShowCuotasModal(false)}>
                                    Cerrar
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

export default GestionPrestamos;