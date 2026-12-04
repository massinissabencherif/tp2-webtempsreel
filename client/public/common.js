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
