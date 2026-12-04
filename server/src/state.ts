import type { Participant, Poll, Vote } from "./types.js";

export const ROOMS = ["Amphi A", "Amphi B", "Amphi C"];

export const participants = new Map<string, Participant>();
export const polls: Poll[] = [];
export const votes: Vote[] = [];
