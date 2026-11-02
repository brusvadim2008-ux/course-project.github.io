// State (патерн №2): кожен статус заявки знає, у які статуси можна перейти.
class RequestState {
  constructor(code, label, next) { Object.assign(this, { code, label, next }); }
  canGo(code) { return this.next.includes(code); }
}
const STATES = {
  new: new RequestState("new", "Нова", ["confirmed", "rejected"]),
  confirmed: new RequestState("confirmed", "Підтверджена", ["done", "rejected"]),
  done: new RequestState("done", "Перегляд відбувся", []),
  rejected: new RequestState("rejected", "Відхилена", [])
};
const stateOf = code => STATES[code] || STATES.new;
const statusTag = code => `<span class="tag st-${esc(code)}">${esc(stateOf(code).label)}</span>`;
const historyText = h => (h || []).map(x => `${stateOf(x.status).label} (${x.at.replace("T", " ")})`).join(" → ");
