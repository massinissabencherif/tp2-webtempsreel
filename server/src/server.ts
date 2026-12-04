import express from "express";
import cors from "cors";
import { Server } from "socket.io";
import { ROOMS } from "./state.js";
import type { ClientToServerEvents, ServerToClientEvents, SocketData } from "./types.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

const PORT = Number(process.env.PORT) || 3001;
const server = app.listen(PORT, () => console.log(`Serveur sur http://localhost:${PORT}`));

const io = new Server<ClientToServerEvents, ServerToClientEvents, Record<string, never>, SocketData>(server, {
  cors: { origin: "*" },
});

io.on("connection", (socket) => {
  console.log("Connecté :", socket.id);
  socket.emit("rooms", ROOMS);
  socket.on("disconnect", () => console.log("Parti :", socket.id));
});
