import { Button } from "react-bootstrap";
import { useNavigate } from "react-router";
import { createGame } from "../API/gameAPI";

function GameInstructions(props) {

    const navigate = useNavigate();


    const returnToDemoGame = () => {
        // we can navigate back using (-1)
        navigate(-1);
    }

    return (
        <div className="container mt-5">
            <h1 className="mb-4">How to Play “Stuff Happens”</h1>

            <Button variant="primary"  onClick={() => returnToDemoGame()}>
                Back
            </Button>
            <br />
            <br />
            <p>
                Welcome to <strong>Stuff Happens</strong>! In this game, you’ll face a series of horrible life situations and try to place them in order based on how bad they are. Your goal is to collect 6 cards before making 3 mistakes. Good luck!
            </p>

            <h3 className="mt-4">Game Overview</h3>
            <ul>
                <li>Each game starts with <strong>3 random cards</strong>.</li>
                <li>Each card represents a horrible situation with a <strong>bad luck index</strong> from 1 to 100 (higher = worse).</li>
                <li>Your cards are shown in order by bad luck index.</li>
            </ul>

            <h3 className="mt-4">Game Rounds</h3>
            <ol>
                <li>You are shown a <strong>new situation</strong> (name and image only — no index).</li>
                <li>Guess where it fits among your current cards based on bad luck level.
                    <ul>
                        <li>Guess position #1 → the new card will be in position #1 and all the cads will be shifted to the right</li>
                        <li>Guess position #2 → the new card will be between card #1 and card #2 (originally)</li>
                    </ul>
                </li>
                <li>You have <strong>30 seconds</strong> to make your guess.</li>
                <li>
                    If correct:
                    <ul>
                        <li>The card is added to your hand.</li>
                        <li>You see its full details.</li>
                    </ul>
                </li>
                <li>
                    If incorrect or time runs out:
                    <ul>
                        <li>The card is discarded and not shown again.</li>
                        <li>You do not see its details.</li>
                    </ul>
                </li>
            </ol>

            <h3 className="mt-4">End of the Game</h3>
            <ul>
                <li>You <strong>win</strong> if you collect 6 cards.</li>
                <li>You <strong>lose</strong> if you make 3 wrong guesses.</li>
            </ul>


            <strong>NOTE:</strong> You ONLY play <strong>1 round</strong> in the Demo game.

        </div>
    );
}

export default GameInstructions;
