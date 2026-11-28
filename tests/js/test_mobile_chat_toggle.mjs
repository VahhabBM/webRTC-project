import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const callRoomHref = pathToFileURL(
  path.join(repoRoot, "apps/events/static/events/js/call_room.js"),
).href;
const { CallRoomController } = await import(callRoomHref);

function classList() {
  const names = new Set();
  return {
    add(name) { names.add(name); },
    remove(name) { names.delete(name); },
    toggle(name) { names.has(name) ? names.delete(name) : names.add(name); },
    contains(name) { return names.has(name); },
  };
}

test("chat button hides the mobile chat and brings it back", () => {
  const dock = { classList: classList() };
  const panel = { hidden: true, classList: classList(), closest: () => dock };
  const button = {
    hidden: true,
    textContent: "",
    attrs: {},
    setAttribute(name, value) { this.attrs[name] = value; },
    addEventListener() {},
  };
  const controller = new CallRoomController({
    myParticipantId: "a",
    elements: {
      pairChatPanel: panel,
      pairChatLog: { textContent: "" },
      chatToggle: button,
    },
  });

  controller._setPairChatVisible(true);
  assert.equal(button.hidden, false);
  assert.equal(button.textContent, "Hide chat");
  assert.equal(button.attrs["aria-expanded"], "true");

  controller._toggleMobileChat();
  assert.equal(dock.classList.contains("chat-hidden"), true);
  assert.equal(panel.hidden, false);
  assert.equal(button.textContent, "Chat");
  assert.equal(button.attrs["aria-expanded"], "false");

  controller._toggleMobileChat();
  assert.equal(dock.classList.contains("chat-hidden"), false);
  assert.equal(button.textContent, "Hide chat");

  controller._setPairChatVisible(false);
  assert.equal(button.hidden, true);
  assert.equal(dock.classList.contains("chat-hidden"), false);
});
