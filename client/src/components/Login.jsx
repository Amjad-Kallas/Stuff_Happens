import { Button, Form } from 'react-bootstrap';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { createGame } from '../API/gameAPI';
import { login, logout } from '../API/userAPI';
import { useUser } from '../context/UserContext';

function Login(props) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const [error, setError] = useState('');
    const { user, login: loginUser, logout: logoutUser } = useUser();
    
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        
        try {
            const response = await login(email, password);
            if (response.error) {
                setError(response.error);
            } else {
                loginUser(response);
                setError('');
                navigate('/dashboard');
            }
        } catch (err) {
            setError('Login failed. Please try again.');
        }
    }

    const handleLogout = async () => {
        try {
            await logout();
            logoutUser();
            setEmail('');
            setPassword('');
            setError('');
            navigate('/');
        } catch (err) {
            setError('Logout failed. Please try again.');
        }
    }

    const handleSignup = () => {
        navigate('/signup');
    }
    
    const handleDemoGame = async () => {
        try {
            const { gameId } = await createGame(true);
            navigate(`/demo/${gameId}`);
        } catch (error) {
            console.error('Failed to create demo game:', error);
            setError('Failed to start demo game. Please try again.');
        }
    }

    const handleGoToInstructions = () => {
        props.setLoginOrDemo(true); // Set to true for login
        navigate('/gameInstructions');
    }

    return (
        <div className="container mt-5">
            <Button variant="danger" onClick={() => navigate("/")}>Back to Main Page</Button>
            {!user ? (
                <div className="mt-4">
                    <h2>Login</h2>
                    {error && <div className="alert alert-danger">{error}</div>}
                    <Form onSubmit={handleLogin}>
                        <Form.Group className="mb-3">
                            <Form.Label>Email</Form.Label>
                            <Form.Control 
                                type="email" 
                                placeholder="Enter your email" 
                                value={email} 
                                onChange={(e) => setEmail(e.target.value)}
                                required 
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Password</Form.Label>
                            <Form.Control 
                                type="password" 
                                placeholder="Enter your password" 
                                value={password} 
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                
                            />
                        </Form.Group>
                        <Button variant="primary" type="submit" className="me-2">Login</Button>
                        {/*<Button variant="secondary" onClick={handleSignup}>Sign Up</Button>*/}
                    </Form>
                </div>
            ) : (
                <div className="mt-4">
                    <h2>Welcome, {user.name}!</h2>
                    <Button variant="danger" onClick={handleLogout} className="me-2">Logout</Button>
                    <Button variant="primary" onClick={() => navigate('/dashboard')}>Dashboard</Button>
                </div>
            )}

            <div className="mt-4">
                <Button variant="info" onClick={() => handleGoToInstructions()}>Game Instructions</Button>
            </div>
        </div>
    )
}

export default Login;