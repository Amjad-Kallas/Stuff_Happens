
class Card {
    constructor(id, name, image, badLuckIndex){
        this.id = id;
        this.name = name;
        this.image = image;
        this.badLuckIndex = badLuckIndex;
    }
}

class Game{
    constructor(id, userId, startedAt, endedAt, outcome, isDemo){
        this.id = id;
        this.userId = userId;
        this.startedAt = startedAt;
        this.endedAt = endedAt;
        this.outcome = outcome;
        this.isDemo = isDemo;
    }
}

class Round{
    constructor(id, gameId, cardId, roundNumber, isWon, position){
        this.id = id;
        this.gameId = gameId;
        this.cardId = cardId;
        this.roundNumber = roundNumber;
        this.isWon = isWon;
        this.position = position;
    }
}

class User{
    constructor(id, email, name, hashPassword, salt){
        this.id = id;
        this.email = email;
        this.name = name;
        this.hashPassword = hashPassword;
        this.salt = salt;
    }
}

export { Card, Game, Round, User }