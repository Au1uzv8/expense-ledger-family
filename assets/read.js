/* บัญชีฌาปนกิจ — read-only viewer, driven only by window.LEDGER_PUBLIC_DATA */
(function () {
  "use strict";

  const ICONS = {
    brand: '<path d="M12 21c-4.8 0-8.5-2.9-8.5-7 3 0 5.5 1.2 6.9 3.6.5-4 1.1-7.9 1.6-11.6.5 3.7 1.1 7.6 1.6 11.6C15 15.2 17.5 14 20.5 14c0 4.1-3.7 7-8.5 7Z"/><path d="M12 21c-2.8-1.7-4.4-4.6-4.4-8.1 1.8 1 3.3 2.8 4.4 5.5 1.1-2.7 2.6-4.5 4.4-5.5 0 3.5-1.6 6.4-4.4 8.1Z"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 17.5h.01M12 17.5h.01"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>',
    receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    banknote: '<rect x="3" y="6" width="18" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.5"/><path d="M7 9.5h.01M17 14.5h.01"/>',
    camera: '<path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13.5" r="3.5"/>',
    pie: '<path d="M21 12a9 9 0 1 1-9-9v9h9Z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15V3.5Z"/>',
    file: '<path d="M6 3h8l4 4v14H6V3Z"/><path d="M14 3v5h5M9 12h6M9 16h6"/>',
    food: '<path d="M5 3v7a2 2 0 0 0 2 2V3M7 12v9M17 3c-2 2-2 5-1 7h2V3M18 10v11"/>',
    venue: '<path d="M3 21h18M5 21V10M9 21V10M15 21V10M19 21V10M2 10h20L12 3 2 10Z"/>',
    gift: '<rect x="4" y="9" width="16" height="12" rx="2"/><path d="M3 9h18v4H3V9ZM12 9v12"/><path d="M12 9C10 3 5.5 3.5 6.5 6.5 7.2 8.5 10.5 9 12 9ZM12 9c2-6 6.5-5.5 5.5-2.5C16.8 8.5 13.5 9 12 9Z"/>',
    service: '<path d="M4 8h16v11H4V8ZM8 8V6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M4 13h16M10 13v2h4v-2"/>',
    drink: '<path d="M6 8h12l-1 4a5 5 0 0 1-10 0L6 8Z"/><path d="M8 21h8M12 17v4M8 5c0-1 1-2 2-2M14 5c0-1 1-2 2-2"/>',
    more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    zoomIn: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5M10.5 8v5M8 10.5h5"/>',
    zoomOut: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5M8 10.5h5"/>',
    x: '<path d="m6 6 12 12M18 6 6 18"/>',
    chevronRight: '<path d="m9 6 6 6-6 6"/>',
    arrowLeft: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    printer: '<path d="M7 8V3h10v5"/><rect x="3" y="8" width="18" height="9" rx="2"/><path d="M7 14h10v7H7v-7Z"/><path d="M17 11h.01"/>',
    users: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-4 2.4-6.5 6-6.5s6 2.5 6 6.5"/><path d="M16 5.5a3 3 0 0 1 0 6M17 14c2.5.5 4 2.6 4 6"/>',
  };
  const THAI_MONTHS = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
  const CATEGORY_SHORT = { food: "อาหาร", venue: "สถานที่", religion: "พิธีทางศาสนา", souvenir: "ของชำร่วย", service: "ค่าบริการ", drink: "เครื่องดื่ม", other: "อื่น ๆ" };
  const KIND_SHORT = { transfer_slip: "สลิปโอน", receipt: "ใบเสร็จ", supporting_photo: "รูปประกอบ" };
  const KIND_LONG = { transfer_slip: "สลิปโอนธนาคาร", receipt: "ใบเสร็จ / ใบกำกับ", supporting_photo: "รูปถ่ายประกอบ" };
  const data = window.LEDGER_PUBLIC_DATA;
  const page = document.body.dataset.view || "overview";
  const state = { filter: "all", lightbox: null };

  // ---------- helpers ----------
  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[char]));
  }
  function icon(name, extraClass = "") {
    return `<svg class="ic ${extraClass}" aria-hidden="true"><use href="#ric-${name}"></use></svg>`;
  }
  function mountSprite() {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("aria-hidden", "true");
    svg.style.position = "absolute";
    svg.style.width = "0";
    svg.style.height = "0";
    svg.style.overflow = "hidden";
    for (const [name, body] of Object.entries(ICONS)) {
      const symbol = document.createElementNS(ns, "symbol");
      symbol.setAttribute("id", "ric-" + name);
      symbol.setAttribute("viewBox", "0 0 24 24");
      symbol.innerHTML = body;
      svg.appendChild(symbol);
    }
    document.body.prepend(svg);
  }
  function safeColor(value, fallback) {
    return /^#[0-9a-fA-F]{6}$/.test(String(value || "")) ? value : fallback;
  }
  function hexToRgb(hex) {
    const normalized = safeColor(hex, "#c18a62").slice(1);
    return [parseInt(normalized.slice(0, 2), 16), parseInt(normalized.slice(2, 4), 16), parseInt(normalized.slice(4, 6), 16)];
  }
  function mixColor(hex, target, weight) {
    const a = hexToRgb(hex), b = hexToRgb(target);
    return "#" + a.map((v, i) => Math.round(v * (1 - weight) + b[i] * weight).toString(16).padStart(2, "0")).join("");
  }
  function rgba(hex, alpha) {
    const rgb = hexToRgb(hex);
    return `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha})`;
  }
  function formatSatang(satang, forceTwo = false) {
    const value = Number(satang) / 100;
    const needsDecimal = forceTwo || Number(satang) % 100 !== 0;
    return value.toLocaleString("en-US", { minimumFractionDigits: needsDecimal ? 2 : 0, maximumFractionDigits: 2 });
  }
  function formatThaiDate(iso) {
    if (!iso) return "";
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
    if (!match) return iso;
    return `${Number(match[3])} ${THAI_MONTHS[Number(match[2]) - 1] || match[2]} ${Number(match[1]) + 543}`;
  }
  function formatThaiDateTime(iso) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "";
    const parts = {};
    for (const part of new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Bangkok", year: "numeric", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(date)) parts[part.type] = part.value;
    return `${Number(parts.day)} ${THAI_MONTHS[Number(parts.month) - 1]} ${Number(parts.year) + 543} · ${parts.hour}:${parts.minute} น.`;
  }
  function shortCategoryName(category) {
    return CATEGORY_SHORT[category.slug] || category.name;
  }
  function categoryColor(category) { return safeColor(category.color, "#c18a62"); }
  function brandMark() { return `<span class="ro-avatar"><img src="assets/profile.png" alt="โปรไฟล์"></span>`; }
  function readonlyPill() { return `<span class="ro-readpill">${icon("eye")}อ่านอย่างเดียว</span>`; }
  function navBar(active) {
    const link = (name, href, iconName, isActive) => `<a class="${isActive ? "active" : ""}" href="${href}"><span class="nav-ic">${icon(iconName)}</span>${name}</a>`;
    return `<nav class="ro-nav" aria-label="เมนูอ่านอย่างเดียว">${link("ภาพรวม", "index.html", "pie", active === "overview")}${link("รายการ", "records.html", "receipt", active === "records")}${link("รายงาน", "report.html", "file", active === "report")}</nav>`;
  }
  function setSwitcher(fileName, extraClass = "") {
    const sets = Array.isArray(data.related_sets) ? data.related_sets : [];
    if (sets.length <= 1) return "";
    const links = sets.map((set) => {
      const active = set.slug === data.summary.event.slug;
      return `<a class="${active ? "active" : ""}" href="${escapeHtml(set.url + fileName)}"${active ? ' aria-current="page"' : ""}>${escapeHtml(set.title)}</a>`;
    }).join("");
    return `<div class="set-switch ${extraClass}" role="navigation" aria-label="เลือกชุดข้อมูล"><span class="set-switch-label">${icon("file")}ชุดข้อมูล</span><div class="set-switch-links">${links}</div></div>`;
  }
  function footerNote(extraClass = "") {
    return `<div class="rp-footer ${extraClass}"><div><b>บัญชีฌาปนกิจ · รายงานฉบับเผยแพร่อ่านอย่างเดียว</b>ข้อมูลทุกส่วนอ้างอิงจากชุดเผยแพร่เวอร์ชัน ${data.publication.version} · ${escapeHtml(formatThaiDateTime(data.publication.published_at))}<br>เอกสารนี้ไม่มีข้อมูลติดต่อหรือเอกสารสำคัญอื่นของครอบครัว</div><div class="pageno"><strong class="num">v${data.publication.version}</strong>เผยแพร่แล้ว</div></div>`;
  }

  // ---------- overview ----------
  function renderOverview() {
    const summary = data.summary;
    const event = summary.event;
    const total = summary.total_satang;
    const categories = summary.categories.filter((category) => category.amount_satang > 0 || category.slug !== "other");
    const positiveCategories = summary.categories.filter((category) => category.amount_satang > 0);
    const bar = positiveCategories.map((category) => `<span style="width:${total ? (category.amount_satang * 100 / total).toFixed(4) : 0}%;--c:${categoryColor(category)}"></span>`).join("");
    const catRows = categories.map((category) => `
      <div class="ro-cat-line">
        <span class="ro-cat-icon" style="--c:${categoryColor(category)}">${icon(category.icon || "more")}</span>
        <span class="ro-cat-name">${escapeHtml(category.name)}</span>
        <span class="ro-cat-amount num">${formatSatang(category.amount_satang)}</span>
        <span class="ro-cat-pct num">${category.percentage.toFixed(1)}%</span>
      </div>`).join("");
    const payers = summary.payers.filter((payer) => payer.amount_satang > 0);
    const payerBar = payers.map((payer) => `<span style="width:${total ? (payer.amount_satang * 100 / total).toFixed(4) : 0}%;--p:${safeColor(payer.color, "#b0834f")}"></span>`).join("");
    const payerCards = summary.payers.map((payer) => `
      <div class="ro-payer-item" style="--p:${safeColor(payer.color, "#b0834f")}">
        <div class="pname"><i></i>${escapeHtml(payer.name)}</div>
        <div class="pamount num">${formatSatang(payer.amount_satang)}</div>
        <div class="ppct num">${payer.percentage.toFixed(1)}% ของยอดรวม</div>
      </div>`).join("");
    document.getElementById("readApp").innerHTML = `
      <header class="ro-hero">
        <div class="ro-brandline"><div class="ro-brand">${brandMark()}บัญชีฌาปนกิจ</div>${readonlyPill()}</div>
        ${setSwitcher("")}
        <div class="ro-kicker">${escapeHtml(event.name)}</div>
        <h1>สรุปค่าใช้จ่ายงานศพ</h1>
        <div class="ro-meta">${icon("calendar")}${escapeHtml(formatThaiDate(event.start_date))}–${escapeHtml(formatThaiDate(event.end_date))}${event.venue ? ` · ${escapeHtml(event.venue)}` : ""}</div>
        <div class="ro-total"><div><small>ค่าใช้จ่ายทั้งหมด</small><strong class="num">${formatSatang(total)}</strong><span class="unit">บาท</span></div><div class="ro-updated">เผยแพร่ล่าสุด<b>${escapeHtml(formatThaiDateTime(data.publication.published_at))}</b><span class="version">เวอร์ชัน ${data.publication.version}</span></div></div>
      </header>
      <main class="ro-main">
        <section class="ro-card" aria-label="สัดส่วนค่าใช้จ่าย">
          <div class="ro-card-head"><h2>สัดส่วนค่าใช้จ่าย</h2><span class="ro-chip">${positiveCategories.length} หมวด · ${summary.expense_count} รายการ</span></div>
          <div class="ro-share" aria-hidden="true">${bar}</div>
          ${catRows || `<div class="rr-empty">ยังไม่มีรายการที่เผยแพร่</div>`}
          <div class="ro-evidence"><span class="piece">${icon("receipt")}มีเอกสาร <b>${summary.evidence.document}</b></span><span class="divider"></span><span class="piece">${icon("info")}แจ้งทางวาจา <b>${summary.evidence.verbal}</b></span></div>
        </section>
        <div class="ro-quick">
          <a class="ro-quick-btn primary" href="records.html"><span class="qi">${icon("receipt")}</span><span>ดูรายการทั้งหมด<small>${summary.expense_count} รายการ · พร้อมรูปหลักฐาน</small></span></a>
          <a class="ro-quick-btn secondary" href="report.html"><span class="qi">${icon("printer")}</span><span>พิมพ์รายงาน</span></a>
        </div>
        <section class="ro-payer-card" aria-label="ผู้สำรองจ่าย">
          <div class="ro-payer-head"><h2>สำรองจ่ายโดย</h2><span>${icon("users")}${summary.payers.length} คน · รวม ${formatSatang(total)} บาท</span></div>
          <div class="ro-payer-bar" aria-hidden="true">${payerBar}</div>
          <div class="ro-payer-grid">${payerCards}</div>
        </section>
      </main>
      ${navBar("overview")}`;
    document.title = `สรุปค่าใช้จ่ายงานศพ · ${event.name}`;
  }

  // ---------- records ----------
  function groupRecords(expenses) {
    const groups = [];
    const map = new Map();
    for (const expense of expenses) {
      const key = expense.expense_date;
      if (!map.has(key)) {
        const group = { key, date: expense.expense_date, title: expense.ceremony_title || "ไม่ระบุช่วงงาน", total: 0, expenses: [] };
        map.set(key, group);
        groups.push(group);
      }
      const group = map.get(key);
      group.total += expense.amount_satang;
      group.expenses.push(expense);
    }
    groups.sort((a, b) => b.date.localeCompare(a.date));
    for (const group of groups) group.expenses.sort((a, b) => (b.legacy_seq || b.id) - (a.legacy_seq || a.id));
    return groups;
  }
  function recordRow(expense) {
    const payer = data.summary.payers.find((item) => item.id === expense.payer_id) || { color: "#b0834f" };
    const payerColor = safeColor(payer.color, "#b0834f");
    const catColor = safeColor(expense.category_color, "#c18a62");
    const attachments = expense.attachments || [];
    const first = attachments[0];
    let side = `<span class="rr-amount"><span class="num">${formatSatang(expense.amount_satang)}</span><small>บาท</small></span>`;
    if (first) {
      const index = expense.attachments.indexOf(first);
      side += `<button class="rr-thumb" type="button" data-expense-id="${expense.id}" data-attachment-index="${index}" aria-label="ขยายหลักฐาน ${escapeHtml(first.original_filename)}"><img src="${escapeHtml(first.url)}" alt="" loading="lazy"><span class="zoom">${icon("zoomIn")}</span>${attachments.length > 1 ? `<span class="more-count">+${attachments.length - 1}</span>` : ""}</button>`;
    }
    if (expense.record_basis === "verbal") side += `<span class="rr-verbal">${icon("info")}แจ้งทางวาจา</span>`;
    if (!first && expense.record_basis !== "verbal") side += `<span class="rr-verbal">${icon("receipt")}มีเอกสาร</span>`;
    const initial = Array.from(expense.payer_name || "?")[0];
    return `
      <article class="rr-row" style="--cat:${catColor};--cat-text:${mixColor(catColor, "#f7ebd7", .25)};--payer-bg:${rgba(payerColor, .18)};--payer-fg:${mixColor(payerColor, "#f7ebd7", .35)}">
        <div class="rr-cat">${icon(expense.category_icon || "more")}</div>
        <div class="rr-copy"><h3 title="${escapeHtml(expense.item)}">${escapeHtml(expense.item)}</h3><div class="rr-meta"><span class="rr-cat-name">${escapeHtml(expense.category_name)}</span><i class="rr-sep"></i><span class="rr-payer"><i class="rr-initial">${escapeHtml(initial)}</i>${escapeHtml(expense.payer_name)}</span></div></div>
        <div class="rr-side">${side}</div>
      </article>`;
  }
  function renderRecords() {
    const summary = data.summary;
    const event = summary.event;
    const counts = {
      all: data.expenses.length,
      document: data.expenses.filter((expense) => expense.record_basis === "document").length,
      verbal: data.expenses.filter((expense) => expense.record_basis === "verbal").length,
    };
    document.getElementById("readApp").innerHTML = `
      <header class="rr-top">
        <div class="rr-topline"><div class="ro-brand">${brandMark()}บัญชีฌาปนกิจ</div>${readonlyPill()}</div>
        ${setSwitcher("records.html")}
        <div class="rr-heading"><a class="rr-back" href="index.html" aria-label="กลับภาพรวม">${icon("arrowLeft")}</a><div><h1>รายการค่าใช้จ่าย</h1><p>${summary.expense_count} รายการ · รวม ${formatSatang(summary.total_satang)} บาท</p></div></div>
      </header>
      <div class="rr-filters" role="group" aria-label="กรองตามหลักฐาน">
        <button class="rr-filter active" type="button" data-filter="all" aria-pressed="true">ทั้งหมด <b>${counts.all}</b></button>
        <button class="rr-filter" type="button" data-filter="document" aria-pressed="false">มีเอกสาร <b>${counts.document}</b></button>
        <button class="rr-filter" type="button" data-filter="verbal" aria-pressed="false">แจ้งทางวาจา <b>${counts.verbal}</b></button>
      </div>
      <main class="rr-list" id="recordList"></main>
      ${navBar("records")}
      <div class="rl-overlay" id="rlOverlay" hidden><div class="rl-card" id="rlCard" role="dialog" aria-modal="true" aria-label="ขยายรูปหลักฐาน"></div></div>`;
    document.title = `รายการค่าใช้จ่าย · ${event.name}`;
    const filters = document.querySelector(".rr-filters");
    filters.addEventListener("click", (event) => {
      const button = event.target.closest("[data-filter]");
      if (!button) return;
      state.filter = button.dataset.filter;
      document.querySelectorAll(".rr-filter").forEach((item) => {
        const active = item === button;
        item.classList.toggle("active", active);
        item.setAttribute("aria-pressed", active ? "true" : "false");
      });
      renderRecordList();
    });
    const recordList = document.getElementById("recordList");
    recordList.addEventListener("click", (event) => {
      const thumb = event.target.closest(".rr-thumb");
      if (thumb) openLightbox(Number(thumb.dataset.expenseId), Number(thumb.dataset.attachmentIndex));
    });
    const overlay = document.getElementById("rlOverlay");
    overlay.addEventListener("click", (event) => {
      if (event.target === overlay) return closeLightbox();
      const action = event.target.closest("[data-lb-action]");
      if (!action) return;
      const name = action.dataset.lbAction;
      if (name === "close") return closeLightbox();
      const current = state.lightbox;
      if (!current) return;
      const expense = data.expenses.find((item) => item.id === current.expenseId);
      if (!expense) return closeLightbox();
      let index = current.index;
      if (name === "prev") index -= 1;
      if (name === "next") index += 1;
      if (index >= 0 && index < expense.attachments.length) {
        current.index = index;
        renderLightbox();
      }
    });
    document.addEventListener("keydown", (event) => {
      if (!state.lightbox) return;
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") overlay.querySelector('[data-lb-action="prev"]:not([disabled])')?.click();
      if (event.key === "ArrowRight") overlay.querySelector('[data-lb-action="next"]:not([disabled])')?.click();
    });
    renderRecordList();
  }
  function renderRecordList() {
    const recordList = document.getElementById("recordList");
    const filtered = data.expenses.filter((expense) => state.filter === "all" || expense.record_basis === state.filter);
    const groups = groupRecords(filtered);
    if (!groups.length) {
      recordList.innerHTML = `<div class="rr-empty">${icon("info")} ไม่พบรายการในตัวกรองนี้</div>`;
      return;
    }
    recordList.innerHTML = groups.map((group) => `
      <section class="rr-day-group">
        <div class="rr-day-head"><div><div class="rr-day-kicker">${icon("calendar")}${escapeHtml(group.title)}</div><h2>${escapeHtml(formatThaiDate(group.date))}</h2></div><div class="rr-day-total"><strong class="num">${formatSatang(group.total)} บาท</strong><small>${group.expenses.length} รายการในวันนี้</small></div></div>
        ${group.expenses.map(recordRow).join("")}
      </section>`).join("");
  }
  function openLightbox(expenseId, index) {
    const expense = data.expenses.find((item) => item.id === expenseId);
    if (!expense || !expense.attachments || !expense.attachments[index]) return;
    state.lightbox = { expenseId, index };
    document.getElementById("rlOverlay").hidden = false;
    document.documentElement.classList.add("rl-open");
    renderLightbox();
  }
  function closeLightbox() {
    state.lightbox = null;
    const overlay = document.getElementById("rlOverlay");
    if (overlay) overlay.hidden = true;
    document.documentElement.classList.remove("rl-open");
  }
  function renderLightbox() {
    const { expenseId, index } = state.lightbox;
    const expense = data.expenses.find((item) => item.id === expenseId);
    const attachment = expense.attachments[index];
    const card = document.getElementById("rlCard");
    card.innerHTML = `
      <div class="rl-top"><div><strong>${escapeHtml(KIND_LONG[attachment.kind] || "หลักฐาน")}</strong><small>${escapeHtml(attachment.original_filename)}</small></div><button class="rl-close" type="button" data-lb-action="close" aria-label="ปิด">${icon("x")}</button></div>
      <div class="rl-image-wrap"><img class="rl-image" src="${escapeHtml(attachment.url)}" alt="${escapeHtml(attachment.original_filename)}"></div>
      <div class="rl-info"><h3>${escapeHtml(expense.item)}</h3><div class="rl-meta"><span class="rl-sum num">${formatSatang(expense.amount_satang)} บาท</span><span>${escapeHtml(expense.payer_name)}</span><span>${escapeHtml(formatThaiDate(expense.expense_date))}</span><span>${escapeHtml(expense.category_name)}</span></div></div>
      <div class="rl-controls"><span class="rl-count">หลักฐาน ${index + 1} จาก ${expense.attachments.length} รูป</span><div class="rl-btns"><button class="rl-btn" type="button" data-lb-action="prev" ${index === 0 ? "disabled" : ""}>${icon("arrowLeft")}ก่อนหน้า</button><button class="rl-btn" type="button" data-lb-action="next" ${index === expense.attachments.length - 1 ? "disabled" : ""}>ถัดไป${icon("chevronRight")}</button></div></div>`;
  }

  // ---------- report ----------
  function evidenceReport(expense) {
    const counts = {};
    for (const attachment of expense.attachments || []) counts[attachment.kind] = (counts[attachment.kind] || 0) + 1;
    const parts = Object.entries(counts).map(([kind, count]) => `${KIND_SHORT[kind] || kind}${count > 1 ? ` ${count}` : ""}`);
    if (!parts.length) return expense.record_basis === "verbal" ? "คำบอกเล่า" : "ไม่มีรูปแนบ";
    return parts.join(" · ") + (expense.record_basis === "verbal" ? " · คำบอกเล่า" : "");
  }
  function renderReport() {
    const summary = data.summary;
    const event = summary.event;
    const total = summary.total_satang;
    const toolbar = document.getElementById("reportToolbar");
    toolbar.innerHTML = `<div class="report-toolbar-in"><a class="rt-back" href="index.html">${icon("arrowLeft")}ภาพรวม</a><span class="rt-title">รายงานฉบับเผยแพร่ · เวอร์ชัน ${data.publication.version}</span><button class="rt-print" type="button" id="printReport">${icon("printer")}พิมพ์ / บันทึก PDF</button></div>`;
    toolbar.insertAdjacentHTML("afterend", setSwitcher("report.html", "report-switch"));
    const categories = summary.categories.filter((category) => category.amount_satang > 0 || category.slug !== "other").slice().sort((a, b) => b.amount_satang - a.amount_satang);
    const activeCategories = categories.filter((category) => category.amount_satang > 0);
    const maxCategory = activeCategories.length ? activeCategories[0].amount_satang : 1;
    const payers = summary.payers.slice().sort((a, b) => b.amount_satang - a.amount_satang);
    const days = summary.days.slice().sort((a, b) => a.sequence - b.sequence);
    const bar = activeCategories.map((category) => `<span style="width:${(category.amount_satang * 100 / total).toFixed(3)}%;--c:${categoryColor(category)}"></span>`).join("");
    const key = activeCategories.map((category) => `<span style="--c:${categoryColor(category)}"><i></i>${escapeHtml(shortCategoryName(category))}</span>`).join("");
    const categoryRows = categories.map((category, index) => `
      <tr>
        <td><span class="rp-cat-cell"><i class="rp-dot" style="--c:${categoryColor(category)}"></i>${escapeHtml(category.name)}</span></td>
        <td class="right num">${formatSatang(category.amount_satang)}</td>
        <td class="right num">${category.percentage.toFixed(1)}%</td>
        <td><span class="rp-track"><i style="width:${maxCategory ? (category.amount_satang / maxCategory * 100).toFixed(1) : 0}%;--c:${categoryColor(category)}"></i></span>${index === 0 && category.amount_satang > 0 ? '<span style="font-size:9px;color:#8e7459">มากที่สุด</span>' : ""}</td>
      </tr>`).join("");
    const payerRows = payers.map((payer) => `<tr><td>${escapeHtml(payer.name)}</td><td class="right num">${formatSatang(payer.amount_satang)}</td><td class="right num">${payer.percentage.toFixed(1)}%</td></tr>`).join("");
    const dayRows = days.map((day) => `<tr><td>${escapeHtml(day.title)} · ${escapeHtml(formatThaiDate(day.service_date))}</td><td class="center num">${day.expense_count}</td><td class="right num">${formatSatang(day.amount_satang)}</td><td class="right num">${day.percentage.toFixed(1)}%</td></tr>`).join("");

    const groups = new Map();
    for (const day of days) groups.set(day.id, { title: day.title, date: day.service_date, sequence: day.sequence, expenses: [] });
    const noDay = [];
    for (const expense of data.expenses) {
      if (expense.ceremony_day_id && groups.has(expense.ceremony_day_id)) groups.get(expense.ceremony_day_id).expenses.push(expense);
      else noDay.push(expense);
    }
    const detailGroups = [...groups.values()].filter((group) => group.expenses.length).sort((a, b) => a.sequence - b.sequence);
    if (noDay.length) detailGroups.push({ title: "ไม่ระบุช่วงงาน", date: "", sequence: 999, expenses: noDay });
    const detailsHtml = detailGroups.map((group) => {
      group.expenses.sort((a, b) => (a.legacy_seq || a.id) - (b.legacy_seq || b.id));
      const groupTotal = group.expenses.reduce((sum, expense) => sum + expense.amount_satang, 0);
      const rows = group.expenses.map((expense) => {
        const seq = expense.legacy_seq ? String(expense.legacy_seq).padStart(2, "0") : `#${expense.id}`;
        const evidence = evidenceReport(expense);
        return `<tr><td class="center muted num">${seq}</td><td class="item-cell">${escapeHtml(expense.item)}${expense.note ? `<span class="item-note">${escapeHtml(expense.note)}</span>` : ""}</td><td>${escapeHtml(expense.payer_name)}</td><td>${escapeHtml(expense.category_name)}</td><td class="${expense.record_basis === "verbal" ? "evidence-verbal" : "muted"}">${escapeHtml(evidence)}</td><td class="right num-cell num">${formatSatang(expense.amount_satang)}</td></tr>`;
      }).join("");
      return `<div class="rp-detail-group"><div class="rp-detail-group-head"><strong>${escapeHtml(group.title)}${group.date ? ` · ${escapeHtml(formatThaiDate(group.date))}` : ""}</strong><span>${group.expenses.length} รายการ · ${formatSatang(groupTotal)} บาท</span></div><div class="rp-scroll"><table class="rp-table rp-detail-table"><thead><tr><th class="center" style="width:7%">ลำดับ</th><th style="width:36%">รายการ</th><th style="width:11%">ผู้สำรองจ่าย</th><th style="width:16%">ประเภท</th><th style="width:16%">หลักฐาน</th><th class="right" style="width:14%">จำนวนเงิน (บาท)</th></tr></thead><tbody>${rows}<tr class="group-total"><td class="right" colspan="5">รวมช่วงงานนี้</td><td class="right num-cell num">${formatSatang(groupTotal)}</td></tr></tbody></table></div></div>`;
    }).join("");

    document.getElementById("reportPaper").innerHTML = `
      <header class="rp-head"><div class="rp-brand"><span class="rp-avatar"><img src="assets/profile.png" alt="โปรไฟล์"></span><span><span class="rp-brand-name">บัญชีฌาปนกิจ</span><span class="rp-brand-sub">สมุดค่าใช้จ่ายกลางของครอบครัว</span></span></div><div class="rp-head-meta"><b>รายงานสรุปค่าใช้จ่าย · ฉบับเผยแพร่</b>เผยแพร่ล่าสุด ${escapeHtml(formatThaiDateTime(data.publication.published_at))}<br>ชุดข้อมูลเวอร์ชัน ${data.publication.version} · อ่านอย่างเดียว</div></header>
      <div class="rp-title-row"><div><h1>สรุปค่าใช้จ่าย${escapeHtml(event.name)}</h1><p>${escapeHtml(formatThaiDate(event.start_date))}–${escapeHtml(formatThaiDate(event.end_date))}${event.venue ? ` · ${escapeHtml(event.venue)}` : ""} · ${summary.expense_count} รายการ</p></div><div class="rp-title-side"><div class="label">ค่าใช้จ่ายรวมทั้งสิ้น</div><div class="total num">${formatSatang(total)}<small>บาท</small></div></div></div>
      <section class="rp-summary-grid"><div class="rp-summary-copy"><small>ภาพรวมฉบับย่อ</small><strong>มีหลักฐาน/เอกสาร ${summary.evidence.document} รายการ<br>บันทึกจากคำบอกเล่า ${summary.evidence.verbal} รายการ</strong><em>ตัวเลขทุกส่วนคำนวณจากรายการชุดเดียวกัน</em></div><div><div class="rp-bar-top"><span>สัดส่วนตามประเภทค่าใช้จ่าย</span><b>100%</b></div><div class="rp-sharebar" aria-hidden="true">${bar}</div><div class="rp-bar-key">${key}</div></div></section>
      <section class="rp-section"><div class="rp-section-title"><h2>สรุปแยกตามประเภทค่าใช้จ่าย</h2><span>เรียงจากยอดมากไปน้อย</span></div><table class="rp-table"><thead><tr><th style="width:31%">ประเภท</th><th class="right" style="width:18%">จำนวนเงิน (บาท)</th><th class="right" style="width:12%">สัดส่วน</th><th style="width:39%">เทียบสัดส่วน</th></tr></thead><tbody>${categoryRows}<tr class="total-row"><td>รวมทั้งสิ้น</td><td class="right num">${formatSatang(total)}</td><td class="right num">100.0%</td><td></td></tr></tbody></table></section>
      <section class="rp-section"><div class="rp-section-title"><h2>สรุปแยกตามผู้สำรองจ่าย</h2><span>ยอดสำรองจ่ายจริง · ไม่รวมเงินยืมหรือเงินทดรอง</span></div><div class="rp-payer-grid"><table class="rp-table"><thead><tr><th style="width:37%">ผู้สำรองจ่าย</th><th class="right" style="width:31%">จำนวนเงิน (บาท)</th><th class="right" style="width:32%">สัดส่วน</th></tr></thead><tbody>${payerRows}<tr class="total-row"><td>รวมทั้งสิ้น</td><td class="right num">${formatSatang(total)}</td><td class="right num">100.0%</td></tr></tbody></table><div class="rp-note"><b>ขอบเขตของรายงานฉบับนี้</b>เป็นบันทึกและจัดประเภทค่าใช้จ่ายเท่านั้น สลิปโอน 20,000 และ 5,000 บาทจากข้อมูลเดิมไม่ถูกนับรวมในยอดค่าใช้จ่าย และไม่คำนวณยอดตั้งเบิกหรือหักเงินยืม</div></div></section>
      <section class="rp-section"><div class="rp-section-title"><h2>สรุปตามช่วงงาน</h2><span>ตั้งสวดวันที่ 1–5 และวันฌาปนกิจ</span></div><table class="rp-table rp-days-table"><thead><tr><th style="width:42%">ช่วงงาน</th><th class="center" style="width:12%">จำนวนรายการ</th><th class="right" style="width:23%">จำนวนเงิน (บาท)</th><th class="right" style="width:23%">สัดส่วน</th></tr></thead><tbody>${dayRows}<tr class="total-row"><td>รวมทั้งสิ้น</td><td class="center num">${summary.expense_count}</td><td class="right num">${formatSatang(total)}</td><td class="right num">100.0%</td></tr></tbody></table></section>
      <section class="rp-break"><div class="rp-details-head"><div><h2>รายละเอียดรายการทั้งหมด</h2><p>บัญชีแยกประเภทรายวัน · เรียงตามวันงานและลำดับรายการ</p></div><div style="font-size:10px;color:#8e7459;text-align:right">${summary.expense_count} รายการ · ${formatSatang(total)} บาท</div></div>${detailsHtml}</section>
      ${footerNote()}`;
    document.getElementById("printReport").addEventListener("click", () => window.print());
    document.title = `รายงานสรุปค่าใช้จ่าย · ${event.name}`;
  }

  function boot() {
    if (!data || !data.summary || !data.expenses || !data.publication) {
      const host = document.getElementById("readApp") || document.getElementById("reportPaper");
      if (host) host.innerHTML = `<div style="padding:28px;color:#f7ebd7;font:16px 'Leelawadee UI',Tahoma,sans-serif">ไม่พบข้อมูลชุดที่เผยแพร่ กรุณาให้พี่อูเผยแพร่ข้อมูลอีกครั้ง</div>`;
      return;
    }
    mountSprite();
    if (page === "records") renderRecords();
    else if (page === "report") renderReport();
    else renderOverview();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
