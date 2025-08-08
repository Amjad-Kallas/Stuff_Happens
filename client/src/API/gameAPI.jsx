import { Game } from "../models/shModels";

export async function getAllGames() {
    try {
        const res = await fetch("/api/games");
        return await res.json();
    } 
    catch (err) {
        console.error("getAllGames failed:", err);
        return { error: "Network error" };
    }
}

export async function createGame(isDemo = false) {
    try {
        const res = await fetch('/api/games', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ isDemo }),
        });
        return await res.json();
    } 
    catch (err) {
        console.error("createGame failed:", err);
        return { error: "Network error" };
    }
}

export async function endGame(gameId, outcome) {
    try {
        const res = await fetch(`/api/games/${gameId}/end`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ outcome }),
        });
        return await res.json();
    } 
    catch (err) {
        console.error("endGame failed:", err);
        return { error: "Network error" };
    }
}

export async function getGame(gameId) {
    try {
        const res = await fetch(`/api/games/${gameId}`);
        return await res.json();
    } 
    catch (err) {
        console.error("getGame failed:", err);
        return { error: "Network error" };
    }
}

export async function getGameState(gameId) {
    try {
        const res = await fetch(`/api/games/${gameId}/state`);
        return await res.json();
    } 
    catch (err) {
        console.error("getGameState failed:", err);
        return { error: "Network error" };
    }
}

export async function getPlayerHand(gameId) {
    try {
        const res = await fetch(`/api/games/${gameId}/playerHand`);
        return await res.json();
    } 
    catch (err) {
        console.error("getPlayerHand failed:", err);
        return { error: "Network error" };
    }
}

export async function getGamesByUserId(userId) {
    try {
        const res = await fetch(`/api/games/user/${userId}`);
        return await res.json();
    } 
    catch (err) {
        console.error("getGamesByUserId failed:", err);
        return { error: "Network error" };
    }
}

export async function getRounds(gameId) {
    try {
        const res = await fetch(`/api/games/${gameId}/rounds`);
        return await res.json();
    } 
    catch (err) {
        console.error("getRounds failed:", err);
        return { error: "Network error" };
    }
}

export async function startNewRound(gameId) {
    try {
        const res = await fetch(`/api/games/${gameId}/rounds`, {
            method: 'POST',
        });
        return await res.json();
    } 
    catch (err) {
        console.error("startNewRound failed:", err);
        return { error: "Network error" };
    }
}

export async function submitGuess(gameId, cardId, guessIndex) {
    try {
        const res = await fetch(`/api/games/${gameId}/guess`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ cardId, guessIndex }),
        });
        return await res.json();
    } 
    catch (err) {
        console.error("submitGuess failed:", err);
        return { error: "Network error" };
    }
}
