import type { Participant, Poll, Vote } from "./types.js";

export const ROOMS = ["Amphi A", "Amphi B", "Amphi C"];

export const participants = new Map<string, Participant>();
export const polls: Poll[] = [];
export const votes: Vote[] = [];

export function isPseudoTaken(pseudo: string): boolean {
  for (const participant of participants.values()) {
    if (participant.pseudo === pseudo) return true;
  }
  return false;
}

export function membersOf(room: string): string[] {
  return [...participants.values()].filter((p) => p.room === room).map((p) => p.pseudo);
}
