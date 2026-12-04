import type { Server, Socket } from "socket.io";

export type Participant = {
  pseudo: string;
  room: string | null;
};

export type Poll = {
  id: number;
  room: string;
  question: string;
  choices: string[];
  open: boolean;
};

export type Vote = {
  pollId: Poll["id"];
  pseudo: Participant["pseudo"];
  choice: string;
};

export type Ack = { ok: true } | { ok: false; error: string };
export type AckFn = (res: Ack) => void;

export type Results = Record<string, number>;

export type PollView = {
  poll: Poll;
  results: Results;
};

export type PollInput = {
  room: string;
  question: string;
  choices: string[];
};

export type VoteInput = {
  pollId: number;
  choice: string;
};

export type MessageInput = {
  pseudo: string;
  text: string;
};

export type RoomOverview = {
  room: string;
  members: string[];
  voters: number;
  poll: Poll | null;
  results: Results | null;
};

export type ClientToServerEvents = {
  "room:join": (room: string, ack: AckFn) => void;
  "room:leave": (ack: AckFn) => void;
  "poll:open": (input: PollInput, ack: AckFn) => void;
  "poll:close": (room: string, ack: AckFn) => void;
  vote: (input: VoteInput, ack: AckFn) => void;
  "message:send": (input: MessageInput, ack: AckFn) => void;
};

export type ServerToClientEvents = {
  rooms: (rooms: string[]) => void;
  "room:members": (pseudos: string[]) => void;
  poll: (view: PollView | null, voted?: string | null) => void;
  "poll:results": (update: { pollId: number; results: Results }) => void;
  "admin:overview": (rooms: RoomOverview[]) => void;
  message: (message: { text: string }) => void;
};

export type SocketData = {
  pseudo?: string;
};

export type AppServer = Server<ClientToServerEvents, ServerToClientEvents, Record<string, never>, SocketData>;
export type AppSocket = Socket<ClientToServerEvents, ServerToClientEvents, Record<string, never>, SocketData>;
