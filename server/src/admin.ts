import { closePoll, createPoll, overview, pollView } from "./state.js";
import type { AppServer } from "./types.js";

export function notifyAdmins(io: AppServer) {
  io.of("/admin").emit("admin:overview", overview());
}

export function registerAdmin(io: AppServer) {
  const admin = io.of("/admin");

  admin.use((socket, next) => {
    const token: unknown = socket.handshake.auth.token;
    const expected = process.env.ADMIN_TOKEN;
    if (!expected || token !== expected) return next(new Error("Token animateur invalide"));
    next();
  });

  admin.on("connection", (socket) => {
    socket.emit("admin:overview", overview());

    socket.on("poll:open", (input, ack) => {
      const result = createPoll(input);
      if (typeof result === "string") return ack({ ok: false, error: result });
      io.to(result.room).emit("poll", pollView(result));
      notifyAdmins(io);
      ack({ ok: true });
    });

    socket.on("poll:close", (room, ack) => {
      const poll = closePoll(room);
      if (!poll) return ack({ ok: false, error: "Aucun sondage ouvert dans cette salle" });
      io.to(room).emit("poll", pollView(poll));
      notifyAdmins(io);
      ack({ ok: true });
    });
  });
}
