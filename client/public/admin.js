let socket = null;

function renderRoom(info) {
  const card = el("section");
  card.append(el("h2", info.room));
  card.append(el("p", `${info.members.length} présent(s) · ${info.voters} vote(s)`, "muted"));
  card.append(el("ul"));
  card.lastChild.append(...info.members.map((pseudo) => el("li", pseudo)));

  if (!info.poll) {
    card.append(el("p", "Aucun sondage", "muted"));
    return card;
  }

  card.append(el("p", info.poll.open ? "Sondage ouvert" : "Sondage clos", "status"));
  card.append(el("p", info.poll.question));
  card.append(renderResults(info.poll.choices, info.results));

  if (info.poll.open) {
    const close = el("button", "Clore le sondage");
    close.onclick = () => {
      socket.emit("poll:close", info.room, (res) => showFeedback($("#poll-feedback"), res, `Sondage clos dans ${info.room}`));
    };
    card.append(close);
  }
  return card;
}

function renderOverview(rooms) {
  const select = $("#poll-room");
  const selected = select.value;
  select.replaceChildren(...rooms.map((info) => el("option", info.room)));
  if (selected) select.value = selected;
  $("#overview").replaceChildren(...rooms.map(renderRoom));

  const to = $("#message-to");
  const target = to.value;
  const options = rooms.flatMap((info) =>
    info.members.map((pseudo) => {
      const option = el("option", `${pseudo} (${info.room})`);
      option.value = pseudo;
      return option;
    }),
  );
  to.replaceChildren(...options);
  if (options.some((option) => option.value === target)) to.value = target;
}

$("#message-send").onclick = () => {
  const pseudo = $("#message-to").value;
  socket.emit("message:send", { pseudo, text: $("#message-text").value }, (res) => {
    showFeedback($("#message-feedback"), res, `Message envoyé à ${pseudo}`);
    if (res.ok) $("#message-text").value = "";
  });
};

$("#poll-open").onclick = () => {
  const room = $("#poll-room").value;
  const question = $("#poll-question").value;
  const choices = [...document.querySelectorAll(".poll-choice")].map((input) => input.value).filter((v) => v.trim());
  socket.emit("poll:open", { room, question, choices }, (res) => {
    showFeedback($("#poll-feedback"), res, `Sondage ouvert dans ${room}`);
    if (!res.ok) return;
    $("#poll-question").value = "";
    document.querySelectorAll(".poll-choice").forEach((input) => (input.value = ""));
  });
};

$("#login-form").onsubmit = (event) => {
  event.preventDefault();
  if (socket) socket.disconnect();
  socket = io(`${SERVER_URL}/admin`, { auth: { token: $("#token").value } });

  socket.on("connect_error", (err) => {
    showFeedback($("#login-feedback"), { ok: false, error: err.message });
    socket.disconnect();
  });

  socket.on("connect", () => {
    $("#login").classList.add("hidden");
    $("#app").classList.remove("hidden");
    $("#status").textContent = "Animateur connecté";
  });

  socket.on("disconnect", () => {
    $("#status").textContent = "Déconnecté";
  });

  socket.on("admin:overview", renderOverview);
};
