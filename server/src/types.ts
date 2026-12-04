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

export type ClientToServerEvents = {
  "room:join": (room: string, ack: AckFn) => void;
  "room:leave": (ack: AckFn) => void;
};

export type ServerToClientEvents = {
  rooms: (rooms: string[]) => void;
  "room:members": (pseudos: string[]) => void;
};

export type SocketData = {
  pseudo?: string;
};

export type AppServer = Server<ClientToServerEvents, ServerToClientEvents, Record<string, never>, SocketData>;
export type AppSocket = Socket<ClientToServerEvents, ServerToClientEvents, Record<string, never>, SocketData>;
