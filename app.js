const $ = (q) => document.querySelector(q),
  all = (q) => [...document.querySelectorAll(q)];
let slide = 0,
  en = false;
const pics = all(".frame img");
const choices = all(".choice");
const basket = $("#basket"),
  names = ["Pandan Paradise", "The Bali Mule", "Spicy Mango Margarita"],
  key = "mixologia-cart-v1";
let counts = names.map(() => 0);
try {
  const data = JSON.parse(localStorage.getItem(key));
  if (
    Array.isArray(data) &&
    data.length === names.length &&
    data.every((n) => Number.isInteger(n) && n >= 0 && n <= 9999)
  )
    counts = data;
} catch {}
const picked = () =>
  names.flatMap((name, i) =>
    counts[i]
      ? [
          name +
            " × " +
            counts[i] +
            " " +
            (en ? (counts[i] === 1 ? "glass" : "glasses") : "gelas"),
        ]
      : [],
  );
const total = () => counts.reduce((a, b) => a + b, 0);
function update() {
  choices.forEach((b, i) => {
    b.hidden = counts[i] > 0;
    const step = b.nextElementSibling;
    step.hidden = !b.hidden;
    step.querySelector("input").value = counts[i];
  });
  try {
    localStorage.setItem(key, JSON.stringify(counts));
  } catch {}
  all(".qty").forEach((el) => (el.textContent = total()));
  if ($(".selected")) {
    $(".selected").hidden = !total();
    $("#picks").replaceChildren();
    if (total()) {
      const edit = document.createElement("button");
      edit.type = "button";
      edit.textContent = picked().join(" · ") + (en ? " — Edit" : " — Ubah");
      edit.onclick = openCart;
      $("#picks").append(edit);
    }
  }
  $(".total").textContent = total()
    ? "Total " +
      total() +
      " " +
      (en ? (total() === 1 ? "glass" : "glasses") : "gelas")
    : "";
  $(".cartIcon").setAttribute(
    "aria-label",
    (en ? "Cart" : "Keranjang") + " (" + total() + ")",
  );
  $("#hint").textContent = total()
    ? en
      ? "Prices and availability will be confirmed on WhatsApp."
      : "Harga dan ketersediaan dikonfirmasi melalui WhatsApp."
    : en
      ? "Your cart is empty. Choose a drink to get started."
      : "Keranjang masih kosong. Pilih minuman untuk mulai.";
  $(".proceed").hidden = !total();
  $("output")?.replaceChildren();
}
function draw() {
  $("#items").replaceChildren();
  names.forEach((name, i) => {
    if (!counts[i]) return;
    const row = document.createElement("div");
    row.className = "line";
    row.innerHTML =
      '<div class="thumb pos' +
      i +
      '"></div><h3></h3><div class="flex"><div class="step flex"><button>−</button><input type="number" min="1" max="9999" inputmode="numeric"><button>+</button></div><button class="remove"></button></div>';
    row.querySelector("h3").textContent = name;
    const field = row.querySelector("input"),
      [minus, plus, remove] = row.querySelectorAll("button");
    field.setAttribute(
      "aria-label",
      (en ? "Glasses of " : "Jumlah gelas ") + name,
    );
    minus.setAttribute("aria-label", (en ? "Decrease " : "Kurangi ") + name);
    plus.setAttribute("aria-label", (en ? "Increase " : "Tambah ") + name);
    function set(n) {
      counts[i] = Math.max(1, Math.min(9999, Math.round(n) || 1));
      field.value = counts[i];
      minus.disabled = counts[i] === 1;
      plus.disabled = counts[i] === 9999;
      update();
    }
    minus.onclick = () => set(counts[i] - 1);
    plus.onclick = () => set(counts[i] + 1);
    field.onchange = () => set(Number(field.value));
    field.onkeydown = (e) => {
      if (e.key === "Enter") field.blur();
    };
    remove.textContent = en ? "Remove" : "Hapus";
    remove.onclick = () => {
      counts[i] = 0;
      draw();
      $(".more").focus();
    };
    $("#items").append(row);
    set(counts[i]);
  });
  update();
}
function openCart() {
  draw();
  basket.showModal();
}
choices.forEach((b, i) => {
  const step = b.nextElementSibling,
    field = step.querySelector("input");
  function qty(n) {
    counts[i] = Math.min(9999, Math.max(0, Math.round(n) || 0));
    update();
    if (!counts[i]) b.focus({ preventScroll: true });
  }
  b.onclick = () => {
    qty(1);
    step.lastElementChild.focus({ preventScroll: true });
  };
  step.firstElementChild.onclick = () => qty(counts[i] - 1);
  step.lastElementChild.onclick = () => qty(counts[i] + 1);
  field.onchange = () => qty(Number(field.value));
  field.onkeydown = (e) => {
    if (e.key === "Enter") field.blur();
  };
});
all(".openCart").forEach((b) => (b.onclick = openCart));
$(".close").onclick = () => basket.close();
$(".more").onclick = () => {
  basket.close();
  if (!choices.length) location.href = "menu.html";
  else $("#drinks").scrollIntoView();
};
$(".proceed").onclick = () => {
  basket.close();
  if ($("#plan")) {
    $("#plan").scrollIntoView();
    $("input[name=person]").focus({ preventScroll: true });
  } else location.href = "penawaran.html";
};
const syncDrinks = draw;
draw();
if ($(".zoom")) {
  const dialog = $("dialog");
  $(".zoom").onclick = () => {
    $("dialog img").src = $(".zoom img").src;
    dialog.showModal();
  };
  dialog.onclick = (e) => {
    if (e.target.tagName !== "IMG") dialog.close();
  };
}
if (pics.length) {
  let touch = null;
  $(".gallery").addEventListener(
    "touchstart",
    (e) => {
      touch = e.touches[0];
    },
    { passive: true },
  );
  $(".gallery").addEventListener(
    "touchend",
    (e) => {
      if (!touch) return;
      let dx = e.changedTouches[0].clientX - touch.clientX,
        dy = e.changedTouches[0].clientY - touch.clientY;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.6)
        show(slide + (dx < 0 ? 1 : -1));
      touch = null;
    },
    { passive: true },
  );

  function show(n) {
    slide = (n + 3) % 3;
    pics.forEach((el, i) => (el.hidden = i !== slide));
    all(".dots b").forEach((el, i) =>
      el.classList.toggle("active", i === slide),
    );
    $("#num").textContent = slide + 1 + " / 3";
  }
  show(0);
  all(".controls button").forEach(
    (b, i) => (b.onclick = () => show(slide + (i ? 1 : -1))),
  );
}
const menu = (open) => {
  $("nav").classList.toggle("open", open);
  $(".menu").setAttribute("aria-expanded", open);
};
$(".menu").onclick = () => menu(!$("nav").classList.contains("open"));
document.addEventListener("click", (e) => {
  if (!e.target.closest(".menu")) menu(false);
});
document.onkeydown = (e) => {
  if (e.key === "Escape" && $("nav").classList.contains("open")) {
    menu(false);
    $(".menu").focus();
  }
};
$(".menu").addEventListener("click", () => {
  if ($("nav").classList.contains("open")) $("nav a").focus();
});
document.addEventListener("focusin", (e) => {
  if (!e.target.closest("header")) menu(false);
});
all("[data-en]").forEach((el) => (el.dataset.id = el.textContent));
all(".lang button").forEach(
  (b, i) =>
    (b.onclick = () => {
      en = !!i;
      try {
        localStorage.setItem("mixologia-lang", en ? "en" : "id");
      } catch {}
      document.documentElement.lang = en ? "en" : "id";
      all("[data-en]").forEach(
        (el) => (el.textContent = el.dataset[en ? "en" : "id"]),
      );
      all(".lang button").forEach((el) =>
        el.setAttribute("aria-pressed", el === b),
      );
      if ($("textarea"))
        $("textarea").placeholder = en
          ? "For example, mocktails for 15 guests"
          : "Misalnya, mocktail untuk 15 tamu";
      if ($(".zoom img"))
        $(".zoom img").alt = en
          ? "Bartending tools on a wooden bar"
          : "Perlengkapan bartender di meja bar";
      if ($("#event"))
        $("#event").alt = en
          ? "Bartender at a garden reception"
          : "Bartender di pesta kebun";
      syncDrinks();
      $(".menu").setAttribute(
        "aria-label",
        en ? "Navigation menu" : "Menu navigasi",
      );
    }),
);
function restore() {
  try {
    let values = JSON.parse(localStorage.getItem(key));
    if (
      Array.isArray(values) &&
      values.length === names.length &&
      values.every((n) => Number.isInteger(n) && n >= 0 && n <= 9999)
    )
      counts = values;
    all(".lang button")[
      localStorage.getItem("mixologia-lang") === "en" ? 1 : 0
    ].click();
  } catch {
    draw();
  }
}
restore();
window.addEventListener("pageshow", (e) => {
  if (e.persisted) restore();
});
window.addEventListener("storage", restore);
if ($("form")) {
  if (new URLSearchParams(location.search).get("layanan") === "bartender")
    $("select[name=service]").selectedIndex = 1;
  $("form").addEventListener("input", () => $("output").replaceChildren());
  $("input[type=date]").min = new Date(Date.now() + 8 * 36e5)
    .toISOString()
    .slice(0, 10);
  $("form").onsubmit = (e) => {
    e.preventDefault();
    const msg = [
      en
        ? "Hi Mixologia Bali, could I get a quote?"
        : "Halo Mixologia Bali, boleh minta penawaran untuk acara saya?",
    ];
    all("form > label").forEach((l) => {
      let v = l.lastElementChild.value.trim();
      if (v)
        msg.push(
          l.firstElementChild.textContent
            .trim()
            .replace(/ ?\((opsional|optional)\)/gi, "") +
            ": " +
            v,
        );
    });
    const extras = all("fieldset input:checked").map(
      (el) => el.nextElementSibling.textContent,
    );
    if (extras.length)
      msg.push((en ? "Extras: " : "Tambahan: ") + extras.join(", "));
    if (picked().length)
      msg.push(
        (en ? "Drinks: " : "Minuman: ") + "\n• " + picked().join("\n• "),
      );
    const link = document.createElement("a");
    link.href =
      "https://wa.me/6281337878625?text=" + encodeURIComponent(msg.join("\n"));
    link.textContent = en ? "Open WhatsApp again ↗" : "Buka kembali WhatsApp ↗";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    $("output").replaceChildren(link);
    link.click();
  };
}
const draftKey = "mixologia-event-v1";
const extrasBoxes = all("fieldset input[type=checkbox]");
if ($("#needs")) {
  const syncNeeds = () => {
    const requested = all("#needs input:checked").map((el) => el.value);
    $("#askTools").href =
      "penawaran.html" +
      (requested.length ? "?alat=" + requested.join(",") : "");
  };
  $("#needs").addEventListener("change", syncNeeds);
  syncNeeds();
}
if ($("form")) {
  const form = $("form"),
    fields = all("form [name]");
  function saveDraft() {
    const data = {};
    fields.forEach(
      (el) =>
        (data[el.name] = el.tagName === "SELECT" ? el.selectedIndex : el.value),
    );
    data.extras = extrasBoxes.filter((el) => el.checked).map((el) => el.value);
    try {
      sessionStorage.setItem(draftKey, JSON.stringify(data));
    } catch {}
  }
  function loadDraft() {
    try {
      const data = JSON.parse(sessionStorage.getItem(draftKey));
      if (data) {
        fields.forEach((el) => {
          if (el.tagName === "SELECT") {
            if (el.options[data[el.name]]) el.selectedIndex = data[el.name];
          } else if (typeof data[el.name] === "string")
            el.value = data[el.name];
        });
        extrasBoxes.forEach(
          (el) => (el.checked = data.extras?.includes(el.value)),
        );
      }
    } catch {}
  }
  loadDraft();
  const qs = new URLSearchParams(location.search);
  if (qs.get("layanan") === "bartender")
    form.elements.service.selectedIndex = 1;
  if (qs.get("menu") === "mocktail") extrasBoxes[0].checked = true;
  const requested = qs.get("alat")?.split(",") || [];
  extrasBoxes.forEach((el) => {
    if (
      requested.includes(el.value) ||
      (requested.includes("bar") && el.value === "5")
    )
      el.checked = true;
  });
  if (qs.has("layanan") || qs.has("menu") || qs.has("alat")) saveDraft();
  form.addEventListener("input", saveDraft);
  form.addEventListener("change", saveDraft);
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) loadDraft();
  });
  const clear = document.createElement("button");
  clear.type = "button";
  clear.className = "wide resetDraft";
  clear.textContent = en ? "Clear event details" : "Hapus detail acara";
  all(".lang button").forEach((b) =>
    b.addEventListener(
      "click",
      () =>
        (clear.textContent = en ? "Clear event details" : "Hapus detail acara"),
    ),
  );
  clear.onclick = () => {
    form.reset();
    form.elements.service.selectedIndex = 0;
    extrasBoxes.forEach((el) => (el.checked = false));
    $("output").replaceChildren();
    saveDraft();
  };
  form.append(clear);
}
