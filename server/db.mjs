import sqlite from 'sqlite3';


const createCardsTableQuery = `
                CREATE TABLE IF NOT EXISTS card (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT NOT NULL,
                    image TEXT NOT NULL,
                    badLuckIndex INTEGER NOT NULL
                );
            `
const insertCardsQuery = `
                INSERT OR IGNORE INTO card (name, image, badLuckIndex) VALUES
                    ('Team photo taken while you were blinking', '01.png', 1),
                    ('Lost a coin toss', '02.png', 4),
                    ('Coach mispronounced your name all game', '03.png', 5),
                    ('Took too long for a throw-in, got warned', '04.png', 6),
                    ('Ran toward the wrong bench after halftime', '05.png', 8),
                    ('Your shot broke the stadium light', '06.png', 10),
                    ('Camera caught you yawning on the bench', '07.png', 12),
                    ('Tried to chest the ball but it bounced off your face', '08.png', 15),
                    ('Attempted a bicycle kick… and missed the ball completely', '09.png', 17),
                    ('Ball stuck in mud during pass', '10.png', 18),

                    ('Shirt got pulled and ripped in a duel', '11.png', 20),
                    ('You kicked the corner flag by accident', '12.png', 22),
                    ('Misjudged the bounce of the ball', '13.png', 23),
                    ('Shoelace opened mid-sprint', '14.png', 25),
                    ('Fan threw something at you', '15.png', 26),
                    ('You tackled your own teammate', '16.png', 27),
                    ('Cross hit the advertising board', '17.png', 28),
                    ('Stumbled while entering the pitch', '18.png', 30),
                    ('Shouted for a pass and missed it completely', '19.png', 31),
                    ('Ball bounced off your knee out of bounds', '20.png', 35),

                    ('Got injured for 2 weeks', '21.png', 36),
                    ('Threw in to opponent by accident', '22.png', 37),
                    ('Missed the cross and hit the post', '23.png', 39),
                    ('Slid into advertisement boards', '24.png', 41),
                    ('Goalkeeper dropped your perfect cross', '25.png', 42),
                    ('You slipped taking a free kick', '26.png', 45),
                    ('Missed the team bus to the stadium', '27.png', 46),
                    ('Ran out of breath after 10 minutes', '28.png', 47),
                    ('Got nutmegged in front of everyone', '29.png', 48),
                    ('Threw ball to wrong player', '30.png', 49),

                    ('Tried a trick move and fell', '31.png', 50),
                    ('Ball went through your legs', '32.png', 52),
                    ('Missed the corner flag and hit the camera', '33.png', 53),
                    ('Slid for a tackle and missed completely', '34.png', 54),
                    ('You blocked your teammate shot', '35.png', 55),
                    ('Laces opened mid-sprint', '36.png', 56),
                    ('You injured your teammate for a month', '37.png', 58),
                    ('Ball hit your face on camera', '38.png', 59),
                    ('Tripped over the ball alone on the field', '39.png', 61),
                    ('Missed a penalty due to nervousness', '40.png', 62),

                    ('Goal disallowed after long VAR review', '41.png', 64),
                    ('Ref gave a penalty for your handball', '42.png', 65),
                    ('Gave a bad backpass to goalkeeper', '43.png', 68),
                    ('Gave away possession in last minute', '44.png', 70),
                    ('Got insulted by the crowd', '45.png', 71),
                    ('Scored an own goal in front of everyone', '46.png', 72),
                    ('You got injured for 2 months celebrating a goal', '47.png', 74),
                    ('Ref gave you a red card by mistake', '48.png', 75),
                    ('You tripped while entering the field', '49.png', 78),
                    ('You misread whistle and stopped play', '50.png', 82),

                    ('Coach benched you after 5 minutes', '51.png', 85),
                    ('Misses next match due to useless foul', '52.png', 86),
                    ('Subbed out before touching the ball', '53.png', 89),
                    ('Missed a wide open goal from 5 meters', '54.png', 92),
                    ('Missed a penalty kick in final minute', '55.png', 95),
                    ('Goal disallowed for offside by inches', '56.png', 97),
                    ('Got a red card and a penalty', '57.png', 100);
            `
const createUserTableQuery = `
                CREATE TABLE IF NOT EXISTS user (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT NOT NULL,
                    email TEXT NOT NULL UNIQUE,
                    salt TEXT NOT NULL,
                    hashPassword TEXT NOT NULL
                );
            `
// Amjad: password = "amjadPassword111"
// Pirlo: password = "andreapirlo"
// for salt and hashPassword, I manually generated them using the crypto_test.mjs file
const insertUserQuery = `
                INSERT OR IGNORE INTO user (name, email, salt, hashPassword) VALUES
                    ("Amjad", "amjadk@gmail.com", "b3e1bc14c8fc78acf835", "1f08ecec3be0f037c6084397fdad788147d4ac73fce5ffc16381088003b69736"),
                    ("Pirlo", "pirloandrea@gmail.com", "7fe4dcc423cc442f40fa", "f073c2434b367c1a7f82b52a1b2f4376bb31711a0dac07669579ffc91029f20e");

            `

// create table for game
const createGameTableQuery = `
                CREATE TABLE IF NOT EXISTS game (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    userId INTEGER,
                    startedAt TEXT NOT NULL,
                    endedAt TEXT,
                    outcome TEXT,
                    isDemo INTEGER DEFAULT 0,
                    FOREIGN KEY (userId) REFERENCES user(id)
                );
            `

const insertGameQuery = `
                INSERT OR IGNORE INTO game (userId, startedAt, endedAt, outcome) VALUES
                    (1, '2025-06-01T10:00:00', '2025-06-01T10:15:00', 'won'),
                    (1, '2025-06-01T11:00:00', '2025-06-01T11:10:00', 'lost'),
                    (1, '2025-06-01T12:00:00', '2025-06-01T12:10:00', 'won');
            `

// create table for round: it contains the cards that were drawn in a game
const createRoundTableQuery = `
                CREATE TABLE IF NOT EXISTS round (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    gameId INTEGER NOT NULL,
                    cardId INTEGER NOT NULL,
                    roundNumber INTEGER, -- 0 for initial, 1+ for rounds
                    isWon INTEGER,
                    position INTEGER,
                    FOREIGN KEY (gameId) REFERENCES game(id),
                    FOREIGN KEY (cardId) REFERENCES card(id)
                );
            `

const insertRoundQuery = `INSERT INTO round (gameId, cardId, roundNumber, isWon, position) VALUES
                    (1, 1, 0, null, 1),
                    (1, 2, 0, null, 2),
                    (1, 3, 0, null, 3),
                    (1, 4, 1, 1, 4),
                    (1, 30, 2, 0, null),
                    (1, 5, 3, 1, 5),
                    (1, 6, 4, 1, 6),
                    (2, 12, 0, null, 1),
                    (2, 13, 0, null, 2),
                    (2, 14, 0, null, 3),
                    (2, 20, 1, 0, null),
                    (2, 21, 2, 0, null),
                    (2, 22, 3, 0, null),
                    (3, 10, 0, 1, 2),
                    (3, 23, 0, 1, 4),
                    (3, 11, 0, 1, 3),
                    (3, 55, 1, 1, 6),
                    (3, 12, 2, 0, null),
                    (3, 42, 3, 1, 5),
                    (3, 2, 4, 1, 1);
            `


const runQuery = (sqlQuery) => {
    return new Promise((resolve, reject) => {
        db.run(sqlQuery, (err) => {
            if (err){
                reject(err);
            }
            else{
                resolve();
            }
        })
    })
}



async function createDatabase () {
    try {
        await(runQuery(createCardsTableQuery));
        await(runQuery(insertCardsQuery));
        await(runQuery(createUserTableQuery));
        await(runQuery(insertUserQuery));
        await(runQuery(createGameTableQuery));
        await(runQuery(insertGameQuery));
        await(runQuery(createRoundTableQuery));
        await(runQuery(insertRoundQuery));
        console.log("Database created successfully.");
    }
    catch (err) {
        console.log("DB creation error:", err);
    }

}

const db = new sqlite.Database('db.sqlite', (err) => {
    if (err){
        console.log("DB creation error:", err);
    }

    // createDatabase();

});



export default db;

