import express from "express";
import cors from "cors";
import { Server } from "socket.io";
import { registerAdmin } from "./admin.js";
import { registerParticipants } from "./participants.js";
import type { AppServer } from "./types.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

const PORT = Number(process.env.PORT) || 3001;
const server = app.listen(PORT, () => console.log(`Serveur sur http://localhost:${PORT}`));

const io: AppServer = new Server(server, {
  cors: { origin: "*" },
});

registerParticipants(io);
registerAdmin(io);
