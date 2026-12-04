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

export type ClientToServerEvents = Record<string, never>;

export type ServerToClientEvents = {
  rooms: (rooms: string[]) => void;
};

export type SocketData = {
  pseudo?: string;
};
