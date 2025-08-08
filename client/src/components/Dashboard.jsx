import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Button, Card } from 'react-bootstrap';
import { useUser } from '../context/UserContext';
import { getGamesByUserId, createGame, getRounds } from '../API/gameAPI';
import { getCard } from '../API/cardAPI';

function Dashboard() {
    const { user } = useUser();
    const [games, setGames] = useState([]);
    const [gameDetails, setGameDetails] = useState({});
    const [cardImages, setCardImages] = useState({}); // {[roundId]: imagePath}
    const [cardDetails, setCardDetails] = useState({}); // {[cardId]: cardElement }
    const [loading, setLoading] = useState(true);
    const [expandedGames, setExpandedGames] = useState(new Set());
    const navigate = useNavigate();

    useEffect(() => {
        if (!user) {
            navigate('/');
            return;
        }

        const fetchGames = async () => {
            try {
                const userGames = await getGamesByUserId(user.id);
                setGames(userGames);

                // Fetch details for each completed game
                const details = {};
                const allRounds = [];
                const allCardIds = new Set();
                for (const game of userGames) {
                    if (game.endedAt) {
                        const rounds = await getRounds(game.id);
                        details[game.id] = rounds;
                        allRounds.push(...rounds);
                        rounds.forEach(r => {
                            if (r.cardId) allCardIds.add(r.cardId);
                        });
                    }
                }
                setGameDetails(details);

                // get card details by cardId
                const images = {};
                const cardDetailsObj = {};
                await Promise.all(Array.from(allCardIds).map(async (cardId) => {
                    const card = await getCard(cardId);
                    if (card) {
                        cardDetailsObj[cardId] = card;
                        if (card.image) {
                            // make the image mapping: [roundId]: imagePath
                            allRounds.filter(r => r.cardId === cardId).forEach(r => {
                                images[r.id] = `/src/images/${card.image}`;
                            });
                        }
                    }
                }));
                setCardImages(images);
                setCardDetails(cardDetailsObj);
                setLoading(false);
            } catch (error) {
                console.error('Failed to fetch games:', error);
            }
        };

        fetchGames();
    }, [user, navigate]);

    const handleNewGame = async () => {
        try {
            // note: createGame() returns a new gameId
            const { gameId } = await createGame(false);
            navigate(`/game/${gameId}`);
        } catch (error) {
            console.error('Failed to create game:', error);
        }
    };

    const getGameStats = (gameId) => {
        const rounds = gameDetails[gameId] || [];
        // Filter round 0 (initial cards) and only count rounds 1 and above
        const gameRounds = rounds.filter(r => r.roundNumber > 0);
        const wonCards = gameRounds.filter(r => r.isWon === 1).length;
        const totalCards = gameRounds.length;
        return { wonCards, totalCards };
    };

    const toggleGameCards = (gameId) => {
        setExpandedGames(prev => {
            const newSet = new Set(prev);
            if (newSet.has(gameId)) {
                newSet.delete(gameId);
            } else {
                newSet.add(gameId);
            }
            return newSet;
        });
    };

    const getGameHistory = (game) => {
        const rounds = gameDetails[game.id] || [];
        const { wonCards, totalCards } = getGameStats(game.id);
        const isExpanded = expandedGames.has(game.id);

        return (
            <div className="mt-3">
                <p>Total Cards Collected: {wonCards} out of {totalCards}</p>
                <div className="mt-2">
                    <div className="d-flex justify-content-between align-items-center">
                        <h6 className="mb-0">Rounds:</h6>
                        <Button 
                            variant="outline-primary" 
                            size="sm"
                            onClick={() => toggleGameCards(game.id)}
                        >
                            {isExpanded ? 'Hide Cards' : 'Show Cards'}
                        </Button>
                        
                    </div>

                    {/* once we click on the button, we show the cards */}
                    {isExpanded && (
                        <div className="row mt-2">
                            {rounds.map((round) => (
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
                                            className={`alert mb-2 py-2 px-3 text-center h-100 w-100 alert-${round.roundNumber === 0 ? "info" : (round.isWon === 1 ? "success" : "danger")}`}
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
                                                        display: "block"
                                                    }}
                                                />
                                            )}
                                            
                                            {/* here we show the round number and the outcome (starting card or not)*/}
                                            <div>
                                                {round.roundNumber !== "undefined" && round.roundNumber > 0 ? (
                                                    <div style={{ fontSize: "1em", marginBottom: 2 }}>
                                                        <span className="fw-bold">Round {round.roundNumber}:</span>{" "}
                                                        <span className={round.isWon === 1 ? "text-success" : "text-danger"}>
                                                            {round.isWon === 1 ? "Won" : "Lost"}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <div style={{ fontSize: "1em", marginBottom: 2 }}>
                                                        <span className="fw-bold">Starting Card</span>
                                                    </div>
                                                )}

                                                {/* the bad luck index */}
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
                    )}
                </div>
            </div>
        );
    };

    if (!user) {
        return null;
    }

    // loading ...
    if (loading) {
        return (
            <div className="d-flex justify-content-center">
                <h3 style={{ fontWeight: 600, color: "#2c3e50" }}>Loading, please wait...</h3>
            </div>
        );
    }

    // Sort games by decreasing startedAt date
    const sortedGames = [...games].sort((a, b) => new Date(b.startedAt) - new Date(a.startedAt));

    return (
        <div className="container mt-5">
            <Button
                variant="success"
                onClick={() => handleNewGame()}
                className="mt-3"
            >
                Start New Game
            </Button>
            <div className="mt-4">
                <h2>Your Games</h2>
                {sortedGames.length === 0 ? (
                    <p>No games yet. Start a new one!</p>
                ) : (
                    <div className="list-group">
                        {sortedGames.map((game, idx) => (
                            <Card key={game.id} className="mb-3">
                                <Card.Body>
                                    <Card.Subtitle className="mb-2 text-muted">
                                        Started: {new Date(game.startedAt).toLocaleString()}
                                    </Card.Subtitle>
                                    <Card.Text>
                                        Outcome: <span className={game.outcome === 'won' ? 'text-success' : 'text-danger'}>
                                            {game.outcome === 'won' ? 'Won' : 'Lost'}
                                        </span>
                                    </Card.Text>

                                    {game.endedAt ? (
                                        getGameHistory(game)
                                    ) : (
                                        <Button
                                            variant="primary"
                                            onClick={() => navigate(`/game/${game.id}`)}
                                        >
                                            Continue Game
                                        </Button>
                                    )}
                                </Card.Body>
                            </Card>
                        ))}
                    </div>
                )}
                <Button
                    variant="success"
                    onClick={handleNewGame}
                    className="mt-3"
                >
                    Start New Game
                </Button>
            </div>
        </div>
    );
}

export default Dashboard;