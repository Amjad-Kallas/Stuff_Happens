[![Review Assignment Due Date](https://classroom.github.com/assets/deadline-readme-button-22041afd0340ce965d47ae6ef1cefeee28c7c493a6346c4f15d667ab976d596c.svg)](https://classroom.github.com/a/ArqHNgsV)
# Exam #1: "Stuff Happens"
## Student: s339078 KALLAS AMJAD 

## React Client Application Routes

- Route `/`: Main page with Login/Demo options
- Route `/login`: User login page
- Route `/dashboard`: User's dashboard showing all games history
- Route `/gameInstructions`: Game rules and instructions
- Route `/demo/:gameId`: Demo game page
- Route `/demo/:gameId/summary`: Demo game summary
- Route `/game/:gameId`: Game page for registered users
- Route `/game/:gameId/summary`: Game summary for registered users

## API Server

### Authentication Endpoints
- POST `/api/users/login`
  - Request body: `{ email, password }`
  - Response: User object or error message
- POST `/api/users/logout`
  - Response: Success message
- GET `/api/session/current`
  - Response: Current user object or error

### Card Endpoints
- GET `/api/cards`: Get all cards
- GET `/api/cards/randomOne`: Get one random card
- GET `/api/cards/randomThree`: Get three random cards
- GET `/api/cards/:id`: Get card by ID
- POST `/api/cards`: Create new card
  - Request body: `{ name, image, badLuckIndex }`

### Game Endpoints
- POST `/api/games`: Start new game
  - Request body: `{ isDemo }`
  - Response: `{ gameId }`
- GET `/api/games/:gameId`: Get game details
- GET `/api/games/user/:userId`: Get user's games
- GET `/api/games/:gameId/state`: Get game state
- GET `/api/games/:id/rounds'`: Get rounds of a game
- GET `/api/games/:id/playerHand`: Get cards in player's hand
- POST `/api/games/:gameId/rounds`: Add new round
- POST `/api/games/:gameId/guess`: Submit guess
  - Request body: `{ position }`
- PUT `/api/games/:gameId/end`: End game
  - Request body: `{ outcome }`

## Database Tables

- Table `user`: Stores user information
  - id (PRIMARY KEY)
  - name
  - email (UNIQUE)
  - salt
  - hashPassword

- Table `card`: Stores game cards
  - id (PRIMARY KEY)
  - name
  - image
  - badLuckIndex

- Table `game`: Stores game sessions
  - id (PRIMARY KEY)
  - userId (FOREIGN KEY)
  - startedAt
  - endedAt
  - outcome
  - isDemo

- Table `round`: Stores game rounds
  - id (PRIMARY KEY)
  - gameId (FOREIGN KEY)
  - cardId (FOREIGN KEY)
  - roundNumber
  - isWon
  - position

## Main React Components

- `Header`: Navigation and user status component
- `Start`: Landing page component with demo and login options
- `Login`: User authentication component
- `Dashboard`: User's game history and statistics
- `Game`: Main game interface for playing rounds
- `GameInstructions`: Game rules and how-to-play guide
- `Summary`: Game results and statistics display
- `Demo`: Demo game interface for anonymous users

## Screenshots

### Dashboard View
![Dashboard](README_Images/Dashboard.png)

### Game View
![Game](README_Images/Game.png)

## Users Credentials

1. User: Amjad
   - Email: amjadk@gmail.com
   - Password: amjadPassword111

2. User: Pirlo
   - Email: pirloandrea@gmail.com
   - Password: andreapirlo
