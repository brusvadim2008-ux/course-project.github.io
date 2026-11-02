const repo = new Repository(), $ = s => document.querySelector(s);
let offers = [], requests = [];
const msg = (t, k = "") => { $("#message").textContent = t; $("#message").className = "msg " + k; };
const FIELDS = ["title", "type", "deal", "city", "address", "area", "rooms", "price", "status", "description"];
const resetForm = () => { $("#offerForm").reset(); $("#f-id").value = ""; $("#save").textContent = "Додати пропозицію"; };

async function load() {
  try {
    [offers, requests] = await Promise.all([repo.getOffers(), repo.getRequests({ _sort: "createdAt", _order: "desc" })]);
    render(); msg("");
  } catch (e) { msg(e.message, "err"); }
}
function render() {
  $("#offerRows").innerHTML = offers.length ? offers.map(o => `<tr><td>${esc(o.title)}<br><span class="mute">${esc(o.city)}, ${esc(o.address)}</span></td>
    <td>${DEALS[o.deal]}, ${TYPES[o.type]}</td><td>${money(o.price)}</td><td>${o.status === "available" ? "Доступна" : "Закрита"}</td>
    <td><button class="sec" data-edit="${esc(o.id)}">Редагувати</button> <button class="del" data-del="${esc(o.id)}">Видалити</button></td></tr>`).join("")
    : '<tr><td colspan="5" class="mute">Пропозицій немає. Додайте першу у формі.</td></tr>';
  $("#reqRows").innerHTML = requests.length ? requests.map(r => { const o = offers.find(x => x.id === r.offerId);
    const btns = stateOf(r.status).next.map(c => `<button class="${c === "rejected" ? "del" : ""}" data-req="${esc(r.id)}" data-to="${c}">${esc(stateOf(c).label)}</button>`).join(" ");
    return `<tr><td>№${esc(r.id)} ${statusTag(r.status)}</td><td>${esc(o ? o.title : "—")}</td><td>${esc(r.name)}<br>${esc(r.phone)}</td>
    <td>${esc(r.date.replace("T", " "))}</td><td>${btns || "—"}<br><span class="mute">${esc(historyText(r.history))}</span></td></tr>`; }).join("")
    : '<tr><td colspan="5" class="mute">Заявок поки немає.</td></tr>';
  const cnt = c => requests.filter(r => r.status === c).length, avg = offers.length ? Math.round(offers.reduce((s, o) => s + o.price, 0) / offers.length) : 0;
  $("#stats").innerHTML = `<div><b>${offers.length}</b>пропозицій</div><div><b>${offers.filter(o => o.status === "available").length}</b>доступних</div>
    <div><b>${requests.length}</b>заявок</div><div><b>${cnt("new")}</b>нових</div><div><b>${cnt("confirmed")}</b>підтверджених</div><div><b>${money(avg)}</b>середня ціна</div>`;
}

$("#offerRows").addEventListener("click", async e => {
  const { edit, del } = e.target.dataset;
  if (edit) { const o = offers.find(x => x.id === edit); FIELDS.forEach(k => $("#f-" + k).value = o[k]); $("#f-id").value = o.id; $("#save").textContent = "Зберегти зміни"; $("#offerForm").scrollIntoView({ behavior: "smooth" }); }
  if (del) {
    const n = requests.filter(r => r.offerId === del).length;
    if (!confirm(`Видалити пропозицію? Буде видалено й пов’язані заявки: ${n}.`)) return;
    try { await repo.deleteOffer(del); msg("Пропозицію видалено.", "ok"); load(); } catch (er) { msg(er.message, "err"); }
  }
});

$("#reqRows").addEventListener("click", async e => {
  const { req, to } = e.target.dataset; if (!req) return;
  const r = requests.find(x => x.id === req);
  if (!stateOf(r.status).canGo(to)) return msg("Такий перехід статусу недопустимий.", "err");
  try { await repo.updateRequestStatus(r, to); msg(`Заявку №${req}: ${stateOf(to).label}.`, "ok"); load(); } catch (er) { msg(er.message, "err"); }
});

$("#offerForm").addEventListener("submit", async e => {
  e.preventDefault();
  const o = {}; FIELDS.forEach(k => o[k] = $("#f-" + k).value.trim());
  Object.assign(o, { area: +o.area, rooms: +o.rooms, price: +o.price });
  const errs = [];
  if (!o.title || !o.city || !o.address) errs.push("заповніть назву, місто й адресу");
  if (!(o.area > 0)) errs.push("площа має бути більшою за 0");
  if (!Number.isInteger(o.rooms) || o.rooms < 0) errs.push("кількість кімнат — ціле невід’ємне число");
  if (!Number.isInteger(o.price) || o.price <= 0) errs.push("ціна — ціле число більше 0");
  $("#f-err").textContent = errs.length ? "Виправте: " + errs.join("; ") + "." : "";
  if (errs.length) return;
  try {
    const id = $("#f-id").value; id ? await repo.updateOffer(id, o) : await repo.createOffer(o);
    msg(id ? "Зміни збережено." : "Пропозицію додано.", "ok"); resetForm(); load();
  } catch (er) { msg(er.message, "err"); }
});
$("#cancel").onclick = resetForm;

$("#export").onclick = () => { // додаткова функція: експорт заявок у CSV
  const rows = [["id", "offer", "name", "phone", "date", "status"], ...requests.map(r => [r.id, (offers.find(o => o.id === r.offerId) || {}).title || "", r.name, r.phone, r.date, r.status])];
  const csv = "\uFEFF" + rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
  Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([csv], { type: "text/csv" })), download: "requests.csv" }).click();
};
$("#refresh").onclick = load; load();
