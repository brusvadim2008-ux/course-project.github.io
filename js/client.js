const repo = new Repository(), $ = s => document.querySelector(s);
let offers = [];
const msg = (t, k = "") => { $("#message").textContent = t; $("#message").className = "msg " + k; };

async function loadOffers() {
  const [sf, so] = $("#sort").value.split(":"), p = { _sort: sf, _order: so };
  for (const id of ["q", "type", "deal"]) if ($("#" + id).value.trim()) p[id] = $("#" + id).value.trim();
  $("#offers").innerHTML = '<p class="mute">Завантаження…</p>';
  try {
    offers = await repo.getOffers(p);
    $("#offers").innerHTML = offers.length ? offers.map(o => `<article class="card"><div class="thumb t-${esc(o.type)}">${{flat:"🏢",house:"🏡",commercial:"🏬"}[o.type]||"🏠"}<span class="badge">${DEALS[o.deal]}</span></div><h3>${esc(o.title)}</h3>
      <p class="mute">${TYPES[o.type]} · ${esc(o.city)}, ${esc(o.address)}</p>
      <p>${o.area} м², кімнат: ${o.rooms}</p><p>${esc(o.description)}</p><p class="price">${money(o.price)}</p>
      <button data-id="${esc(o.id)}" ${o.status !== "available" ? "disabled" : ""}>${o.status === "available" ? "Записатися на перегляд" : "Недоступно"}</button></article>`).join("")
      : '<p class="mute">Нічого не знайдено. Змініть умови пошуку.</p>';
    msg("");
  } catch (e) { $("#offers").innerHTML = ""; msg(e.message, "err"); }
}

$("#offers").addEventListener("click", e => {
  const id = e.target.dataset.id; if (!id) return;
  const o = offers.find(x => x.id === id);
  $("#offerId").value = id; $("#chosen").textContent = `Обрано: ${o.title} (${o.address})`;
  $("#form").scrollIntoView({ behavior: "smooth" });
});

function validate(d) {
  const err = {};
  if (!d.offerId) err.chosen = "Спочатку оберіть пропозицію.";
  if (d.name.trim().length < 2) err.name = "Вкажіть ім’я (мінімум 2 символи).";
  if (!/^\+?\d{10,13}$/.test(d.phone)) err.phone = "Телефон: 10–13 цифр, наприклад +380501112233.";
  if (!d.date || d.date <= now()) err.date = "Оберіть дату й час у майбутньому.";
  return err;
}
function showErrors(err) {
  for (const k of ["chosen", "name", "phone", "date"]) $("#e-" + k).textContent = err[k] || "";
  return Object.keys(err).length === 0;
}

$("#form").addEventListener("submit", async e => {
  e.preventDefault();
  const d = { offerId: $("#offerId").value, name: $("#name").value.trim(), phone: $("#phone").value.replace(/[\s()-]/g, ""), date: $("#date").value, comment: $("#comment").value.trim() };
  if (!showErrors(validate(d))) return;
  try {
    const busy = (await repo.getRequests({ offerId: d.offerId, date: d.date })).some(r => ["new", "confirmed"].includes(r.status));
    if (busy) return showErrors({ date: "Цей час на об’єкті вже зайнятий. Оберіть інший." });
    const r = await repo.createRequest(d);
    msg(`Заявку №${r.id} створено. Статус дивіться нижче за телефоном.`, "ok"); e.target.reset(); $("#chosen").textContent = "Пропозицію не обрано";
  } catch (er) { msg(er.message, "err"); }
});

async function showStatus() {
  const phone = $("#lookup").value.replace(/[\s()-]/g, "");
  if (!phone) return $("#status").innerHTML = '<p class="mute">Введіть телефон, указаний у заявці.</p>';
  $("#status").innerHTML = '<p class="mute">Завантаження…</p>';
  try {
    const [reqs, all] = await Promise.all([repo.getRequests({ phone }), repo.getOffers()]);
    $("#status").innerHTML = reqs.length ? reqs.map(r => { const o = all.find(x => x.id === r.offerId);
      return `<div class="card"><b>Заявка №${esc(r.id)}</b> ${statusTag(r.status)}<br>${esc(o ? o.title : "Пропозицію видалено")}<br>
      <span class="mute">Перегляд: ${esc(r.date.replace("T", " "))}<br>${esc(historyText(r.history))}</span></div>`; }).join("")
      : '<p class="mute">Заявок за цим телефоном немає.</p>';
  } catch (e) { $("#status").innerHTML = `<p class="msg err">${esc(e.message)}</p>`; }
}
$("#refresh").onclick = showStatus;
["q", "type", "deal", "sort"].forEach(id => $("#" + id).addEventListener("input", loadOffers));
loadOffers();
