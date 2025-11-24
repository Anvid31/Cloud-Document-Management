import { useEffect, useState } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import axios from 'axios';

const OAuthCallback = () => {
    const history = useHistory();
    const location = useLocation();
    const [error, setError] = useState<string>('');

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const token = params.get('token');
        const errorParam = params.get('error');

        if (errorParam) {
            // Redirigir al login con el error
            history.push(`/login?error=${errorParam}`);
            return;
        }

        if (token) {
            // Guardar el token primero
            localStorage.setItem('token', token);
            
            // Decodificar el token para obtener el userId
            const getUserFromToken = async () => {
                try {
                    // Hacer una petición al backend para obtener los datos del usuario
                    const response = await axios.get('http://localhost:3000/auth/me', {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    });

                    if (response.data.success && response.data.data) {
                        const userData = response.data.data;
                        // Guardar el usuario en localStorage
                        localStorage.setItem('user', JSON.stringify(userData));
                        
                        // Redirigir al dashboard
                        history.push('/dashboard');
                    } else {
                        setError('No se pudo obtener la información del usuario');
                        setTimeout(() => history.push('/login'), 2000);
                    }
                } catch (err) {
                    console.error('Error obteniendo usuario:', err);
                    setError('Error al obtener información del usuario');
                    setTimeout(() => history.push('/login'), 2000);
                }
            };

            getUserFromToken();
        } else {
            // Sin token ni error, redirigir al login
            history.push('/login');
        }
    }, [history, location]);

    return (
        <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            height: '100vh',
            flexDirection: 'column',
            gap: '20px'
        }}>
            <div style={{ 
                fontSize: '48px',
                animation: 'spin 1s linear infinite'
            }}>⏳</div>
            {error ? (
                <p style={{ color: '#ef4444' }}>❌ {error}</p>
            ) : (
                <p>Completando autenticación...</p>
            )}
            <style>
                {`
                    @keyframes spin {
                        from { transform: rotate(0deg); }
                        to { transform: rotate(360deg); }
                    }
                `}
            </style>
        </div>
    );
};

export default OAuthCallback;
