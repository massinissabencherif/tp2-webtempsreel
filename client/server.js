import express from "express";

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use("/vendor", express.static("node_modules/socket.io-client/dist"));
app.use(express.static("public"));

app.get("/admin", (_req, res) => {
  res.sendFile("admin.html", { root: "public" });
});

app.listen(PORT, () => console.log(`Client sur http://localhost:${PORT}`));
