import { jointMass, marginal, omitted, members } from "./engine.mjs";
const $ = (id) => document.getElementById(id),
  labels = {
    native: "Native set",
    joint_prefix: "Joint-mass repair",
    union_bound: "Union bound",
    optimal: "Exhaustive control",
  },
  families = ["Independent LD", "AR correlation", "Block correlation"];
let index,
  data,
  currentId,
  mask = 0,
  method = "native",
  history = [],
  filterBelow = true,
  sequence = 0,
  failedId;
const cache = new Map();
const pct = (v) =>
  (100 * v).toLocaleString(undefined, { maximumFractionDigits: 3 }) + "%";
function renderCases() {
  const query = $("search").value.trim().toLowerCase();
  const rows = index.loci.filter(
    (r) =>
      (!filterBelow || r.native_mass < 0.95 - 1e-9) &&
      `${r.id + 1} ${families[r.family]} ${r.signals} signals`
        .toLowerCase()
        .includes(query),
  );
  $("case-count").textContent = `${rows.length} of 144 saved cases`;
  $("case-list").replaceChildren(
    ...rows.map((r) => {
      const b = document.createElement("button");
      b.className = "case-button";
      b.dataset.case = String(r.id);
      b.setAttribute("aria-pressed", String(currentId === r.id));
      const title = document.createElement("strong");
      title.textContent = `Case ${r.id + 1} · ${families[r.family]}`;
      const details = document.createElement("span");
      details.textContent = `${r.signals} signal${r.signals === 1 ? "" : "s"} · native mass ${pct(r.native_mass)}`;
      b.append(title, details);
      b.onclick = () => choose(r.id);
      return b;
    }),
  );
}
async function choose(id) {
  const own = ++sequence;
  currentId = id;
  failedId = id;
  $("app").hidden = true;
  $("error").hidden = true;
  $("load-status").textContent =
    `Loading complete evidence for case ${id + 1}…`;
  try {
    if (!cache.has(id)) {
      const meta = index.loci.find((r) => r.id === id),
        r = await fetch(meta.file);
      if (!r.ok) throw Error(r.status);
      const text = await r.text(),
        digest = [
          ...new Uint8Array(
            await crypto.subtle.digest(
              "SHA-256",
              new TextEncoder().encode(text),
            ),
          ),
        ]
          .map((x) => x.toString(16).padStart(2, "0"))
          .join("");
      if (digest !== meta.sha256) throw Error("Integrity mismatch");
      const value = JSON.parse(text);
      if (value.input.id !== id || value.record.masks.length !== 93)
        throw Error("Incomplete case");
      cache.set(id, value);
    }
    if (own !== sequence) return;
    data = cache.get(id);
    history = [];
    method = "native";
    mask = data.record.arms.native.mask;
    renderCases();
    render();
    $("app").hidden = false;
    $("load-status").textContent =
      `Complete saved evidence loaded for case ${id + 1}.`;
  } catch {
    if (own === sequence) {
      data = undefined;
      $("error").hidden = false;
      $("load-status").textContent =
        "Case unavailable. No calculation or export shown.";
    }
  }
}
function render(focusId) {
  if (!data) return;
  const { input: r, record: c } = data,
    model = $("model").value,
    mass = jointMass(c, mask, model),
    pips = Array.from({ length: 8 }, (_, i) => marginal(c, i, model)),
    sum = pips.reduce((a, b) => a + b, 0);
  $("case-id").textContent = `Saved case ${r.id + 1} / 144`;
  $("case-heading").textContent =
    `${families[r.ld_family]} · ${r.signal_count} authored signal${r.signal_count === 1 ? "" : "s"}`;
  $("case-meta").textContent =
    `Sample sizes ${r.sample_sizes.map((n) => n.toLocaleString()).join(" / ")} · heterogeneity ${r.tau} · fixed seed ${r.seed}`;
  $("mass").textContent = pct(mass);
  $("mass-status").textContent =
    mass >= 0.95 - 1e-9
      ? "Threshold met in this finite model."
      : "Below the requested 95% joint mass.";
  $("mass-bar").style.width = `${100 * Math.min(1, Math.max(0, mass))}%`;
  $("set-size").textContent =
    `${members(mask).length} / 8 variants included · ${labels[method] || "Manual set"}`;
  document
    .querySelectorAll("[data-method]")
    .forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.method === method)),
    );
  $("undo").disabled = history.length === 0;
  $("variants").replaceChildren(
    ...pips.map((pip, i) => {
      const tr = document.createElement("tr"),
        select = document.createElement("td"),
        label = document.createElement("label"),
        checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.id = `variant-${i}`;
      checkbox.checked = !!(mask & (1 << i));
      checkbox.setAttribute("aria-label", `Include variant ${i + 1}`);
      checkbox.onchange = () => {
        history.push({ mask, method });
        mask ^= 1 << i;
        method = "manual";
        render(checkbox.id);
      };
      label.append(checkbox, document.createTextNode(`v${i + 1}`));
      select.append(label);
      tr.append(select);
      for (const value of [
        pct(pip / sum),
        pct(pip),
        r.z[0][i].toFixed(3),
        r.z[1][i].toFixed(3),
      ]) {
        const td = document.createElement("td");
        td.textContent = value;
        tr.append(td);
      }
      return tr;
    }),
  );
  $("quantity-note").textContent =
    `Marginal PIPs sum to ${sum.toFixed(3)}, the expected causal count in this truncated posterior. The normalized weights sum to 1. Neither sum is this set’s joint mass. Saved method sets were chosen under the primary release convention; the alternative view only re-evaluates them.`;
  const excluded = omitted(c, mask, model);
  $("omitted-note").textContent =
    `${excluded.length} configurations are outside the set, with total posterior mass ${pct(Math.max(0, 1 - mass))}. Showing the 12 largest, or all if fewer.`;
  $("omitted").replaceChildren(
    ...excluded.slice(0, 12).map((v) => {
      const tr = document.createElement("tr"),
        one = document.createElement("td"),
        two = document.createElement("td");
      one.textContent =
        members(v.mask)
          .map((i) => `v${i + 1}`)
          .join(", ") || "No causal variant";
      two.textContent = pct(v.mass);
      tr.append(one, two);
      return tr;
    }),
  );
  $("heatmaps").replaceChildren(
    ...r.R.map((matrix, j) => {
      const box = document.createElement("div");
      box.className = "heatmap";
      const title = document.createElement("h4");
      title.textContent = `Study ${j + 1} LD · rows/columns v1…v8`;
      const grid = document.createElement("div");
      grid.className = "heat-grid";
      grid.setAttribute("role", "img");
      grid.setAttribute(
        "aria-label",
        `Study ${j + 1} correlation matrix: ${matrix.map((row) => row.map((v) => v.toFixed(2)).join(", ")).join("; ")}`,
      );
      matrix.flat().forEach((v) => {
        const cell = document.createElement("span");
        cell.className = "heat-cell";
        cell.textContent = v.toFixed(2);
        cell.style.background =
          v > 0.6 ? "#233c4e" : v > 0 ? "#c1d1dd" : "#e7eef2";
        cell.style.color = v > 0.6 ? "#f5f5ee" : "#233c4e";
        cell.setAttribute("aria-hidden", "true");
        grid.append(cell);
      });
      box.append(title, grid);
      return box;
    }),
  );
  $("export-status").textContent = "";
  if (focusId) $(focusId)?.focus();
}
function change(newMask, newMethod) {
  if (!data) return;
  history.push({ mask, method });
  mask = newMask;
  method = newMethod;
  render();
}
function comparison() {
  const rows = index.loci;
  $("comparison-grid").replaceChildren(
    ...Object.entries(labels).map(([key, label]) => {
      const line = document.createElement("div");
      line.className = "method-line";
      const title = document.createElement("p");
      title.textContent = label;
      const grid = document.createElement("div");
      grid.className = "case-marks";
      rows.forEach((r) => {
        const bad = r.arms[key].release_mass < 0.95 - 1e-9,
          b = document.createElement("button");
        b.className = `case-mark${bad ? " bad" : ""}`;
        b.setAttribute(
          "aria-label",
          `${label}, case ${r.id + 1}, mass ${pct(r.arms[key].release_mass)}`,
        );
        b.append(document.createElement("span"));
        b.onclick = () => {
          filterBelow = false;
          $("all").setAttribute("aria-pressed", "true");
          $("below").setAttribute("aria-pressed", "false");
          $("search").value = "";
          choose(r.id).then(() =>
            $("desk").scrollIntoView({
              behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                ? "instant"
                : "smooth",
            }),
          );
        };
        grid.append(b);
      });
      line.append(title, grid);
      return line;
    }),
  );
  $("totals").innerHTML = Object.entries(labels)
    .map(
      ([key, label]) =>
        `<tr><th scope="row">${label}</th><td>${rows.filter((r) => r.arms[key].release_mass < 0.95 - 1e-9).length}</td><td>${rows.reduce((n, r) => n + r.arms[key].size, 0)}</td></tr>`,
    )
    .join("");
}
async function load() {
  try {
    $("error").hidden = true;
    const r = await fetch("index.json");
    if (!r.ok) throw Error(r.status);
    const value = await r.json();
    if (value.loci.length !== 144 || value.summary.native_below_target !== 16)
      throw Error("Incomplete index");
    index = value;
    comparison();
    await choose(index.loci.find((r) => r.native_mass < 0.95 - 1e-9).id);
  } catch {
    $("app").hidden = true;
    $("error").hidden = false;
    $("load-status").textContent = "Evidence index unavailable.";
  }
}
$("retry").onclick = () => (index ? choose(failedId) : load());
$("search").oninput = renderCases;
for (const [id, value] of [
  ["below", true],
  ["all", false],
])
  $(id).onclick = () => {
    filterBelow = value;
    $("below").setAttribute("aria-pressed", String(value));
    $("all").setAttribute("aria-pressed", String(!value));
    renderCases();
  };
$("model").onchange = () => render();
document
  .querySelectorAll("[data-method]")
  .forEach(
    (b) =>
      (b.onclick = () =>
        change(data.record.arms[b.dataset.method].mask, b.dataset.method)),
  );
$("select-all").onclick = () => change(255, "manual");
$("clear").onclick = () => change(0, "manual");
$("undo").onclick = () => {
  if (!history.length) return;
  const old = history.pop();
  mask = old.mask;
  method = old.method;
  render();
};
$("theme").onclick = () => {
  document.body.classList.toggle("dark");
  $("theme").textContent = document.body.classList.contains("dark")
    ? "Light"
    : "Dark";
};
$("export").onclick = () => {
  if (!data) return;
  const model = $("model").value,
    out = {
      application: "Locus Ledger",
      source_revision: index.source_revision,
      scope:
        "Authored finite-model certificate; not biological or clinical validity",
      case: data.input,
      posterior_convention: model,
      method,
      set_mask: mask,
      included_variants: members(mask).map((i) => i + 1),
      joint_mass: jointMass(data.record, mask, model),
      target: 0.95,
      configuration_masks: data.record.masks,
      configuration_posterior: data.record[model + "_posterior"],
      omitted_configurations: omitted(data.record, mask, model),
    };
  const url = URL.createObjectURL(
      new Blob([JSON.stringify(out, null, 2) + "\n"], {
        type: "application/json",
      }),
    ),
    a = document.createElement("a");
  a.href = url;
  a.download = `locus-ledger-case-${data.input.id + 1}-${model}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  $("export-status").textContent = "Calculation downloaded.";
};
load();
