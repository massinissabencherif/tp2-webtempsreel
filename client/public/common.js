const SERVER_URL = `${location.protocol}//${location.hostname}:3001`;

function $(selector) {
  return document.querySelector(selector);
}

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function showFeedback(target, res, okText) {
  target.textContent = res.ok ? okText : res.error;
  target.className = res.ok ? "feedback ok" : "feedback error";
}

function renderResults(choices, results) {
  const total = choices.reduce((sum, choice) => sum + (results[choice] || 0), 0);
  const container = el("div");
  for (const choice of choices) {
    const count = results[choice] || 0;
    const row = el("div", undefined, "result");
    const bar = el("div", undefined, "bar");
    const fill = el("span");
    fill.style.width = total ? `${(count / total) * 100}%` : "0";
    bar.append(fill);
    row.append(el("span", choice), bar, el("span", String(count), "count"));
    container.append(row);
  }
  return container;
}
