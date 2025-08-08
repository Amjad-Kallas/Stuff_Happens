import { Card } from "../models/shModels";

export async function getAllCards() {
    try {
        const res = await fetch("/api/cards");
        return await res.json();
    } catch (err) {
        console.error("getAllCards failed:", err);
        return { error: "Network error" };
    }
}

export async function getCard(id) {
    try {
        const res = await fetch(`/api/cards/${id}`);
        return await res.json();
    } catch (err) {
        console.error("getCard failed:", err);
        return { error: "Network error" };
    }
}

export async function getOneRandomCard() {
    try {
        const res = await fetch("/api/cards/random");
        return await res.json();
    } catch (err) {
        console.error("getOneRandomCard failed:", err);
        return { error: "Network error" };
    }
}

export async function getThreeRandomCards() {
    try {
        const res = await fetch("/api/cards/random/3");
        return await res.json();
    } catch (err) {
        console.error("getThreeRandomCards failed:", err);
        return { error: "Network error" };
    }
}

export async function getRandomCardExcluding(excludedIds) {
    try {
        const res = await fetch(`/api/cards/random/exclude/${excludedIds}`);
        return await res.json();
    } catch (err) {
        console.error("getRandomCardExcluding failed:", err);
        return { error: "Network error" };
    }
}

export async function createCard(card) {
    try {
        const res = await fetch("/api/cards", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(card),
        });
        return await res.json();
    } catch (err) {
        console.error("createCard failed:", err);
        return { error: "Network error" };
    }
}
