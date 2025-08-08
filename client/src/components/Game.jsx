import { useEffect, useRef, useState } from "react";
import { getGameState, getPlayerHand, startNewRound, submitGuess } from "../API/gameAPI";
import { useParams, useNavigate } from "react-router";
import { Button, Card, Col, Form, Row, Alert, Container } from "react-bootstrap";

function Game() {
    const { gameId } = useParams();
    const navigate = useNavigate();
    const [hand, setHand] = useState([]);
    const [newCard, setNewCard] = useState(null);
    const [guessIndex, setGuessIndex] = useState('');
    const [gameState, setGameState] = useState(null);
    const [timer, setTimer] = useState(10);
    const [timerRunning, setTimerRunning] = useState(false);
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

                    if (!gameState?.isFinished && newCard && !timeoutHandled.current) {
                        timeoutHandled.current = true; // this only happens once
                        const handleTimeout = async () => {
                            try {
                                setGuessResult({ type: "danger", message: "Time's up! Round lost." });
                                // if time is up, we submit a guess with null
                                await submitGuess(gameId, newCard.id, null);
                                setNewCard(null);
                                setGuessIndex('');
                                await checkGameState();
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

            if (state.isFinished) {
                navigate(`/game/${gameId}/summary`);
                setNewCard(null);
            }
        } catch (error) {
            console.error('Error checking game state:', error);
            setGuessResult({ type: "danger", message: "Error checking game state. Please try again." });
        }
    };

    // Remove demo check effect
    useEffect(() => {
        checkGameState();
    }, [gameId]);

    const handleSubmitGuess = async (e) => {
        e.preventDefault();

        // the guess number CANNOT be greater than the number of cards in hand + 1 (the new card) or less than 1
        const guess = parseInt(guessIndex);
        const maxValid = hand.length + 1;

        if (isNaN(guess) || guess < 1 || guess > maxValid) {
            setGuessResult({ type: "danger", message: `Please enter a valid guess between 1 and ${maxValid}.` });
            return;
        }

        try {
            const result = await submitGuess(gameId, newCard.id, parseInt(guessIndex));

            if (result.result === "correct") {
                setGuessResult({ type: "success", message: "Correct! Card added to your hand." });
                const updatedHand = await getPlayerHand(gameId);
                setHand(updatedHand);
            } else {
                setGuessResult({ type: "danger", message: "Wrong guess!" });
            }

            await checkGameState();
            setNewCard(null);
            setGuessIndex('');
            setTimerRunning(false);
            setTimer(30);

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

    useEffect(() => {
    }, [newCard]);

    const handleStartRound = async () => {
        try {
            const card = await startNewRound(gameId);
            setGuessResult(null);
            setNewCard(card);
        } catch (error) {
            console.error('Error starting new round:', error);
            alert('Error starting new round. Please try again.');
        }
    }

    return (
        <>
            <Container className="mt-5">



                <Button variant="info" onClick={() => navigate("/gameInstructions")}>
                    Game Instructions
                </Button>

                <br />
                <br />

                <Row className="justify-content-center">
                    <Col md={8} lg={12}>
                        <Card className="shadow-lg">
                            <Card.Body>
                                {!gameState?.isFinished && (
                                    <>
                                        <Row className="mb-4">
                                            {hand.length === 0 && (
                                                <Col>
                                                    <Alert variant="info" className="text-center">
                                                        No cards yet. Start a round!
                                                    </Alert>
                                                </Col>
                                            )}

                                            {/* cards in hand */}
                                            {hand.map((card) => (
                                                <Col md={2} key={card.id} className="mb-3">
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

                                        {/* new card */}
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

                                                {/*timer*/}
                                                <h4
                                                    style={{
                                                        color: timer <= 5 ? 'crimson' : timer <= 10 ? 'orange' : 'green',
                                                        marginTop: "0.5rem"
                                                    }}
                                                >
                                                    Time left: {timer} seconds
                                                </h4>

                                                {/* guess */}
                                                <Form onSubmit={(e) => { handleSubmitGuess(e) }}>
                                                    <Form.Group>
                                                        <Form.Label>Insert your guess here: </Form.Label>
                                                        <Form.Control
                                                            type="number"
                                                            value={guessIndex}
                                                            min="1"
                                                            onChange={(e) => setGuessIndex(e.target.value)}
                                                            placeholder="Enter position"
                                                        />
                                                    </Form.Group>
                                                    <br />
                                                    <Button variant="success" type="submit" disabled={guessIndex.trim() === ''}>Submit Guess</Button>
                                                </Form>
                                            </div>
                                        )}

                                        {/* here we show guess result */}
                                        {guessResult && (
                                            <Alert variant={guessResult.type} className="mt-3">
                                                {guessResult.message}
                                            </Alert>
                                        )}
                                        {gameState && gameState.wonCount === 0 && gameState.lostCount === 0 && timerRunning === false && (
                                            <Alert variant="secondary" className="text-center">
                                                Would you like to start?
                                            </Alert>
                                        )}
                                        {gameState && (gameState.wonCount > 0 || gameState.lostCount > 0) && !newCard && !timerRunning && !gameState?.isFinished && (
                                            <Alert variant="secondary" className="text-center">
                                                Would you like to continue?
                                            </Alert>
                                        )}
                                        <div className="d-grid gap-2">
                                            <Button
                                                variant="primary"
                                                onClick={handleStartRound}
                                                className="mt-3"
                                                disabled={!!newCard || timerRunning || gameState?.isFinished}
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

                {/* here we show the progress */}
                {gameState && !gameState.isFinished && (
                    <Row className="justify-content-center mt-3">
                        <Col md={8} lg={6}>
                            <Alert variant="info" className="text-center">
                                Progress: {gameState.wonCount} wins, {gameState.lostCount} losses
                            </Alert>
                        </Col>
                    </Row>
                )}
            </Container>

        </>
    )
}

export default Game;