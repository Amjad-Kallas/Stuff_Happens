import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { Button, Card, Container, Row, Col, Alert } from 'react-bootstrap';
import { getRounds, getGameState, getGame, createGame } from '../API/gameAPI';
import { getCard } from '../API/cardAPI';

function Summary(props) {
    const { gameId } = useParams();
    const navigate = useNavigate();
    const [rounds, setRounds] = useState([]);
    const [gameState, setGameState] = useState(null);
    const [cardImages, setCardImages] = useState({});
    const [cardDetails, setCardDetails] = useState({}); // { [cardId]: cardObj }
    const [isDemo, setIsDemo] = useState(false);

    useEffect(() => {
        const fetchGameDetails = async () => {
            try {
                const gameRounds = await getRounds(gameId);
                setRounds(gameRounds);
                const state = await getGameState(gameId);
                setGameState(state);

                // Fetch images and card details for all rounds with cardId
                const images = {};
                const cardDetailsObj = {};
                await Promise.all(gameRounds.map(async (round) => {
                    if (round.cardId) {
                        const card = await getCard(round.cardId);
                        if (card) {
                            cardDetailsObj[round.cardId] = card;
                            if (card.image) {
                                images[round.id] = `/src/images/${card.image}`;
                            }
                        }
                    }
                }));
                setCardImages(images);
                setCardDetails(cardDetailsObj);
            } catch (error) {
                console.error('Failed to fetch game details:', error);
            }
        };
        fetchGameDetails();
    }, [gameId]);

    // check whether the game is a demo or not
    useEffect(() => {
        const checkIfDemo = async () => {
            try {
                const gameDetails = await getGame(gameId);
                setIsDemo(gameDetails.isDemo);
            } catch (error) {
                console.error('Failed to check if game is demo:', error);
            }
        }
        checkIfDemo();
    }, [gameId]);


    const getGameStats = () => {
        const gameRounds = rounds.filter(r => r.roundNumber > 0);
        const wonCards = gameRounds.filter(r => r.isWon === 1).length;
        const totalCards = gameRounds.length;
        return { wonCards, totalCards };
    };

    const getGameOutcomeMessage = () => {
        if (!gameState) return '';

        // only for demo:
        if (isDemo){
            if (gameState.wonCount == 1) return 'You Won!';
            if (gameState.lostCount == 1) return "You Lost!";
        }

        if (gameState.wonCount >= 3) return 'You Won!';
        if (gameState.lostCount >= 3) return 'You Lost!';
        
        return 'Game Over!';
    };

    const handleNewGame = async (isDemo) => {
        try {
            const { gameId } = await createGame(isDemo);
            if (isDemo) {
                navigate(`/demo/${gameId}`);
            } else {
                navigate(`/game/${gameId}`);
            }

        } catch (error) {
            console.error('Failed to create game:', error);
        }
    };
        
    const handleLoginFromSummary = () => {
        props.setIsStart(true);
        navigate('/login');
    }

    return (
        <Container className="mt-5">
            <Card className="shadow-lg">
                <Card.Body>
                    {gameState && (
                        <div className="mt-4 text-center">
                            <h2 className={isDemo ? 
                                (gameState.wonCount === 1 ? "text-success" : "text-danger") : 
                                (gameState.wonCount >= 3 ? "text-success" : "text-danger")}>
                                {getGameOutcomeMessage()}
                            </h2>
                            <p className="lead">
                                Final Score: {gameState.wonCount} wins, {gameState.lostCount} losses
                            </p>
                        </div>
                    )}
                    <Card.Title className="text-center mb-4" style={{ fontSize: "2rem", fontWeight: "bold" }}>
                        Game Summary
                    </Card.Title>

                    <div className="mt-4">
                        {rounds.length > 0 ? (
                            <>
                                <div className="mt-2">
                                    <h5>Rounds:</h5>
                                    <div className="row">
                                        {rounds
                                            .filter(round => round.roundNumber === 0 || round.isWon === 1)
                                            .map((round) => (
                                            <div key={round.id} className="col-12 col-sm-6 col-md-4 mb-2">
                                                <div
                                                    style={{
                                                        height: "270px",
                                                        width: "100%",
                                                        display: "flex",
                                                        flexDirection: "column",
                                                        alignItems: "center",
                                                        justifyContent: "center"
                                                    }}
                                                >
                                                    <div
                                                        className={`alert mb-2 py-2 px-3 text-center h-100 w-100 alert-${round.roundNumber === 0 ? "info" : "success"}`}
                                                        style={{
                                                            display: "flex",
                                                            flexDirection: "column",
                                                            alignItems: "center",
                                                            justifyContent: "center",
                                                            height: "100%",
                                                            minHeight: "230px"
                                                        }}
                                                    >
                                                        {cardImages[round.id] && (
                                                            <img
                                                                src={cardImages[round.id]}
                                                                alt={round.name}
                                                                style={{
                                                                    maxHeight: "200px",
                                                                    maxWidth: "100%",
                                                                    objectFit: "contain",
                                                                    margin: "auto",
                                                                    display: "block",
                                                                    paddingBottom: "8px"
                                                                }}
                                                            />
                                                        )}
                                                        <div>
                                                            {/* Show round number and result for all rounds */}
                                                            <div style={{ fontSize: "1em", marginBottom: 2 }}>
                                                                {typeof round.roundNumber !== "undefined" && round.roundNumber > 0 ? (
                                                                    <>
                                                                        <span className="fw-bold">Round {round.roundNumber}:</span>{" "}
                                                                        <span className="text-success">Won</span>
                                                                    </>
                                                                ) : (
                                                                    <span className="fw-bold">Starting Card</span>
                                                                )}
                                                            </div>
                                                            {/* Show Bad Luck Index if cardId is present and cardDetails loaded */}
                                                            {round.cardId && cardDetails[round.cardId] && (
                                                                <div style={{ fontSize: "0.95em", marginTop: 4 }}>
                                                                    <span className="text-muted">Bad Luck Index:</span> <b>{cardDetails[round.cardId].badLuckIndex}</b>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className="mt-3 text-center">
                                    <b>
                                        Total Cards Collected: {getGameStats().wonCards} out of {getGameStats().totalCards}
                                    </b>
                                </div>
                            </>
                        ) : (
                            <Alert variant="info" className="mt-3 text-center">
                                No rounds available for this game.
                            </Alert>
                        )}
                    </div>

                    <div className="d-grid gap-2 mt-4">
                        {!isDemo ? (
                            <>
                                <Button
                                    variant="primary"
                                    onClick={() => navigate('/dashboard')}
                                >
                                    Return to Dashboard
                                </Button>

                                <Button variant='success' onClick={() => handleNewGame(false)}>
                                    Start New Game
                                </Button>
                            </>
                        ) : (
                            <>
                                <div
                                    className="mb-2 text-center"
                                    style={{ color: "#d9534f", fontWeight: 600, fontSize: "1.1rem" }}>
                                    Demo Game Complete, please login to play a full game
                                </div>
                                
                                <Button variant="primary" onClick={() => handleLoginFromSummary()}>
                                    Login
                                </Button>
                                <Button variant="secondary" onClick={() =>  handleNewGame(true)}>
                                    Start a new Demo
                                </Button>
                            </>
                        )}
                    </div>
                </Card.Body>
            </Card>
        </Container>
    );
}

export default Summary;
