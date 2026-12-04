import { notifyAdmins } from "./admin.js";
import { ROOMS, castVote, isPseudoTaken, lastPollOf, membersOf, participants, pollView, resultsOf, voteOf } from "./state.js";
import type { AppServer, AppSocket, Participant } from "./types.js";

export function registerParticipants(io: AppServer) {
  const sendMembers = (room: string) => {
    io.to(room).emit("room:members", membersOf(room));
    notifyAdmins(io);
  };

  const leaveRoom = (socket: AppSocket, participant: Participant) => {
    const room = participant.room;
    if (!room) return;
    socket.leave(room);
    participant.room = null;
    socket.emit("poll", null);
    sendMembers(room);
  };

  io.use((socket, next) => {
    const raw: unknown = socket.handshake.auth.pseudo;
    const pseudo = typeof raw === "string" ? raw.trim() : "";
    if (!pseudo) return next(new Error("Le pseudo est obligatoire"));
    if (isPseudoTaken(pseudo)) return next(new Error(`Le pseudo « ${pseudo} » est déjà pris`));
    socket.data.pseudo = pseudo;
    next();
  });

  io.on("connection", (socket) => {
    const pseudo = socket.data.pseudo;
    if (!pseudo) return socket.disconnect();

    const participant: Participant = { pseudo, room: null };
    participants.set(socket.id, participant);
    socket.emit("rooms", ROOMS);

    socket.on("room:join", (room, ack) => {
      if (!ROOMS.includes(room)) return ack({ ok: false, error: "Salle inconnue" });
      if (participant.room === room) return ack({ ok: true });
      leaveRoom(socket, participant);
      participant.room = room;
      socket.join(room);
      sendMembers(room);
      const poll = lastPollOf(room);
      socket.emit("poll", poll ? pollView(poll) : null, poll ? voteOf(poll.id, participant.pseudo) : null);
      ack({ ok: true });
    });

    socket.on("vote", (input, ack) => {
      const result = castVote(participant, input);
      if (typeof result === "string") return ack({ ok: false, error: result });
      io.to(result.room).emit("poll:results", { pollId: result.id, results: resultsOf(result) });
      notifyAdmins(io);
      ack({ ok: true });
    });

    socket.on("room:leave", (ack) => {
      leaveRoom(socket, participant);
      ack({ ok: true });
    });

    socket.on("disconnect", () => {
      leaveRoom(socket, participant);
      participants.delete(socket.id);
    });
  });
}
