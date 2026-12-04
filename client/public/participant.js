let socket = null;
let rooms = [];
let currentRoom = null;
let currentPoll = null;
let myVote = null;

function renderPoll() {
  const container = $("#poll");
  if (!currentPoll) {
    container.replaceChildren(el("p", "Aucun sondage dans cette salle.", "muted"));
    return;
  }
  const { poll, results } = currentPoll;
  container.replaceChildren(
    el("p", poll.open ? "Sondage ouvert" : "Sondage clos : résultats finaux", "status"),
    el("p", poll.question),
  );
  if (poll.open) {
    const buttons = poll.choices.map((choice) => {
      const button = el("button", choice, choice === myVote ? "active" : "");
      button.disabled = myVote !== null;
      button.onclick = () => vote(poll.id, choice);
      return button;
    });
    container.append(el("div", undefined, "row"));
    container.lastChild.append(...buttons);
  }
  if (myVote) container.append(el("p", `Votre vote : ${myVote}`, "muted"));
  container.append(renderResults(poll.choices, results));
}

function vote(pollId, choice) {
  socket.emit("vote", { pollId, choice }, (res) => {
    showFeedback($("#vote-feedback"), res, "Vote enregistré");
    if (!res.ok) return;
    myVote = choice;
    renderPoll();
  });
}

function renderRooms() {
  const buttons = rooms.map((room) => {
    const button = el("button", room, room === currentRoom ? "active" : "");
    button.onclick = () => joinRoom(room);
    return button;
  });
  $("#rooms").replaceChildren(...buttons);
  $("#leave").disabled = currentRoom === null;
  $("#room-name").textContent = currentRoom ? `· ${currentRoom}` : "";
  $("#members-empty").classList.toggle("hidden", currentRoom !== null);
  if (!currentRoom) renderMembers([]);
}

function renderMembers(pseudos) {
  $("#members").replaceChildren(...pseudos.map((pseudo) => el("li", pseudo)));
}

function joinRoom(room) {
  socket.emit("room:join", room, (res) => {
    showFeedback($("#room-feedback"), res, `Vous êtes dans ${room}`);
    if (!res.ok) return;
    currentRoom = room;
    renderRooms();
  });
}

$("#leave").onclick = () => {
  socket.emit("room:leave", (res) => {
    showFeedback($("#room-feedback"), res, "Vous avez quitté la salle");
    currentRoom = null;
    renderRooms();
  });
};

$("#login-form").onsubmit = (event) => {
  event.preventDefault();
  if (socket) socket.disconnect();
  const pseudo = $("#pseudo").value;
  socket = io(SERVER_URL, { auth: { pseudo } });

  socket.on("connect_error", (err) => {
    showFeedback($("#login-feedback"), { ok: false, error: err.message });
    socket.disconnect();
  });

  socket.on("connect", () => {
    $("#login").classList.add("hidden");
    $("#app").classList.remove("hidden");
    $("#status").textContent = `Connecté : ${pseudo.trim()}`;
    if (currentRoom) joinRoom(currentRoom);
  });

  socket.on("disconnect", () => {
    $("#status").textContent = "Déconnecté";
  });

  socket.on("rooms", (list) => {
    rooms = list;
    renderRooms();
  });

  socket.on("room:members", renderMembers);

  socket.on("poll", (view, voted) => {
    if (!view || currentPoll?.poll.id !== view.poll.id) {
      myVote = null;
      $("#vote-feedback").textContent = "";
    }
    if (voted) myVote = voted;
    currentPoll = view;
    renderPoll();
  });

  socket.on("message", ({ text }) => {
    $("#messages").prepend(el("li", `${new Date().toLocaleTimeString("fr-FR")} : ${text}`));
  });

  socket.on("poll:results", ({ pollId, results }) => {
    if (currentPoll?.poll.id !== pollId) return;
    currentPoll.results = results;
    renderPoll();
  });
};
