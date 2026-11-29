// Sibie's Pizza (Amherst, MA) Menu Configuration
const TAX_RATE = 0.07;

const PIE_TYPES = {
  personal: {
    id: "personal",
    name: 'Personal (10")',
    shape: "circle",
    d: 10,
    base: 10.50,
    t1: 0.75, // estimated proportional scaling for 10"
    t2: 1.50,
    t3: 2.25,
    fourCheeseDelta: 1.75,
    specialty: null,
    slices: 6
  },
  medium: {
    id: "medium",
    name: 'Medium (12")',
    shape: "circle",
    d: 12,
    base: 13.25,
    t1: 1.00,
    t2: 2.00,
    t3: 3.00,
    fourCheeseDelta: 2.25, // 15.50 - 13.25
    specialty: 17.75,
    slices: 6
  },
  large: {
    id: "large",
    name: 'Large (16")',
    shape: "circle",
    d: 16,
    base: 17.00,
    t1: 1.75,
    t2: 3.50,
    t3: 5.25,
    fourCheeseDelta: 3.75, // 20.75 - 17.00
    specialty: 24.45,
    slices: 8
  },
  party: {
    id: "party",
    name: 'Party (16"x24")',
    shape: "rect",
    w: 24,
    h: 16,
    base: 25.25,
    t1: 3.00,
    t2: 5.00,
    t3: 7.00,
    fourCheeseDelta: 4.25, // 29.50 - 25.25
    specialty: 33.95,
    slices: 28
  }
};

const TWO_LARGE_SPECIAL_PRICE = 24.00; // 2x 16" plain cheese only

const TOPPINGS = [
  // Tier 1: Standard
  { id: "pepperoni", name: "Pepperoni", tier: 1 },
  { id: "sausage", name: "Sausage", tier: 1 },
  { id: "hamburger", name: "Hamburger", tier: 1 },
  { id: "bacon", name: "Bacon", tier: 1 },
  { id: "ham", name: "Ham", tier: 1 },
  { id: "chicken", name: "Chicken", tier: 1 },
  { id: "steak", name: "Steak", tier: 1 },
  { id: "onion", name: "Onion", tier: 1 },
  { id: "mushroom", name: "Mushroom", tier: 1 },
  { id: "green_pepper", name: "Green Pepper", tier: 1 },
  { id: "garlic", name: "Fresh Garlic", tier: 1 },
  { id: "roasted_red_pepper", name: "Roasted Red Pepper", tier: 1 },
  { id: "pineapple", name: "Pineapple", tier: 1 },
  { id: "black_olive", name: "Black Olive", tier: 1 },
  { id: "greek_olive", name: "Greek Olive", tier: 1 },
  { id: "tomato", name: "Tomato", tier: 1 },
  { id: "jalapeno", name: "Jalapeño", tier: 1 },
  { id: "sun_dried_tomato", name: "Sun-Dried Tomato", tier: 1 },
  { id: "anchovies", name: "Anchovies", tier: 1 },
  { id: "eggplant", name: "Eggplant", tier: 1 },
  { id: "artichoke", name: "Artichoke", tier: 1 },
  { id: "broccoli", name: "Broccoli", tier: 1 },
  { id: "potato", name: "Potato", tier: 1 },
  { id: "pesto", name: "Pesto", tier: 1 },
  { id: "cheddar", name: "Cheddar", tier: 1 },
  { id: "romano", name: "Romano", tier: 1 },
  // Tier 2: Double (*)
  { id: "bbq_pork", name: "BBQ Pork (*)", tier: 2 },
  // Tier 3: Vegan (**)
  { id: "v_mozz", name: "Vegan Mozz (**)", tier: 3 },
  { id: "v_pep", name: "Vegan Pepperoni (**)", tier: 3 },
  { id: "v_sausage", name: "Vegan Sausage (**)", tier: 3 },
  { id: "v_chickn", name: "Vegan Chick'n (**)", tier: 3 },
  { id: "v_beef", name: "Beefy Crumbles (**)", tier: 3 }
];

// Geometry helpers
function getPieAreas(pie, crustWidth) {
  if (pie.shape === "circle") {
    const r = pie.d / 2;
    const total = Math.PI * r * r;
    const innerR = Math.max(0, r - crustWidth);
    const topping = Math.PI * innerR * innerR;
    return { total, topping };
  } else {
    const total = pie.w * pie.h;
    const topping = Math.max(0, pie.w - 2 * crustWidth) * Math.max(0, pie.h - 2 * crustWidth);
    return { total, topping };
  }
}

function getToppingUnitCost(pie, tier) {
  if (tier === 1) return pie.t1;
  if (tier === 2) return pie.t2;
  return pie.t3;
}

function calcHalfSetCost(pie, group, multiplier) {
  if (!group) return 0;
  let cost = 0;
  if (group.fourCheese) cost += pie.fourCheeseDelta * multiplier;
  for (const tid of group.toppings) {
    const t = TOPPINGS.find((x) => x.id === tid);
    if (t) cost += getToppingUnitCost(pie, t.tier) * multiplier;
  }
  return cost;
}

function sameToppingSignature(g1, g2) {
  if (!g1 && !g2) return true;
  if (!g1 || !g2) return false;
  if (g1.fourCheese !== g2.fourCheese) return false;
  if (g1.toppings.length !== g2.toppings.length) return false;
  const s1 = [...g1.toppings].sort().join(",");
  const s2 = [...g2.toppings].sort().join(",");
  return s1 === s2;
}

function isPlain(g) {
  return !g || (!g.fourCheese && g.toppings.length === 0);
}

function formatGroupLabel(g) {
  if (isPlain(g)) return "Plain Cheese";
  const parts = [];
  if (g.fourCheese) parts.push("Four Cheese");
  g.toppings.forEach((tid) => {
    const t = TOPPINGS.find((x) => x.id === tid);
    if (t) parts.push(t.name);
  });
  return parts.join(", ");
}

// State
let nextGroupId = 1;
let groups = [
  { id: nextGroupId++, people: 2, toppings: ["pepperoni"], fourCheese: false },
  { id: nextGroupId++, people: 2, toppings: ["mushroom", "onion"], fourCheese: false },
  { id: nextGroupId++, people: 1, toppings: [], fourCheese: false }
];

// DOM elements
const targetMetricEl = document.getElementById("targetMetric");
const areaPerPersonEl = document.getElementById("areaPerPerson");
const areaPerPersonValEl = document.getElementById("areaPerPersonVal");
const crustWidthEl = document.getElementById("crustWidth");
const crustWidthValEl = document.getElementById("crustWidthVal");
const halfRuleEl = document.getElementById("halfRule");
const groupsContainer = document.getElementById("groupsContainer");
const addGroupBtn = document.getElementById("addGroupBtn");
const optimizeBtn = document.getElementById("optimizeBtn");
const resultsContainer = document.getElementById("resultsContainer");
const totalPeopleDisplay = document.getElementById("totalPeopleDisplay");
const totalAreaDisplay = document.getElementById("totalAreaDisplay");

function updateSummaryBar() {
  const totalPeople = groups.reduce((s, g) => s + (Number(g.people) || 0), 0);
  const perPerson = Number(areaPerPersonEl.value);
  totalPeopleDisplay.textContent = totalPeople;
  totalAreaDisplay.textContent = (totalPeople * perPerson).toFixed(0);
}

function renderGroups() {
  groupsContainer.innerHTML = "";
  groups.forEach((group, idx) => {
    const card = document.createElement("div");
    card.className = "group-card";

    const top = document.createElement("div");
    top.className = "group-top";
    top.innerHTML = `
      <label>Group ${idx + 1} People:</label>
      <input type="number" min="1" max="50" value="${group.people}" />
      ${groups.length > 1 ? '<button type="button" class="remove-group">Remove</button>' : ""}
    `;

    const peopleInput = top.querySelector("input");
    peopleInput.addEventListener("input", (e) => {
      group.people = Math.max(1, parseInt(e.target.value, 10) || 1);
      updateSummaryBar();
    });

    const removeBtn = top.querySelector(".remove-group");
    if (removeBtn) {
      removeBtn.addEventListener("click", () => {
        groups = groups.filter((g) => g.id !== group.id);
        renderGroups();
      });
    }

    const picker = document.createElement("div");
    picker.className = "topping-picker";
    TOPPINGS.forEach((t) => {
      const chip = document.createElement("span");
      chip.className = "topping-chip" + (group.toppings.includes(t.id) ? " selected" : "");
      chip.textContent = t.name;
      chip.addEventListener("click", () => {
        if (group.toppings.includes(t.id)) {
          group.toppings = group.toppings.filter((id) => id !== t.id);
        } else {
          group.toppings.push(t.id);
        }
        chip.classList.toggle("selected");
      });
      picker.appendChild(chip);
    });

    const fcRow = document.createElement("label");
    fcRow.className = "four-cheese-row";
    fcRow.innerHTML = `<input type="checkbox" ${group.fourCheese ? "checked" : ""} /> Upgrade to Four Cheese`;
    fcRow.querySelector("input").addEventListener("change", (e) => {
      group.fourCheese = e.target.checked;
    });

    card.appendChild(top);
    card.appendChild(picker);
    card.appendChild(fcRow);
    groupsContainer.appendChild(card);
  });

  updateSummaryBar();
}

// Core Combinatorial Optimizer
function evaluateCombination(counts, activeGroups, config) {
  const { metric, crustWidth, halfRule } = config;
  const pies = [];

  // Build individual pie slots
  for (let i = 0; i < counts.party; i++) pies.push({ type: PIE_TYPES.party, special: false });
  for (let i = 0; i < counts.large; i++) pies.push({ type: PIE_TYPES.large, special: false });
  for (let i = 0; i < counts.medium; i++) pies.push({ type: PIE_TYPES.medium, special: false });
  for (let i = 0; i < counts.personal; i++) pies.push({ type: PIE_TYPES.personal, special: false });
  for (let i = 0; i < counts.special * 2; i++) pies.push({ type: PIE_TYPES.large, special: true });

  // Track remaining demand per group
  const toppedDemands = activeGroups
    .filter((g) => !isPlain(g))
    .map((g) => ({ group: g, remaining: g.reqArea }))
    .sort((a, b) => b.remaining - a.remaining);

  const plainDemandTotal = activeGroups
    .filter((g) => isPlain(g))
    .reduce((s, g) => s + g.reqArea, 0);
  let plainRemaining = plainDemandTotal;

  // Separate non-special pies (largest first) and special plain-only pies
  const customPies = pies.filter((p) => !p.special);
  const specialPies = pies.filter((p) => p.special);

  const assignedPies = [];

  // 1. Assign special pies strictly to plain cheese
  specialPies.forEach((p) => {
    const area = getPieAreas(p.type, crustWidth)[metric];
    plainRemaining = Math.max(0, plainRemaining - area);
    assignedPies.push({
      type: p.type,
      special: true,
      halfA: null,
      halfB: null
    });
  });

  // 2. Assign custom pies (2 halves each) to topped demands first, then plain
  for (const p of customPies) {
    const halfArea = getPieAreas(p.type, crustWidth)[metric] / 2;
    const halves = [null, null];

    for (let h = 0; h < 2; h++) {
      // Find topped demand with largest remaining requirement
      toppedDemands.sort((a, b) => b.remaining - a.remaining);
      const topNeed = toppedDemands.find((d) => d.remaining > halfArea * 0.15);

      if (topNeed) {
        halves[h] = topNeed.group;
        topNeed.remaining = Math.max(0, topNeed.remaining - halfArea);
      } else if (plainRemaining > 0) {
        halves[h] = null; // Plain cheese
        plainRemaining = Math.max(0, plainRemaining - halfArea);
      } else if (toppedDemands.length > 0 && toppedDemands[0].remaining > 0) {
        halves[h] = toppedDemands[0].group;
        toppedDemands[0].remaining = Math.max(0, toppedDemands[0].remaining - halfArea);
      }
    }

    assignedPies.push({
      type: p.type,
      special: false,
      halfA: halves[0],
      halfB: halves[1]
    });
  }

  // Check feasibility: every group must have at least 94% of its requested area satisfied
  for (const d of toppedDemands) {
    if (d.remaining > d.group.reqArea * 0.06) return null;
  }
  if (plainDemandTotal > 0 && plainRemaining > plainDemandTotal * 0.06) return null;

  // Calculate exact cost & geometry
  let subtotal = counts.special * TWO_LARGE_SPECIAL_PRICE;
  let totalArea = 0;
  let totalToppingArea = 0;
  let totalSlices = 0;
  let specialtyTip = false;

  const pieDetails = assignedPies.map((p) => {
    const areas = getPieAreas(p.type, crustWidth);
    totalArea += areas.total;
    totalToppingArea += areas.topping;
    totalSlices += p.type.slices;

    if (p.special) {
      return { ...p, cost: TWO_LARGE_SPECIAL_PRICE / 2, label: "Plain Cheese (2-Large Special)" };
    }

    let pieCost = p.type.base;
    let label = "";

    if (sameToppingSignature(p.halfA, p.halfB)) {
      pieCost += calcHalfSetCost(p.type, p.halfA, 1.0);
      label = formatGroupLabel(p.halfA);
    } else {
      const mult = halfRule === "half" ? 0.5 : 1.0;
      pieCost += calcHalfSetCost(p.type, p.halfA, mult);
      pieCost += calcHalfSetCost(p.type, p.halfB, mult);
      label = `Half ${formatGroupLabel(p.halfA)} / Half ${formatGroupLabel(p.halfB)}`;
    }

    if (p.type.specialty && pieCost > p.type.specialty) {
      specialtyTip = true;
    }

    subtotal += pieCost;
    return { ...p, cost: pieCost, label };
  });

  const tax = subtotal * TAX_RATE;
  const totalCost = subtotal + tax;

  return {
    counts,
    pieDetails,
    subtotal,
    tax,
    totalCost,
    totalArea,
    totalToppingArea,
    totalSlices,
    nonCrustPct: (totalToppingArea / totalArea) * 100,
    costPerToppingSqIn: subtotal / totalToppingArea,
    specialtyTip
  };
}

function runOptimization() {
  const metric = targetMetricEl.value;
  const areaPerPerson = Number(areaPerPersonEl.value);
  const crustWidth = Number(crustWidthEl.value);
  const halfRule = halfRuleEl.value;

  const activeGroups = groups
    .filter((g) => g.people > 0)
    .map((g) => ({ ...g, reqArea: g.people * areaPerPerson }));

  const totalPeople = activeGroups.reduce((s, g) => s + g.people, 0);
  const totalTarget = totalPeople * areaPerPerson;

  if (totalTarget <= 0) return;

  const maxAreaCap = totalTarget * 1.45;
  const minAreaFloor = totalTarget * 0.94;

  const aParty = getPieAreas(PIE_TYPES.party, crustWidth)[metric];
  const aLarge = getPieAreas(PIE_TYPES.large, crustWidth)[metric];
  const aMed = getPieAreas(PIE_TYPES.medium, crustWidth)[metric];
  const aPers = getPieAreas(PIE_TYPES.personal, crustWidth)[metric];

  const maxParty = Math.min(6, Math.ceil(maxAreaCap / aParty));
  const maxSpecial = Math.min(4, Math.ceil(maxAreaCap / (2 * aLarge)));
  const maxLarge = Math.min(6, Math.ceil(maxAreaCap / aLarge));
  const maxMed = Math.min(6, Math.ceil(maxAreaCap / aMed));
  const maxPers = Math.min(4, Math.ceil(maxAreaCap / aPers));

  const feasible = [];

  for (let party = 0; party <= maxParty; party++) {
    const area1 = party * aParty;
    if (area1 > maxAreaCap) break;

    for (let special = 0; special <= maxSpecial; special++) {
      const area2 = area1 + special * 2 * aLarge;
      if (area2 > maxAreaCap) break;

      for (let large = 0; large <= maxLarge; large++) {
        const area3 = area2 + large * aLarge;
        if (area3 > maxAreaCap) break;

        for (let medium = 0; medium <= maxMed; medium++) {
          const area4 = area3 + medium * aMed;
          if (area4 > maxAreaCap) break;

          for (let personal = 0; personal <= maxPers; personal++) {
            const totalComboArea = area4 + personal * aPers;
            if (totalComboArea < minAreaFloor || totalComboArea > maxAreaCap) continue;

            const result = evaluateCombination(
              { party, special, large, medium, personal },
              activeGroups,
              { metric, crustWidth, halfRule }
            );
            if (result) feasible.push(result);
          }
        }
      }
    }
  }

  renderResults(feasible, totalPeople, totalTarget, metric, crustWidth);
}

function buildSvgDiagram(pieDetails, crustWidth) {
  const scale = 4.2; // pixels per inch
  const pad = 14;
  let x = pad;
  const maxH = 16 * scale + 24;
  let shapes = "";

  pieDetails.forEach((p) => {
    const isHalf = !p.special && !sameToppingSignature(p.halfA, p.halfB);
    if (p.type.shape === "circle") {
      const r = (p.type.d / 2) * scale;
      const innerR = Math.max(0, p.type.d / 2 - crustWidth) * scale;
      const cx = x + r;
      const cy = maxH / 2 - 6;

      shapes += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#d9a86c" stroke="#8c6239" stroke-width="1"/>`;
      shapes += `<circle cx="${cx}" cy="${cy}" r="${innerR}" fill="#f4cc6a" stroke="#c84232" stroke-width="1.2"/>`;
      if (isHalf) {
        shapes += `<line x1="${cx}" y1="${cy - innerR}" x2="${cx}" y2="${cy + innerR}" stroke="#8c2d19" stroke-dasharray="3,2" stroke-width="1.2"/>`;
      }
      shapes += `<text x="${cx}" y="${maxH - 2}" text-anchor="middle" font-size="10" fill="#444">${p.type.d}"</text>`;
      x += r * 2 + pad;
    } else {
      const w = p.type.w * scale;
      const h = p.type.h * scale;
      const cw = crustWidth * scale;
      const y = (maxH - 12 - h) / 2;

      shapes += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#d9a86c" stroke="#8c6239" stroke-width="1"/>`;
      shapes += `<rect x="${x + cw}" y="${y + cw}" width="${w - 2 * cw}" height="${h - 2 * cw}" fill="#f4cc6a" stroke="#c84232" stroke-width="1.2"/>`;
      if (isHalf) {
        shapes += `<line x1="${x + w / 2}" y1="${y + cw}" x2="${x + w / 2}" y2="${y + h - cw}" stroke="#8c2d19" stroke-dasharray="3,2" stroke-width="1.2"/>`;
      }
      shapes += `<text x="${x + w / 2}" y="${maxH - 2}" text-anchor="middle" font-size="10" fill="#444">16"x24"</text>`;
      x += w + pad;
    }
  });

  return `<svg width="${Math.max(x, 200)}" height="${maxH}" viewBox="0 0 ${Math.max(x, 200)} ${maxH}">${shapes}</svg>`;
}

function renderResults(feasible, totalPeople, totalTarget, metric, crustWidth) {
  if (feasible.length === 0) {
    resultsContainer.innerHTML = `<p class="placeholder">No feasible combinations found within bounds. Try lowering the target area or reducing distinct topping groups.</p>`;
    return;
  }

  const byCheapest = [...feasible].sort((a, b) => a.subtotal - b.subtotal);
  const byValue = [...feasible].sort((a, b) => a.costPerToppingSqIn - b.costPerToppingSqIn);
  const cheapestCost = byCheapest[0].subtotal;
  const byCrustRatio = [...feasible]
    .filter((f) => f.subtotal <= cheapestCost * 1.18)
    .sort((a, b) => b.nonCrustPct - a.nonCrustPct);

  const picks = [];
  const seenKeys = new Set();

  function addPick(title, item) {
    if (!item) return;
    const key = JSON.stringify(item.counts);
    if (seenKeys.has(key)) return;
    seenKeys.add(key);
    picks.push({ title, item });
  }

  addPick("Lowest Total Cost", byCheapest[0]);
  addPick("Best Value ($ / Cheese-Sauce in²)", byValue[0]);
  addPick("Highest Cheese-to-Crust Ratio", byCrustRatio[0]);

  resultsContainer.innerHTML = picks
    .map(({ title, item }) => {
      const achievedTargetArea = metric === "topping" ? item.totalToppingArea : item.totalArea;
      const slack = achievedTargetArea - totalTarget;

      const listHtml = item.pieDetails
        .map(
          (p) =>
            `<li><strong>${p.type.name}</strong> — ${p.label} ($${p.cost.toFixed(2)})</li>`
        )
        .join("");

      const tipHtml = item.specialtyTip
        ? `<div class="note">Cost alert: One or more custom pies exceed Sibie's Specialty Pie price ($17.75 Med / $24.45 Lrg / $33.95 Party). Check if a pre-built specialty matches your toppings.</div>`
        : "";

      return `
        <div class="result-card">
          <div class="result-header">
            <span class="badge">${title}</span>
            <div class="price-block">
              <div class="price-main">$${item.totalCost.toFixed(2)}</div>
              <div class="price-sub">$${item.subtotal.toFixed(2)} + $${item.tax.toFixed(2)} tax (7%)</div>
            </div>
          </div>
          <ul class="pie-list">${listHtml}</ul>
          <div class="metrics-grid">
            <div class="metric-item"><span>Cheese/Sauce Area</span><strong>${item.totalToppingArea.toFixed(1)} in²</strong> (${(item.totalToppingArea / totalPeople).toFixed(1)}/ea)</div>
            <div class="metric-item"><span>Total Area</span><strong>${item.totalArea.toFixed(1)} in²</strong> (${(item.totalArea / totalPeople).toFixed(1)}/ea)</div>
            <div class="metric-item"><span>Non-Crust Ratio</span><strong>${item.nonCrustPct.toFixed(1)}%</strong></div>
            <div class="metric-item"><span>Area Slack</span><strong>${slack >= 0 ? "+" : ""}${slack.toFixed(1)} in²</strong></div>
          </div>
          ${tipHtml}
          <div class="svg-wrap">${buildSvgDiagram(item.pieDetails, crustWidth)}</div>
        </div>
      `;
    })
    .join("");
}

// Event bindings
areaPerPersonEl.addEventListener("input", () => {
  areaPerPersonValEl.textContent = areaPerPersonEl.value;
  updateSummaryBar();
});

crustWidthEl.addEventListener("input", () => {
  crustWidthValEl.textContent = Number(crustWidthEl.value).toFixed(2);
});

document.querySelectorAll(".preset-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    areaPerPersonEl.value = btn.dataset.val;
    areaPerPersonValEl.textContent = btn.dataset.val;
    updateSummaryBar();
  });
});

addGroupBtn.addEventListener("click", () => {
  groups.push({ id: nextGroupId++, people: 1, toppings: [], fourCheese: false });
  renderGroups();
});

optimizeBtn.addEventListener("click", runOptimization);

// Initial render
renderGroups();
runOptimization();