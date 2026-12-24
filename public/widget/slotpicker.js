(function () {
  function qs(root, selector) {
    return root.querySelector(selector);
  }

  function todayIso() {
    return new Date().toISOString().slice(0, 10);
  }

  function addDays(iso, days) {
    const date = new Date(iso + "T00:00:00");
    date.setDate(date.getDate() + days);
    return date.toISOString().slice(0, 10);
  }

  async function saveCartAttributes(selection) {
    const payload = {
      attributes: {
        "Delivery Method": selection.method === "delivery" ? "Local Delivery" : "Store Pickup",
        "Delivery Date": selection.date,
        "Delivery Time": selection.time,
        "Pickup Location": selection.locationName || "",
        "Delivery ZIP": selection.zip || "",
      },
    };

    const onShopifyCart = typeof window.Shopify !== "undefined";
    if (onShopifyCart) {
      try {
        const response = await fetch("/cart/update.js", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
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
        const target = event.target;
        if (!(target instanceof Element)) return;
        const button = target.closest('[name="checkout"], button[name="checkout"], a[href="/checkout"]');
        if (!button) return;
        const saved = currentSelection();
        if (saved && saved["Delivery Date"] && saved["Delivery Time"]) return;
        event.preventDefault();
        event.stopPropagation();
        const widget = document.querySelector("[data-slotpicker] .slotpicker-msg");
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

    const shop = root.dataset.shop || "";
    const apiBase = (root.dataset.apiBase || "").replace(/\/$/, "");
    const headingOverride = root.dataset.heading;
    const accentOverride = root.dataset.accent;
    const requiredOverride = root.dataset.required;

    const configResponse = await fetch(
      apiBase + "/api/storefront/config?shop=" + encodeURIComponent(shop),
    );
    const config = await configResponse.json();
    const appearance = config.appearance || {};
    const heading = headingOverride || appearance.heading || "Choose pickup or local delivery";
    const accent = accentOverride || appearance.accentColor || "#008060";
    const required =
      requiredOverride === "true" || requiredOverride === "false"
        ? requiredOverride === "true"
        : Boolean(appearance.required);

    const state = {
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

    const toggle = qs(root, ".slotpicker-toggle");
    const fields = qs(root, ".slotpicker-fields");
    const slotsEl = qs(root, ".slotpicker-slots");
    const msg = qs(root, ".slotpicker-msg");
    const saveBtn = qs(root, ".slotpicker-save");

    function setMessage(text, kind) {
      msg.textContent = text || "";
      msg.className = "slotpicker-msg" + (kind ? " " + kind : "");
    }

    function renderToggle() {
      toggle.innerHTML = "";
      if (config.pickupEnabled) {
        const button = document.createElement("button");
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
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = appearance.deliveryLabel || "Local Delivery";
        button.className = state.method === "delivery" ? "is-active" : "";
        button.onclick = function () {
          state.method = "delivery";
          state.time = "";
          render();
        };
        toggle.appendChild(button);
      }
    }

    function renderFields() {
      const maxDate = addDays(todayIso(), config.maxAdvanceDays || 14);
      let html = "";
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

      const locationSelect = qs(fields, '[data-field="location"]');
      if (locationSelect) {
        (config.locations || []).forEach(function (location) {
          const option = document.createElement("option");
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

      const zipInput = qs(fields, '[data-field="zip"]');
      if (zipInput) {
        zipInput.oninput = function () {
          state.zip = zipInput.value;
          state.time = "";
          loadSlots();
        };
      }

      const dateInput = qs(fields, '[data-field="date"]');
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

      const params = new URLSearchParams({
        shop: shop,
        method: state.method,
        date: state.date,
      });
      if (state.locationId) params.set("locationId", state.locationId);
      if (state.zip) params.set("zip", state.zip);

      const response = await fetch(apiBase + "/api/storefront/slots?" + params.toString());
      const data = await response.json();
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
        const button = document.createElement("button");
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
      const location = (config.locations || []).find(function (item) {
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
    render();
  }

  function mount(scope) {
    const rootScope = scope || document;
    const nodes = rootScope.querySelectorAll
      ? rootScope.querySelectorAll("[data-slotpicker]")
      : [];
    nodes.forEach(function (node) {
      mountRoot(node);
    });
    if (rootScope instanceof HTMLElement && rootScope.matches("[data-slotpicker]")) {
      mountRoot(rootScope);
    }
  }

  window.SlotPickerWidget = { mount: mount };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      mount(document);
    });
  } else {
    mount(document);
  }
})();
