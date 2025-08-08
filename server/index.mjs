import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { check, param, validationResult } from 'express-validator';
import passport from 'passport';
import LocalStrategy from 'passport-local';
import session from 'express-session';
import { getUser, signup } from './dao-user.mjs';
import { getAllCards, getCard, getThreeRandomCards, createCard, getOneRandomCard, createGame, addGameRound, getGame, getGamesByUserId, getGameState, endGame, getUsedCardIds, getRandomCardExcluding, getNextRoundNumber, getPlayerHand, getGameRounds, processGuess } from './dao.mjs';

const app = express();
const port = 3001;

app.use(express.json());
app.use(morgan('dev'));


const corsOptions = {
    origin: 'http://localhost:5173',
    optionsSuccessStatus: 200,
    credentials: true
};

app.use(cors(corsOptions));


// managing users: signup, login, logout
passport.use(new LocalStrategy({ usernameField: 'email' }, async function verify(email, password, cb) {
    const user = await getUser(email, password);
    if (!user)
        return cb(null, false, 'Incorrect email or password.');

    console.log(user);

    return cb(null, user);
}));

passport.serializeUser(function (user, cb) {
    cb(null, user);
});

passport.deserializeUser(function (user, cb) {
    return cb(null, user);

});

const isLoggedIn = (req, res, next) => {
    if (req.isAuthenticated()) {
        return next();
    }
    return res.status(401).json({ error: 'Not authorized' });
}

app.use(session({
    secret: "secret",
    resave: false,
    saveUninitialized: false,
}));
app.use(passport.authenticate('session'));



app.post('/api/users/login', function (req, res, next) {
    passport.authenticate('local', (err, user, info) => {
        if (err)
            return next(err);
        if (!user) {
            return res.status(401).json({ error: info.message || info });
        }
        
        req.login(user, (err) => {
            if (err)
                return next(err);

            // req.user contains the authenticated user, we send all the user info back
            return res.status(201).json(req.user);
        });
    })(req, res, next);
});




app.post("/api/users/signup", async (req, res) => {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({ error: "Username, email and password are required" });
    }

    try {

        await signup(username, email, password);
        res.status(201).json({ message: "User sign up successful" });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/users/logout', (req, res) => {
    req.logout(() => {
        res.json({ message: 'Logged out successfully' });
    });
});

app.get('/api/session/current', (req, res) => {
    if (req.isAuthenticated()) {
        res.json(req.user);  // user is stored in the session by passport
    } else {
        res.status(401).json({ error: 'Not authenticated' });
    }
});

// routes for cards
app.get("/api/cards", (req, res) => {

    getAllCards().then((cards) => {
        res.json(cards);
    })
        .catch((err) => {
            res.status(500).json({ error: err.message });
        })
})

app.get("/api/cards/randomOne", async (req, res) => {
    try {
        const randomCard = await getOneRandomCard();

        res.json(randomCard);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
})

app.get("/api/cards/randomThree", async (req, res) => {
    try {
        const threeRandomCards = await getThreeRandomCards();
        res.json(threeRandomCards);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// here the order of these 2 routes is important because the random route should be before the id route
app.get("/api/cards/:cardId", async (req, res) => {
    try {
        const card = await getCard(req.params.cardId);
        res.json(card);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
})

app.post("/api/cards", async (req, res) => {
    try {
        const card = await createCard(req.body);
        res.status(201).json(card);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// routes for games
// start a new game
app.post("/api/games", async (req, res) => {
    try {
        const isDemo = req.body.isDemo;

        // if it is NOT demo, and the user is not logged in → return error
        if (!isDemo && !req.user) {
            return res.status(401).json({ error: "Login required to start a real game" });
        }

        const userId = isDemo ? null : req.user.id;
        const gameId = await createGame(userId, isDemo);
        const cards = await getThreeRandomCards();

        // then we sort them based on the badLuckIndex
        cards.sort((a, b) => a.badLuckIndex - b.badLuckIndex);


        for (let i = 0; i < 3; i++) {
            await addGameRound(gameId, cards[i].id, 0, null, i + 1);
        }

        res.status(201).json({ gameId, initialCards: cards });

    } catch (err) {
        res.status(500).json({ error: "Game Creation Failed", details: err.message });
    }
});

// get game by id
app.get('/api/games/:gameId', async (req, res) => {
    try {
        const gameId = req.params.gameId;
        const game = await getGame(gameId);

        if (!game) {
            return res.status(404).json({ error: 'Game not found' });
        }

        res.status(200).json(game);
    } catch (err) {
        res.status(500).json({ error: 'Failed to get game', details: err.message });
    }
});

// get all games by user id
app.get('/api/games/user/:userId', isLoggedIn, async (req, res) => {
    try {
        const userId = req.params.userId;
        const games = await getGamesByUserId(userId);

        res.status(200).json(games);
    } catch (err) {
        res.status(500).json({ error: 'Failed to get user games', details: err.message });
    }
});

// get game state
app.get('/api/games/:gameId/state', async (req, res) => {
    try {
        const gameId = req.params.gameId;
        const state = await getGameState(gameId);

        if (!state) {
            return res.status(404).json({ error: 'Game not found or no state available' });
        }

        if (state.isFinished) {
            const outcome = state.wonCount >= 3 ? 'won' : 'lost';
            await endGame(gameId, outcome);
            state.outcome = outcome;
        }

        res.status(200).json(state);
    } catch (err) {
        res.status(500).json({ error: 'Failed to get game state', details: err.message });
    }
});


// get all rounds for a game
app.get('/api/games/:gameId/rounds', async (req, res) => {
    try {
        const gameId = req.params.gameId;
        const rounds = await getGameRounds(gameId);

        if (!rounds || rounds.length === 0) {
            return res.status(404).json({ error: 'No rounds found for this game' });
        }

        res.status(200).json(rounds);
    } catch (err) {
        res.status(500).json({ error: 'Failed to get rounds', details: err.message });
    }
});

// get the player's hand for a game
app.get('/api/games/:gameId/playerHand', async (req, res) => {
    try {
        const gameId = req.params.gameId;
        const hand = await getPlayerHand(gameId);

        if (!hand || hand.length === 0) {
            return res.status(404).json({ error: 'Player hand is empty' });
        }

        res.status(200).json(hand);
    } catch (err) {
        res.status(500).json({ error: 'Failed to get player hand', details: err.message });
    }
});

// add a new round to a game
app.post("/api/games/:gameId/rounds", async (req, res) => {
    try {
        const gameId = req.params.gameId;

        const game = await getGame(gameId);
        if (!game) {
            return res.status(404).json({ error: "Game not found" });
        }

        // I did explicit check here because I want to allow demo games to be played without login
        if (!game.isDemo && !req.user) {
            return res.status(401).json({ error: "Login required to add rounds to a real game" });
        }

        const usedIds = await getUsedCardIds(gameId);
        const newCard = await getRandomCardExcluding(usedIds);

        if (!newCard) {
            return res.status(404).json({ error: "No more available cards" });
        }

        const currentRound = await getNextRoundNumber(gameId);
        await addGameRound(gameId, newCard.id, currentRound, null, null);

        // now we need to send the new card details without the badLuckIndex
        const { id, name, image } = newCard;
        res.status(200).json({ id, name, image });

    }
    catch (err) {
        res.status(500).json({ error: "Failed to add round", details: err.message });
    }
})

// make a guess
app.post('/api/games/:gameId/guess', async (req, res) => {
    try {
        const gameId = req.params.gameId;
        const { cardId, guessIndex } = req.body;
        const game = await getGame(gameId);

        if (!game.isDemo && !req.isAuthenticated()) {
            return res.status(401).json({ error: 'Not authorized' });
        }

        const result = await processGuess(gameId, cardId, guessIndex);

        res.status(200).json({
            result: result.isCorrect ? "correct" : "wrong",
            correctIndex: result.correctIndex,
            actualIndexValue: result.actualIndexValue
        });

    } catch (err) {
        res.status(500).json({ error: 'Failed to process guess', details: err.message });
    }
});


// end a game
app.put('/api/games/:gameId/end', isLoggedIn, async (req, res) => {
    try {
        const gameId = req.params.gameId;
        const { outcome } = req.body;

        // check if the outcome is valid: should be 'won' or 'lost'
        if (outcome !== 'won' && outcome !== 'lost') {
            return res.status(400).json({ error: 'Invalid outcome' });
        }

        await endGame(gameId, outcome);
        res.status(200).json({ message: 'Game ended' });

    } catch (err) {
        res.status(500).json({ error: 'Failed to end game', details: err.message });
    }
});


// listening
app.listen(port, () => { console.log(`API server started at http://localhost:${port}`); });