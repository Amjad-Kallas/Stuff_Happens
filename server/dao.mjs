import dayjs from 'dayjs';
import db from './db.mjs';

import { Card, Game, Round } from './shModels.mjs';


// card table
export const getAllCards = () => {
    return new Promise((resolve, reject) => {
        const sql = "SELECT * FROM card";
        db.all(sql, [], (err, rows) => {
            if (err) {
                reject(err);
            }
            else {
                resolve(rows.map((row) => new Card(row.id, row.name, row.image, row.badLuckIndex)));
            }

        });
    });
};

// maybe based on name NOT id
export const getCard = (id) => {
    return new Promise((resolve, reject) => {
        const sql = "SELECT * FROM card WHERE id = ?";
        db.get(sql, [id], (err, row) => {
            if (err) {
                reject(err);
            }
            else if (row === undefined) {
                resolve({ error: "Card not found, check id" });
            }
            else {
                resolve(new Card(row.id, row.name, row.image, row.badLuckIndex));
            }
        })
    })
}

export const getOneRandomCard = () => {

    return new Promise((resolve, reject) => {
        const sql = "SELECT * FROM card ORDER BY RANDOM() LIMIT 1";
        db.get(sql, [], (err, row) => {
            if (err) {
                reject(err);
            }
            else if (row === undefined) {
                resolve({ error: "No cards found" });
            }
            else {
                resolve(new Card(row.id, row.name, row.image, row.badLuckIndex));
            }
        })
    })

}

export const getThreeRandomCards = () => {
    return new Promise((resolve, reject) => {
        // I can make the randomness in the SQL query, I could also do it in js
        const sql = "SELECT * FROM card ORDER BY RANDOM() LIMIT 3";
        db.all(sql, [], (err, rows) => {
            if (err) {
                reject(err);
            }
            else {
                resolve(rows.map((row) => new Card(row.id, row.name, row.image, row.badLuckIndex)));
            }
        })
    })
}

// this is used to get a random card excluding the ones that were already used
export const getRandomCardExcluding = (excludedIds) => {
    return new Promise((resolve, reject) => {
        let sql = 'SELECT * FROM card';
        const params = [];

        if (excludedIds.length > 0) {
            const placeholders = excludedIds.map(() => '?').join(',');
            sql += ` WHERE id NOT IN (${placeholders})`;
            params.push(...excludedIds);
        }

        sql += ' ORDER BY RANDOM() LIMIT 1'; // only 1 card is needed

        db.get(sql, params, (err, row) => {
            if (err) {
                reject(err);
            }
            else {
                resolve(new Card(row.id, row.name, row.image, row.badLuckIndex));
            }
        });
    });
};


export const createCard = (card) => {
    return new Promise((resolve, reject) => {
        const sql = "INSERT INTO card (name, image, badLuckIndex) VALUES (?, ?, ?)";
        db.run(sql, [card.name, card.image, card.badLuckIndex], (err) => {
            if (err) reject(err);
            else resolve(card);
        })
    })
}


// game table
export const createGame = (userId, isDemo = false) => {
    return new Promise((resolve, reject) => {
        const now = dayjs().format('YYYY-MM-DD HH:mm:ss');
        const sql = `INSERT INTO game (userId, startedAt, isDemo) VALUES (?, ?, ?)`;
        db.run(sql, [userId, now, isDemo ? 1 : 0], function (err) {
            if (err) {
                reject(err);
            }
            else {
                resolve(this.lastID);
            }
        });
    });
};

export const endGame = (gameId, outcome) => {
    return new Promise((resolve, reject) => {
        const now = dayjs().format('YYYY-MM-DD HH:mm:ss');
        const sql = `UPDATE game SET endedAt = ?, outcome = ? WHERE id = ?`;
        db.run(sql, [now, outcome, gameId], (err) => {
            if (err) {
                reject(err);
            }
            else {
                resolve(gameId);
            }
        })
    })
}

export const getAllGames = () => {
    return new Promise((resolve, reject) => {
        const sql = "SELECT * FROM game";
        db.all(sql, [], (err, rows) => {
            if (err) {
                reject(err);
            }
            else {
                resolve(rows.map((row) => new Game(row.id, row.userId, row.startedAt, row.endedAt, row.outcome, row.isDemo)));
            }
        })
    })
}

export const getGame = (gameId) => {
    return new Promise((resolve, reject) => {
        const sql = "SELECT * FROM game WHERE id = ?";
        db.get(sql, [gameId], (err, row) => {
            if (err) {
                reject(err);
            }
            else if (row === undefined) {
                resolve({ error: "Game not found, check id" });
            }
            else {
                resolve(new Game(row.id, row.userId, row.startedAt, row.endedAt, row.outcome, row.isDemo));
            }
        })
    })
}

export const getGamesByUserId = (userId) => {
    return new Promise((resolve, reject) => {
        const sql = "SELECT * FROM game WHERE userId = ?";
        db.all(sql, [userId], (err, rows) => {
            if (err) {
                reject(err);
            }
            else {
                resolve(rows.map((row) => new Game(row.id, row.userId, row.startedAt, row.endedAt, row.outcome, row.isDemo)));
            }
        })
    })
}


// note: this gets the number of cards won and lost, and the total number of cards
// it also checks if the game is finished
export const getGameState = (gameId) => {
    return new Promise((resolve, reject) => {
        const sql = `
        SELECT 
            (SELECT COUNT(*) FROM round WHERE gameId = ? AND roundNumber >= 0 AND isWon = 1) AS wonCount,
            (SELECT COUNT(*) FROM round WHERE gameId = ? AND roundNumber >= 0 AND isWon = 0) AS lostCount,
            (SELECT COUNT(*) FROM round WHERE gameId = ?) AS totalCards
        `;
        db.get(sql, [gameId, gameId, gameId], (err, row) => {
            if (err) {
                reject(err);
            }
            else {
                const isFinished = (row.wonCount === 3 || row.lostCount === 3);
                resolve({ ...row, isFinished });
            }
        });
    });
};

// round table
export const addGameRound = (gameId, cardId, roundNumber, isWon, position) => {
    console.log("addGameRound", gameId, cardId);

    return new Promise((resolve, reject) => {
        const sql = `INSERT INTO round (gameId, cardId, roundNumber, isWon, position) VALUES (?, ?, ?, ?, ?)`;
        db.run(sql, [gameId, cardId, roundNumber, isWon, position], (err) => {
            if (err) {
                reject(err);
            }
            else {
                resolve(roundNumber);
            }
        })
    })
}

export const getGameRounds = (gameId) => {
    return new Promise((resolve, reject) => {
        const sql = `
        SELECT round.*, card.name, card.image, card.badLuckIndex
        FROM round JOIN card ON card.id = round.cardId
        WHERE round.gameId = ?
        ORDER BY roundNumber ASC, position ASC
      `;
        db.all(sql, [gameId], (err, rows) => {
            if (err) {
                reject(err);
            }
            else {
                resolve(rows.map((row) => {
                    const round = new Round(row.id, row.gameId, row.cardId, row.roundNumber, row.isWon, row.position);
                    round.name = row.name;
                    return round;
                  }));
            }
        });
    });
};

// this is used to get the cards that were used in a game: to avoid drawing the same card twice ...
export const getUsedCardIds = (gameId) => {
    return new Promise((resolve, reject) => {
        const sql = `SELECT cardId FROM round WHERE gameId = ?`;
        db.all(sql, [gameId], (err, rows) => {
            if (err) {
                reject(err);
            }
            else {
                resolve(rows.map(r => r.cardId));
            }
        });
    });
};

export const updateRoundResult = (gameId, cardId, isWon, position) => {
    return new Promise((resolve, reject) => {
        let sql, params;

        if (isWon === null) {
            sql = `UPDATE round SET position = ? WHERE gameId = ? AND cardId = ?`;
            params = [position, gameId, cardId];
        } else {
            sql = `UPDATE round SET isWon = ?, position = ? WHERE gameId = ? AND cardId = ?`;
            params = [isWon ? 1 : 0, position, gameId, cardId];
        }

        db.run(sql, params, function (err) {
            if (err) reject(err);
            else resolve(this.changes);
        });
    });
};

// this is used to get the next round number for a game
export const getNextRoundNumber = (gameId) => {
    return new Promise((resolve, reject) => {
        const sql = `SELECT MAX(roundNumber) AS maxRound FROM round WHERE gameId = ? AND roundNumber > 0`;
        db.get(sql, [gameId], (err, row) => {
            if (err) {
                reject(err);
            }
            else {
                resolve((row.maxRound || 0) + 1);
            }
        });
    });
};

// this is used to get the player's hand for a game
export const getPlayerHand = (gameId) => {
    return new Promise((resolve, reject) => {
        // note: the player holds ONLY the cards that were won
        const sql = `
            SELECT round.*, card.name, card.image, card.badLuckIndex
            FROM round JOIN card ON round.cardId = card.id
            WHERE round.gameId = ? AND (round.roundNumber = 0 OR round.isWon = 1)
            ORDER BY position ASC
      `;
        db.all(sql, [gameId], (err, rows) => {
            if (err) {
                reject(err);
            }
            else {
                resolve(rows);
            }
        });
    });
};

// this is used to make a guess
export const processGuess = async (gameId, cardId, guessedPosition) => {
    

    // Get the current hand (cards already won, ordered by position)
    const hand = await getPlayerHand(gameId);
    
    // Get the card being guessed
    const newCard = await getCard(cardId);
    if (!newCard) {
        return null;
    }

    const newCardBadLuckIndex = newCard.badLuckIndex;

    let isCorrect = false;
    
    if (guessedPosition === 1) {
        // If guessing position 1, new card must have lowest badLuckIndex
        isCorrect = hand.every(card => newCardBadLuckIndex < card.badLuckIndex);
    } else if (guessedPosition > hand.length) {
        isCorrect = hand.every(card => newCardBadLuckIndex > card.badLuckIndex);
    } else {
        const cardBefore = hand[guessedPosition - 2];
        const cardAfter = hand[guessedPosition - 1];
        
        isCorrect = (!cardBefore || newCardBadLuckIndex > cardBefore.badLuckIndex) && 
                   (!cardAfter || newCardBadLuckIndex < cardAfter.badLuckIndex);
    }

    if (guessedPosition === null) {
        isCorrect = false;
    }

    if (isCorrect) {
        // Insert the new card at the guessed position
        hand.splice(guessedPosition - 1, 0, newCard);
        
        // Update all positions in the database
        for (let i = 0; i < hand.length; i++) {
            let isWon = null;
            if (hand[i].roundNumber !== 0){
                isWon = 1;
            }
            await updateRoundResult(gameId, hand[i].cardId, isWon, i + 1);
        }

        // then update the position of the new card
        await updateRoundResult(gameId, cardId, 1, guessedPosition);
        
    } else {
        await updateRoundResult(gameId, cardId, 0, null);
    }
    
    return {
        isCorrect,
        correctPosition: isCorrect ? guessedPosition : null,
        actualBadLuckIndex: newCardBadLuckIndex
    };
};

