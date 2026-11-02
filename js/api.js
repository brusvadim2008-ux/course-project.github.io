// Repository (патерн №1): увесь доступ до JSON Server зосереджений тут.
const API_URL = "http://localhost:5000";
const TYPES = { flat: "Квартира", house: "Будинок", commercial: "Комерційна" };
const DEALS = { sale: "Продаж", rent: "Оренда" };
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const money = n => "$" + Number(n).toLocaleString("uk-UA");
const now = () => new Date().toISOString().slice(0, 16);

class Repository {
  async #send(path, method = "GET", body) {
    let r;
    try {
      r = await fetch(API_URL + path, { method, headers: body ? { "Content-Type": "application/json" } : {}, body: body && JSON.stringify(body) });
    } catch { throw new Error("Сервер недоступний. Запустіть JSON Server (npm start)."); }
    if (!r.ok) throw new Error(`Помилка сервера: ${r.status}`);
    return method === "DELETE" ? null : r.json();
  }
  getOffers(params = {}) { return this.#send("/offers?" + new URLSearchParams(params)); }
  createOffer(o) { return this.#send("/offers", "POST", o); }
  updateOffer(id, o) { return this.#send(`/offers/${id}`, "PATCH", o); }
  async deleteOffer(id) { // правило: разом з пропозицією видаляються її заявки
    for (const r of await this.getRequests({ offerId: id })) await this.#send(`/requests/${r.id}`, "DELETE");
    return this.#send(`/offers/${id}`, "DELETE");
  }
  getRequests(params = {}) { return this.#send("/requests?" + new URLSearchParams(params)); }
  createRequest(r) { return this.#send("/requests", "POST", { ...r, status: "new", createdAt: now(), history: [{ status: "new", at: now() }] }); }
  updateRequestStatus(req, status) {
    return this.#send(`/requests/${req.id}`, "PATCH", { status, history: [...(req.history || []), { status, at: now() }] });
  }
}
