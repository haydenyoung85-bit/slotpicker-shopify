(function () {
  var scriptEl =
    document.currentScript ||
    document.querySelector('script[src*="slotpicker.js"]');

  function qs(root, selector) {
    return root.querySelector(selector);
  }

  function todayIso() {
    return new Date().toISOString().slice(0, 10);
  }

  function addDays(iso, days) {
    var date = new Date(iso + "T00:00:00");
    date.setDate(date.getDate() + days);
    return date.toISOString().slice(0, 10);
  }

  function scriptOrigin() {
    if (scriptEl && scriptEl.src) {
      try {
        return new URL(scriptEl.src).origin;
      } catch {
        return "";
      }
    }
    return "";
  }

  function detectShop() {
    if (window.Shopify && window.Shopify.shop) return window.Shopify.shop;
    var node = document.querySelector("[data-slotpicker][data-shop]");
    if (node && node.getAttribute("data-shop")) return node.getAttribute("data-shop");
    return "";
  }

  function detectApiBase(root) {
    var fromRoot = root && root.dataset ? root.dataset.apiBase : "";
    if (fromRoot) return fromRoot.replace(/\/$/, "");
    if (window.SlotPickerConfig && window.SlotPickerConfig.apiBase) {
      return String(window.SlotPickerConfig.apiBase).replace(/\/$/, "");
    }
    return scriptOrigin();
  }

  function ensureCss(apiBase) {
    if (!apiBase || document.querySelector("link[data-slotpicker-css]")) return;
    var link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = apiBase + "/widget/slotpicker.css";
    link.dataset.slotpickerCss = "true";
    document.head.appendChild(link);
  }

  async function saveCartAttributes(selection) {
    var payload = {
      attributes: {
        "Delivery Method": selection.method === "delivery" ? "Local Delivery" : "Store Pickup",
        "Delivery Date": selection.date,
        "Delivery Time": selection.time,
        "Pickup Location": selection.locationName || "",
        "Delivery ZIP": selection.zip || "",
      },
    };

    var onShopifyCart = typeof window.Shopify !== "undefined";
    if (onShopifyCart) {
      try {
        var response = await fetch("/cart/update.js", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload),
        });
        if (response.ok) return true;
      } catch {
        // Fall through to local demo storage.
      }
    }

    localStorage.setItem("slotpicker-selection", JSON.stringify(payload.attributes));
    return true;
  }

  function currentSelection() {
    try {
      return JSON.parse(localStorage.getItem("slotpicker-selection") || "null");
    } catch {
      return null;
    }
  }

  function bindCheckoutGuard(required) {
    if (!required || window.__slotpickerGuardBound) return;
    window.__slotpickerGuardBound = true;
    document.addEventListener(
      "click",
      function (event) {
        var target = event.target;
        if (!(target instanceof Element)) return;
        var button = target.closest(
          '[name="checkout"], button[name="checkout"], a[href="/checkout"], a[href*="/checkout"]',
        );
        if (!button) return;
        var saved = currentSelection();
        if (saved && saved["Delivery Date"] && saved["Delivery Time"]) return;
        event.preventDefault();
        event.stopPropagation();
        var widget = document.querySelector("[data-slotpicker] .slotpicker-msg");
        if (widget) {
          widget.textContent = "Please choose a pickup or delivery slot before checkout.";
          widget.className = "slotpicker-msg error";
        } else {
          alert("Please choose a pickup or delivery slot before checkout.");
        }
      },
      true,
    );
  }

  async function mountRoot(root) {
    if (!(root instanceof HTMLElement) || root.dataset.slotpickerReady === "true") return;
    root.dataset.slotpickerReady = "true";

    var shop = root.dataset.shop || detectShop();
    var apiBase = detectApiBase(root);
    ensureCss(apiBase);
    var headingOverride = root.dataset.heading;
    var accentOverride = root.dataset.accent;
    var requiredOverride = root.dataset.required;

    try {
      var configResponse = await fetch(
        apiBase + "/api/storefront/config?shop=" + encodeURIComponent(shop),
      );
      if (!configResponse.ok) throw new Error("config");
      var config = await configResponse.json();
    } catch {
      root.dataset.slotpickerReady = "false";
      root.innerHTML =
        '<div class="slotpicker"><p class="slotpicker-msg error">Unable to load pickup and delivery times.</p></div>';
      return;
    }

    var appearance = config.appearance || {};
    var heading = headingOverride || appearance.heading || "Choose pickup or local delivery";
    var accent = accentOverride || appearance.accentColor || "#008060";
    var required =
      requiredOverride === "true" || requiredOverride === "false"
        ? requiredOverride === "true"
        : Boolean(appearance.required);

    var state = {
      method: config.pickupEnabled ? "pickup" : "delivery",
      date: todayIso(),
      time: "",
      locationId: (config.locations && config.locations[0] && config.locations[0].id) || "",
      zip: "",
      zipOk: false,
    };

    root.innerHTML =
      '<div class="slotpicker" style="--sp-accent:' +
      accent +
      '">' +
      "<h3>" +
      heading +
      "</h3>" +
      '<div class="slotpicker-toggle"></div>' +
      '<div class="slotpicker-fields"></div>' +
      '<div class="slotpicker-slots"></div>' +
      '<div class="slotpicker-msg"></div>' +
      '<button type="button" class="slotpicker-save">Save selection</button>' +
      "</div>";

    var toggle = qs(root, ".slotpicker-toggle");
    var fields = qs(root, ".slotpicker-fields");
    var slotsEl = qs(root, ".slotpicker-slots");
    var msg = qs(root, ".slotpicker-msg");
    var saveBtn = qs(root, ".slotpicker-save");

    function setMessage(text, kind) {
      msg.textContent = text || "";
      msg.className = "slotpicker-msg" + (kind ? " " + kind : "");
    }

    function renderToggle() {
      toggle.innerHTML = "";
      if (config.pickupEnabled) {
        var button = document.createElement("button");
        button.type = "button";
        button.textContent = appearance.pickupLabel || "Store Pickup";
        button.className = state.method === "pickup" ? "is-active" : "";
        button.onclick = function () {
          state.method = "pickup";
          state.time = "";
          render();
        };
        toggle.appendChild(button);
      }
      if (config.deliveryEnabled) {
        var deliveryButton = document.createElement("button");
        deliveryButton.type = "button";
        deliveryButton.textContent = appearance.deliveryLabel || "Local Delivery";
        deliveryButton.className = state.method === "delivery" ? "is-active" : "";
        deliveryButton.onclick = function () {
          state.method = "delivery";
          state.time = "";
          render();
        };
        toggle.appendChild(deliveryButton);
      }
    }

    function renderFields() {
      var maxDate = addDays(todayIso(), config.maxAdvanceDays || 14);
      var html = "";
      if (state.method === "pickup" && config.locations && config.locations.length > 1) {
        html +=
          "<label>" +
          (appearance.locationLabel || "Pickup location") +
          '</label><select data-field="location"></select>';
      }
      if (state.method === "delivery") {
        html +=
          "<label>" +
          (appearance.zipLabel || "Delivery ZIP code") +
          '</label><input data-field="zip" inputmode="numeric" placeholder="74501" value="' +
          state.zip +
          '" />';
      }
      html +=
        "<label>" +
        (appearance.dateLabel || "Date") +
        '</label><input data-field="date" type="date" min="' +
        todayIso() +
        '" max="' +
        maxDate +
        '" value="' +
        state.date +
        '" />';
      fields.innerHTML = html;

      var locationSelect = qs(fields, '[data-field="location"]');
      if (locationSelect) {
        (config.locations || []).forEach(function (location) {
          var option = document.createElement("option");
          option.value = location.id;
          option.textContent = location.name;
          if (location.id === state.locationId) option.selected = true;
          locationSelect.appendChild(option);
        });
        locationSelect.onchange = function () {
          state.locationId = locationSelect.value;
          state.time = "";
          loadSlots();
        };
      }

      var zipInput = qs(fields, '[data-field="zip"]');
      if (zipInput) {
        zipInput.oninput = function () {
          state.zip = zipInput.value;
          state.time = "";
          loadSlots();
        };
      }

      var dateInput = qs(fields, '[data-field="date"]');
      dateInput.onchange = function () {
        state.date = dateInput.value;
        state.time = "";
        loadSlots();
      };
    }

    async function loadSlots() {
      slotsEl.innerHTML = "";
      if (state.method === "delivery" && config.zipValidation && !state.zip) {
        setMessage("Enter a delivery ZIP code to see available times.", "");
        return;
      }

      var params = new URLSearchParams({
        shop: shop,
        method: state.method,
        date: state.date,
      });
      if (state.locationId) params.set("locationId", state.locationId);
      if (state.zip) params.set("zip", state.zip);

      try {
        var response = await fetch(apiBase + "/api/storefront/slots?" + params.toString());
        var data = await response.json();
        if (state.method === "delivery" && config.zipValidation) {
          if (data.reason && /zip/i.test(data.reason)) {
            state.zipOk = false;
            setMessage(data.reason, "error");
          } else if (state.zip) {
            state.zipOk = true;
            setMessage("This ZIP code is in the delivery area.", "success");
          }
        } else if (data.reason) {
          setMessage(data.reason, "error");
        } else {
          setMessage("", "");
        }

        (data.slots || []).forEach(function (slot) {
          var button = document.createElement("button");
          button.type = "button";
          button.disabled = slot.full;
          button.textContent = slot.full ? slot.label + " · Full" : slot.label;
          button.className = state.time === slot.time ? "is-active" : "";
          button.onclick = function () {
            state.time = slot.time;
            loadSlots();
          };
          slotsEl.appendChild(button);
        });
      } catch {
        setMessage("Unable to load available times.", "error");
      }
    }

    async function ensureOpenDate() {
      var maxDays = config.maxAdvanceDays || 14;
      for (var i = 0; i <= maxDays; i += 1) {
        var candidate = addDays(todayIso(), i);
        var params = new URLSearchParams({
          shop: shop,
          method: state.method,
          date: candidate,
        });
        if (state.locationId) params.set("locationId", state.locationId);
        try {
          var response = await fetch(apiBase + "/api/storefront/slots?" + params.toString());
          var data = await response.json();
          if ((data.slots || []).length) {
            state.date = candidate;
            return;
          }
        } catch {
          return;
        }
      }
    }

    function render() {
      renderToggle();
      renderFields();
      loadSlots();
    }

    saveBtn.onclick = async function () {
      if (state.method === "delivery" && config.zipValidation && !state.zipOk) {
        setMessage(
          state.zip
            ? "This ZIP code is outside the local delivery area."
            : "Enter a valid delivery ZIP code.",
          "error",
        );
        return;
      }
      if (!state.date || !state.time) {
        setMessage("Choose a date and time slot first.", "error");
        return;
      }
      var location = (config.locations || []).find(function (item) {
        return item.id === state.locationId;
      });
      await saveCartAttributes({
        method: state.method,
        date: state.date,
        time: state.time,
        locationName: state.method === "pickup" ? (location && location.name) || "" : "",
        zip: state.method === "delivery" ? state.zip : "",
      });
      setMessage("Saved to your cart. You can continue to checkout.", "success");
    };

    bindCheckoutGuard(required);
    ensureOpenDate().then(render);
  }

  function isCartSurface() {
    var path = (window.location.pathname || "").replace(/\/$/, "");
    if (path === "/cart" || path.indexOf("/cart") !== -1) return true;
    return Boolean(
      document.querySelector(
        'form[action="/cart"], form[action$="/cart"], cart-drawer, #CartDrawer, #main-cart-footer, .cart-drawer',
      ),
    );
  }

  function findMountPoints() {
    var selectors = [
      "#main-cart-footer .cart__blocks",
      "#main-cart-footer",
      ".cart__footer .cart__blocks",
      ".cart__footer",
      "cart-drawer .cart-drawer__footer",
      "cart-drawer .drawer__footer",
      "#CartDrawer .drawer__footer",
      "#CartDrawer .cart-drawer__footer",
      ".cart-drawer .drawer__footer",
      "#CartDrawer-Form",
      'form[action="/cart"]',
      'form[action$="/cart"]',
    ];
    var points = [];
    selectors.forEach(function (selector) {
      document.querySelectorAll(selector).forEach(function (node) {
        if (points.indexOf(node) === -1) points.push(node);
      });
    });
    return points;
  }

  function injectRoot(point) {
    if (!(point instanceof HTMLElement)) return;
    if (point.querySelector("[data-slotpicker]")) return;
    var root = document.createElement("div");
    root.setAttribute("data-slotpicker", "");
    root.dataset.shop = detectShop();
    root.dataset.apiBase = detectApiBase(null);
    var checkout = point.querySelector(
      '[name="checkout"], button[name="checkout"], .cart__checkout-button, #CartDrawer-Checkout',
    );
    if (checkout && checkout.parentNode === point) {
      point.insertBefore(root, checkout);
    } else if (checkout && checkout.parentNode) {
      checkout.parentNode.insertBefore(root, checkout);
    } else {
      point.insertBefore(root, point.firstChild);
    }
    mountRoot(root);
  }

  function autoInject() {
    if (!isCartSurface()) return;
    var shop = detectShop();
    if (!shop && !(window.SlotPickerConfig && window.SlotPickerConfig.shop)) return;
    ensureCss(detectApiBase(null));
    findMountPoints().forEach(injectRoot);
  }

  function mount(scope) {
    var rootScope = scope || document;
    var nodes = rootScope.querySelectorAll
      ? rootScope.querySelectorAll("[data-slotpicker]")
      : [];
    nodes.forEach(function (node) {
      mountRoot(node);
    });
    if (rootScope instanceof HTMLElement && rootScope.matches("[data-slotpicker]")) {
      mountRoot(rootScope);
    }
    autoInject();
  }

  var scheduled = false;
  function scheduleMount() {
    if (scheduled) return;
    scheduled = true;
    window.setTimeout(function () {
      scheduled = false;
      mount(document);
    }, 50);
  }

  window.SlotPickerWidget = { mount: mount };

  function start() {
    mount(document);
    if (window.MutationObserver) {
      var observer = new MutationObserver(scheduleMount);
      observer.observe(document.documentElement, { childList: true, subtree: true });
    }
    document.addEventListener("cart:updated", scheduleMount);
    document.addEventListener("cart:refresh", scheduleMount);
    document.addEventListener("shopify:section:load", scheduleMount);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
