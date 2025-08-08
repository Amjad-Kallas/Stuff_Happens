import { propTypes } from 'react-bootstrap/esm/Image';
import { createGame } from '../API/gameAPI';
import background from '../assets/background.png'
import { useNavigate } from 'react-router'

function Start(props) {

    const navigate = useNavigate()

const handleDemoGame = async () => {
    try {
        props.setIsStart(true);
        const { gameId } = await createGame(true);
        navigate(`/demo/${gameId}`);
    } catch (err) {
        console.error("Failed to create demo game:", err);
        alert("Failed to start demo game. Please try again.");
    }
};

    

    const handleLoginClick = () => {
        try {
            props.setIsStart(true);
            navigate('/login');
        } catch (error) {
            console.error('Error navigating to login:', error);
            alert('Error navigating to login page. Please try again.');
        }
    }

    return (
        <div style={{
            position: "relative",
            width: "100%",
            maxWidth: "1152px" // I match image width 
        }}>
            <img src={background} alt="Stuff Happens" style={{ width: "100%" }} />

            <button
                onClick={handleDemoGame}
                style={{
                    position: "absolute",
                    left: "29%", top: "80%",
                    cursor: "pointer",
                    opacity: "0",
                    width: "175px",
                    height: "70px"
                }}
            >
                Demo
            </button>

            <button
                onClick={handleLoginClick}
                style={{
                    position: "absolute",
                    left: "47%", top: "80%",
                    padding: "10px 20px",
                    cursor: "pointer",
                    opacity: "0",
                    width: "175px",
                    height: "70px"
                }}
            >
                Log In
            </button>
        </div>

    )
}

export default Start;