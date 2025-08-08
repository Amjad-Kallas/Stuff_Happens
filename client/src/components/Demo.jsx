import { useEffect, useRef, useState } from "react";
import { getGameState, getPlayerHand, startNewRound, submitGuess, getGame } from "../API/gameAPI";
import { useParams, useNavigate } from "react-router";
import { Button, Form, Card, Row, Col, Alert, Container, ProgressBar } from "react-bootstrap";

function Demo(props) {
    const { gameId } = useParams();
    const navigate = useNavigate();
    const [hand, setHand] = useState([]);
    const [newCard, setNewCard] = useState(null);
    const [guessIndex, setGuessIndex] = useState('');
    const [gameState, setGameState] = useState(null);
    const [timer, setTimer] = useState(30);
    const [timerRunning, setTimerRunning] = useState(false);
    const [demoComplete, setDemoComplete] = useState(false);
    const [demoResult, setDemoResult] = useState(null);
    const [guessResult, setGuessResult] = useState(null);

    const timeoutHandled = useRef(false);

    useEffect(() => {
        if (newCard) {
            setTimer(30);
            setTimerRunning(true);
            timeoutHandled.current = false;
        }
        else {
            setTimerRunning(false);
        }
    }, [newCard, gameState]);

    useEffect(() => {
        if (!timerRunning) return;

        const interval = setInterval(() => {
            setTimer((prev) => {
                if (prev <= 1) {
                    clearInterval(interval);
                    setTimerRunning(false);

                    if (newCard && !timeoutHandled.current) {
                        timeoutHandled.current = true;
                        const handleTimeout = async () => {
                            try {
                                await submitGuess(gameId, newCard.id, null);
                                setNewCard(null);
                                setGuessIndex('');
                                await checkGameState();
                                setDemoComplete(true);
                                navigate(`/demo/${gameId}/summary`);

                            } catch (error) {
                                console.error('Error handling timeout:', error);
                            }
                        };
                        handleTimeout();
                    }

                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [timerRunning, gameState, newCard]);

    const checkGameState = async () => {
        try {
            const state = await getGameState(gameId);
            setGameState(state);
        } catch (error) {
            console.error('Error checking game state:', error);
            setGuessResult({ type: "danger", message: "Error checking game state. Please try again." });
        }
    };

    useEffect(() => {
        checkGameState();
    }, [gameId]);

    const handleSubmitGuess = async (e) => {
        e.preventDefault();

        const guess = parseInt(guessIndex);
        const maxValid = hand.length + 1;

        if (isNaN(guess) || guess < 1 || guess > maxValid) {
            setGuessResult({ type: "danger", message: `Please enter a valid guess between 1 and ${maxValid}.` });
            return;
        }

        try {
            const result = await submitGuess(gameId, newCard.id, parseInt(guessIndex));

            if (result.result === "correct") {
                const updatedHand = await getPlayerHand(gameId);
                setHand(updatedHand);
                setGuessResult({ type: "success", message: "Correct! Card added to your hand." });
            } else {
                setGuessResult({ type: "danger", message: "Wrong guess!" });
            }

            await checkGameState();
            setDemoComplete(true);
            setDemoResult(result.result === "correct");
            navigate(`/demo/${gameId}/summary`);

        } catch (error) {
            console.error('Error submitting guess:', error);
            setGuessResult({ type: "danger", message: "Error submitting guess. Please try again." });
        }
    };

    useEffect(() => {
        const fetchHand = async () => {
            try {
                const cards = await getPlayerHand(gameId);
                setHand(cards);
            } catch (error) {
                console.error('Error fetching hand:', error);
            }
        };

        if (!gameState?.isFinished) {
            fetchHand();
        }
    }, [gameId, gameState]);

    const handleStartRound = async () => {
        try {
            const card = await startNewRound(gameId);
            setNewCard(card);
        } catch (error) {
            console.error('Error starting new round:', error);
            alert('Error starting new round. Please try again.');
        }
    }



    return (
        <Container className="mt-5">
            <Row className="mb-4">
                <Col xs="auto">
                    <Button variant="secondary" onClick={() => {
                        if (props.setIsStart) props.setIsStart(false);
                        navigate("/");
                    }}>
                        Home
                    </Button>
                </Col>
                <Col xs="auto">
                    <Button variant="info" onClick={() => navigate("/gameInstructions")}>
                        Game Instructions
                    </Button>
                </Col>
            </Row>
            <Row className="justify-content-center">
                <Col md={8} lg={6}>
                    <Card className="shadow-lg">
                        <Card.Body>
                            <Card.Title className="text-center mb-4" style={{ fontSize: "2rem", fontWeight: "bold" }}>
                                Demo Game
                            </Card.Title>

                            {!demoComplete && (
                                <>
                                    <h4 className="mb-3">Cards in Hand:</h4>
                                    <Row className="mb-4">
                                        {hand.length === 0 && (
                                            <Col>
                                                <Alert variant="info" className="text-center">
                                                    No cards yet. Start a round!
                                                </Alert>
                                            </Col>
                                        )}
                                        {hand.map((card) => (
                                            <Col xs={12} sm={6} md={4} key={card.id} className="mb-3">
                                                <Card bg="light" className="h-100 text-center">
                                                    
                                                    {card.image && (
                                                        <Card.Img
                                                            variant="top"
                                                            src={`/src/images/${card.image}`}
                                                            alt={card.name}
                                                            style={{ objectFit: "contain", margin: "auto", padding: "10px" }}
                                                        />
                                                    )}
                                                    <Card.Text>
                                                        <span className="text-muted">Bad Luck Index:</span> <b>{card.badLuckIndex}</b>
                                                    </Card.Text>
                                                </Card>
                                            </Col>
                                        ))}
                                    </Row>

                                    {newCard && (
                                        <div className="text-center">
                                            {/* show the new card image  */}
                                            {newCard.image && (
                                                <img
                                                    src={`/src/images/${newCard.image}`}
                                                    alt={newCard.name}
                                                    style={{
                                                        maxHeight: "260px",
                                                        maxWidth: "200px",
                                                        objectFit: "contain",
                                                        margin: "auto",
                                                        display: "block"
                                                    }}
                                                />
                                            )}

                                            <h4
                                                style={{
                                                    color: timer <= 3 ? 'crimson' : timer <= 5 ? 'orange' : 'green',
                                                    marginTop: "0.5rem"
                                                }}
                                            >
                                                Time left: {timer} seconds
                                            </h4>
                                            <Form onSubmit={(e) => { handleSubmitGuess(e) }}>
                                                <Form.Group>
                                                    <Form.Label>Insert your guess here: </Form.Label>
                                                    <Form.Control
                                                        type="number"
                                                        value={guessIndex}
                                                        min="1"
                                                        onChange={(e) => setGuessIndex(e.target.value)}
                                                        placeholder="Enter position (1 or higher)"
                                                    />
                                                </Form.Group>
                                                <br />
                                                <Button variant="success" type="submit" disabled={guessIndex.trim() === ''}>Submit Guess</Button>
                                            </Form>
                                            {/* Show guess result below the form */}
                                            {guessResult && (
                                                <Alert variant={guessResult.type} className="mt-3">
                                                    {guessResult.message}
                                                </Alert>
                                            )}
                                        </div>
                                    )}

                                    {!newCard && !timerRunning && (
                                        <Alert variant="secondary" className="text-center">
                                            Would you like to start the demo?
                                        </Alert>
                                    )}
                                    <div className="d-grid gap-2">
                                        <Button
                                            variant="primary"
                                            onClick={handleStartRound}
                                            className="mt-3"
                                            disabled={!!newCard || timerRunning}
                                            size="lg"
                                        >
                                            Start Round
                                        </Button>
                                    </div>
                                </>
                            )}
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
}

export default Demo;