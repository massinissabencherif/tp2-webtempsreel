const socket = io(SERVER_URL);

socket.on("connect", () => {
  $("#status").textContent = "Connecté";
});

socket.on("disconnect", () => {
  $("#status").textContent = "Déconnecté";
});

socket.on("rooms", (rooms) => {
  $("#rooms").replaceChildren(...rooms.map((room) => el("button", room)));
});
