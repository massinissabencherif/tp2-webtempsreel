import type { Participant, Poll, PollInput, PollView, Results, RoomOverview, Vote, VoteInput } from "./types.js";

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

let nextPollId = 1;

export function openPollOf(room: string): Poll | undefined {
  return polls.find((p) => p.room === room && p.open);
}

export function lastPollOf(room: string): Poll | undefined {
  return polls.filter((p) => p.room === room).at(-1);
}

export function resultsOf(poll: Poll): Results {
  const results: Results = {};
  for (const choice of poll.choices) results[choice] = 0;
  for (const vote of votes) {
    if (vote.pollId === poll.id) results[vote.choice] += 1;
  }
  return results;
}

export function pollView(poll: Poll): PollView {
  return { poll, results: resultsOf(poll) };
}

export function createPoll(input: PollInput): Poll | string {
  const room = typeof input?.room === "string" ? input.room : "";
  const question = typeof input?.question === "string" ? input.question.trim() : "";
  const rawChoices: unknown[] = Array.isArray(input?.choices) ? input.choices : [];
  const choices = rawChoices.map((c) => (typeof c === "string" ? c.trim() : "")).filter((c) => c !== "");

  if (!ROOMS.includes(room)) return "Salle inconnue";
  if (!question) return "La question est obligatoire";
  if (choices.length < 2 || choices.length > 4) return "Il faut entre 2 et 4 choix";
  if (new Set(choices).size !== choices.length) return "Les choix doivent être différents";
  if (openPollOf(room)) return "Un sondage est déjà ouvert dans cette salle";

  const poll: Poll = { id: nextPollId++, room, question, choices, open: true };
  polls.push(poll);
  return poll;
}

export function closePoll(room: string): Poll | undefined {
  const poll = openPollOf(room);
  if (poll) poll.open = false;
  return poll;
}

export function overview(): RoomOverview[] {
  return ROOMS.map((room) => {
    const poll = lastPollOf(room) ?? null;
    const voters = poll ? votes.filter((v) => v.pollId === poll.id).length : 0;
    return { room, members: membersOf(room), voters, poll, results: poll ? resultsOf(poll) : null };
  });
}

export function voteOf(pollId: number, pseudo: string): string | null {
  return votes.find((v) => v.pollId === pollId && v.pseudo === pseudo)?.choice ?? null;
}

export function castVote(participant: Participant, input: VoteInput): Poll | string {
  const poll = polls.find((p) => p.id === input?.pollId);
  const choice = typeof input?.choice === "string" ? input.choice : "";

  if (!poll) return "Sondage introuvable";
  if (!poll.open) return "Le sondage est clos";
  if (participant.room !== poll.room) return "Vous n'êtes pas dans la salle de ce sondage";
  if (!poll.choices.includes(choice)) return "Choix inconnu";
  if (voteOf(poll.id, participant.pseudo)) return "Vous avez déjà voté pour ce sondage";

  votes.push({ pollId: poll.id, pseudo: participant.pseudo, choice });
  return poll;
}

export function socketIdOf(pseudo: string): string | undefined {
  for (const [socketId, participant] of participants) {
    if (participant.pseudo === pseudo && participant.room !== null) return socketId;
  }
  return undefined;
}
