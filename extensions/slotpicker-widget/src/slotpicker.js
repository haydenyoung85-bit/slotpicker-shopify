(function () {
  var scriptEl = document.currentScript || document.querySelector('script[src*="slotpicker.js"]');
  var DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var BAG = '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M4 3h8l1 3v1a2 2 0 0 1-1 1.7V13H4V8.7A2 2 0 0 1 3 7V6l1-3zm1.2 1L4.6 6h6.8L10.8 4H5.2zM5 9v3h6V9H5z"/></svg>';
  var TRUCK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M1 4h8v7H1V4zm8 2h2.2L13 8.2V11H9V6zM3.5 12.5A1.2 1.2 0 1 0 3.5 10a1.2 1.2 0 0 0 0 2.5zm8 0A1.2 1.2 0 1 0 11.5 10a1.2 1.2 0 0 0 0 2.5z"/></svg>';

  function qs(r, s) { return r.querySelector(s); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function isoDate(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function parseIso(iso) { var p = String(iso).split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function todayIso() { return isoDate(new Date()); }
  function addDays(iso, n) { var d = parseIso(iso); d.setDate(d.getDate() + n); return isoDate(d); }
  function prettyDate(iso) { var d = parseIso(iso); return DAYS[d.getDay()] + ", " + MONTHS[d.getMonth()] + " " + d.getDate(); }
  function origin() {
    try { return scriptEl && scriptEl.src ? new URL(scriptEl.src).origin : ""; } catch (e) { return ""; }
  }
  function detectShop() {
    if (window.Shopify && Shopify.shop) return Shopify.shop;
    var n = document.querySelector("[data-slotpicker][data-shop]");
    return (n && n.getAttribute("data-shop")) || "";
  }
  function apiBase(root) {
    var v = (root && root.dataset && root.dataset.apiBase) || (window.SlotPickerConfig && SlotPickerConfig.apiBase) || origin();
    return String(v || "").replace(/\/$/, "");
  }
  function ensureCss(base) {
    if (!base || document.querySelector("link[data-slotpicker-css]")) return;
    var l = document.createElement("link");
    l.rel = "stylesheet"; l.href = base + "/widget/slotpicker.css"; l.dataset.slotpickerCss = "true";
    document.head.appendChild(l);
  }
  function readSaved() {
    try { return JSON.parse(localStorage.getItem("slotpicker-selection") || "null"); } catch (e) { return null; }
  }
  async function saveCart(sel) {
    var attributes = {
      "Delivery Method": sel.method === "delivery" ? "Local Delivery" : "Store Pickup",
      "Delivery Date": sel.date, "Delivery Time": sel.time,
      "Pickup Location": sel.locationName || "", "Delivery ZIP": sel.zip || ""
    };
    localStorage.setItem("slotpicker-selection", JSON.stringify(attributes));
    if (window.Shopify) {
      try {
        await fetch("/cart/update.js", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ attributes: attributes }) });
      } catch (e) {}
    }
  }
  function bindGuard(required) {
    if (!required || window.__slotpickerGuardBound) return;
    window.__slotpickerGuardBound = 1;
    document.addEventListener("click", function (e) {
      var t = e.target; if (!(t instanceof Element)) return;
      var b = t.closest('[name="checkout"],button[name="checkout"],a[href="/checkout"],a[href*="/checkout"]');
      if (!b) return;
      var s = readSaved();
      if (s && s["Delivery Date"] && s["Delivery Time"]) return;
      e.preventDefault(); e.stopPropagation();
      var m = document.querySelector("[data-slotpicker] .slotpicker-msg");
      var msg = "Choose a slot before checkout.";
      if (m) { m.textContent = msg; m.className = "slotpicker-msg error"; }
      else alert(msg);
    }, true);
  }

  async function mountRoot(root) {
    if (!(root instanceof HTMLElement) || root.dataset.slotpickerReady === "true") return;
    root.dataset.slotpickerReady = "true";
    var shop = root.dataset.shop || detectShop();
    var base = apiBase(root);
    ensureCss(base);
    var config;
    try {
      var res = await fetch(base + "/api/storefront/config?shop=" + encodeURIComponent(shop));
      if (!res.ok) throw 1;
      config = await res.json();
    } catch (e) {
      root.dataset.slotpickerReady = "false";
        root.innerHTML = '<div class="slotpicker"><p class="slotpicker-msg error">Unable to load times.</p></div>';
      return;
    }
    var ap = config.appearance || {};
    var heading = root.dataset.heading || ap.heading || "Choose pickup or local delivery";
    var accent = root.dataset.accent || ap.accentColor || "#1f6b4a";
    var required = root.dataset.required === "true" || root.dataset.required === "false" ? root.dataset.required === "true" : !!ap.required;
    var zipNeed = config.zipValidation != null ? !!config.zipValidation : !!config.allowedZips;
    var state = {
      method: config.pickupEnabled ? "pickup" : "delivery",
      date: todayIso(), time: "", zip: "", zipOk: !zipNeed,
      locationId: (config.locations && config.locations[0] && config.locations[0].id) || ""
    };

    root.innerHTML = '<div class="slotpicker" style="--sp-accent:' + accent + '"><h3></h3><div class="slotpicker-toggle"></div><div class="slotpicker-fields"></div><div class="slotpicker-slots"></div><div class="slotpicker-summary" hidden></div><div class="slotpicker-msg"></div></div>';
    qs(root, "h3").textContent = heading;
    var toggle = qs(root, ".slotpicker-toggle"), fields = qs(root, ".slotpicker-fields"), slotsEl = qs(root, ".slotpicker-slots"), summary = qs(root, ".slotpicker-summary"), msg = qs(root, ".slotpicker-msg");
    function note(text, kind) { msg.textContent = text || ""; msg.className = "slotpicker-msg" + (kind ? " " + kind : ""); }
    function loc() { return (config.locations || []).filter(function (x) { return x.id === state.locationId; })[0]; }
    function paintSummary() {
      if (!state.time) { summary.hidden = true; summary.innerHTML = ""; return; }
      var label = state.method === "delivery" ? (ap.deliveryLabel || "Local Delivery") : (ap.pickupLabel || "Store Pickup");
      summary.hidden = false;
      summary.innerHTML = "<i>✓</i><span>" + label + " · " + prettyDate(state.date) + " · " + (state.label || state.time) + "</span>";
    }
    async function persist() {
      if (!state.date || !state.time) return;
      if (state.method === "delivery" && zipNeed && !state.zipOk) {
        note(state.zip ? "ZIP is outside the delivery area." : "Enter a valid delivery ZIP.", "error");
        return;
      }
      var location = loc();
      await saveCart({ method: state.method, date: state.date, time: state.time, locationName: state.method === "pickup" ? (location && location.name) || "" : "", zip: state.method === "delivery" ? state.zip : "" });
      paintSummary();
      note("Saved to cart.", "success");
    }
    function renderToggle() {
      toggle.innerHTML = "";
      function add(method, label, icon) {
        var b = document.createElement("button");
        b.type = "button"; b.innerHTML = icon + "<span>" + label + "</span>";
        b.className = state.method === method ? "is-active" : "";
        b.onclick = function () { if (state.method !== method) { state.method = method; state.time = ""; render(); } };
        toggle.appendChild(b);
      }
      if (config.pickupEnabled) add("pickup", ap.pickupLabel || "Store Pickup", BAG);
      if (config.deliveryEnabled) add("delivery", ap.deliveryLabel || "Local Delivery", TRUCK);
      toggle.style.gridTemplateColumns = toggle.children.length > 1 ? "1fr 1fr" : "1fr";
    }
    function renderFields() {
      var maxDate = addDays(todayIso(), config.maxAdvanceDays || 14), html = "";
      if (state.method === "pickup" && config.locations && config.locations.length > 1)
        html += '<label class="slotpicker-label">' + (ap.locationLabel || "Pickup location") + '</label><select data-field="location"></select>';
      if (state.method === "delivery")
        html += '<label class="slotpicker-label">' + (ap.zipLabel || "Delivery ZIP code") + '</label><input data-field="zip" inputmode="numeric" placeholder="74501" value="' + String(state.zip).replace(/"/g, "") + '" />';
      html += '<div class="slotpicker-label">' + (ap.dateLabel || "Date") + '</div><div class="slotpicker-dates"></div>';
      html += '<div class="slotpicker-more-wrap"><button type="button" class="slotpicker-more">More dates</button><input class="slotpicker-native" data-field="date" type="date" min="' + todayIso() + '" max="' + maxDate + '" value="' + state.date + '"></div>';
      var location = loc();
      if (state.method === "pickup" && location && location.address) html += '<p class="slotpicker-note">Pickup at ' + location.address + "</p>";
      else if (state.method === "delivery" && state.zip && state.zipOk) html += '<p class="slotpicker-note">Delivering to ' + state.zip + "</p>";
      fields.innerHTML = html;
      var strip = qs(fields, ".slotpicker-dates"), start = todayIso();
      for (var i = 0; i < 7; i++) {
        var iso = addDays(start, i); if (iso > maxDate) break;
        var d = parseIso(iso), chip = document.createElement("button");
        chip.type = "button";
        chip.innerHTML = "<span>" + (i === 0 ? "Today" : DAYS[d.getDay()]) + "</span><strong>" + (i === 0 ? DAYS[d.getDay()] + " " + d.getDate() : MONTHS[d.getMonth()] + " " + d.getDate()) + "</strong>";
        chip.className = state.date === iso ? "is-active" : "";
        chip.onclick = (function (v) { return function () { state.date = v; state.time = ""; render(); }; })(iso);
        strip.appendChild(chip);
      }
      var sel = qs(fields, '[data-field="location"]');
      if (sel) {
        (config.locations || []).forEach(function (item) {
          var o = document.createElement("option"); o.value = item.id; o.textContent = item.name; if (item.id === state.locationId) o.selected = true; sel.appendChild(o);
        });
        sel.onchange = function () { state.locationId = sel.value; state.time = ""; render(); };
      }
      var zip = qs(fields, '[data-field="zip"]');
      if (zip) zip.oninput = function () { state.zip = zip.value; state.time = ""; state.zipOk = !zipNeed; loadSlots(); };
      var dateInput = qs(fields, '[data-field="date"]'), more = qs(fields, ".slotpicker-more");
      more.className = "slotpicker-more" + (state.date > addDays(todayIso(), 6) ? " is-active" : "");
      more.onclick = function () { dateInput.showPicker ? dateInput.showPicker() : dateInput.click(); };
      dateInput.onchange = function () { state.date = dateInput.value; state.time = ""; render(); };
    }
    async function loadSlots() {
      slotsEl.innerHTML = ""; paintSummary();
      if (state.method === "delivery" && zipNeed && !state.zip) { note("Enter a delivery ZIP."); return; }
      try {
        var params = new URLSearchParams({ shop: shop, method: state.method, date: state.date });
        if (state.locationId) params.set("locationId", state.locationId);
        if (state.zip) params.set("zip", state.zip);
        var response = await fetch(base + "/api/storefront/slots?" + params);
        var data = await response.json();
        if (state.method === "delivery" && zipNeed && data.reason && /zip/i.test(data.reason)) {
          state.zipOk = false; note(data.reason, "error");
        } else if (data.reason) note(data.reason, "error");
        else if (state.time) note("Saved to cart.", "success");
        else if (state.method === "delivery" && zipNeed && state.zip) { state.zipOk = true; note(""); }
        else note("");
        (data.slots || []).forEach(function (slot) {
          var b = document.createElement("button");
          b.type = "button"; b.disabled = slot.full;
          b.textContent = slot.full ? slot.label + " · Full" : slot.label;
          b.className = (state.time === slot.time ? "is-active " : "") + (slot.full ? "is-full" : "");
          b.onclick = function () { state.time = slot.time; state.label = slot.label; persist(); loadSlots(); };
          slotsEl.appendChild(b);
        });
        paintSummary();
      } catch (e) { note("Unable to load times.", "error"); }
    }
    function render() { renderToggle(); renderFields(); loadSlots(); }
    bindGuard(required);
    render();
  }

  function isCart() {
    var path = (location.pathname || "").replace(/\/$/, "");
    if (path === "/cart" || path.indexOf("/cart") !== -1) return true;
    return !!document.querySelector('form[action="/cart"],cart-drawer,#CartDrawer,#main-cart-footer,.cart-drawer');
  }
  function points() {
    var sels = ["#main-cart-footer",".cart__footer","cart-drawer .drawer__footer","#CartDrawer .drawer__footer",".cart-drawer .drawer__footer","#CartDrawer-Form",'form[action="/cart"]'];
    var out = [];
    sels.forEach(function (s) { document.querySelectorAll(s).forEach(function (n) { if (out.indexOf(n) < 0) out.push(n); }); });
    return out;
  }
  function inject(point) {
    if (!(point instanceof HTMLElement) || point.querySelector("[data-slotpicker]")) return;
    var root = document.createElement("div");
    root.setAttribute("data-slotpicker", "");
    root.dataset.shop = detectShop();
    root.dataset.apiBase = apiBase(null);
    var checkout = point.querySelector('[name="checkout"],button[name="checkout"],.cart__checkout-button,#CartDrawer-Checkout');
    if (checkout && checkout.parentNode === point) point.insertBefore(root, checkout);
    else if (checkout && checkout.parentNode) checkout.parentNode.insertBefore(root, checkout);
    else point.insertBefore(root, point.firstChild);
    mountRoot(root);
  }
  function autoInject() {
    if (!isCart()) return;
    if (!detectShop() && !(window.SlotPickerConfig && SlotPickerConfig.shop)) return;
    ensureCss(apiBase(null));
    points().forEach(inject);
  }
  function mount(scope) {
    var rootScope = scope || document;
    (rootScope.querySelectorAll ? rootScope.querySelectorAll("[data-slotpicker]") : []).forEach(mountRoot);
    if (rootScope instanceof HTMLElement && rootScope.matches("[data-slotpicker]")) mountRoot(rootScope);
    autoInject();
  }
  var scheduled = 0;
  function schedule() {
    if (scheduled) return;
    scheduled = 1;
    setTimeout(function () { scheduled = 0; mount(document); }, 50);
  }
  window.SlotPickerWidget = { mount: mount };
  function start() {
    mount(document);
    if (window.MutationObserver) new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
    document.addEventListener("cart:updated", schedule);
    document.addEventListener("cart:refresh", schedule);
    document.addEventListener("shopify:section:load", schedule);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
