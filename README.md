# Sibie's Pizza Order Optimizer

A client-side combinatorial optimization web app that calculates the most cost-effective pizza order from **Sibie's Pizza** (Amherst, MA) based on group size, target surface area per person, crust-to-topping geometry, and split topping preferences.

## Problem Formulation & Operations Research Context
Ordering pizza for a group with mixed dietary preferences is a discrete optimization problem combining elements of the **Cutting Stock / Bin Packing Problem** and the **Fixed-Charge Knapsack Problem**:

* **Decision Variables:**
  * Integer counts $x_i \in \mathbb{Z}_{\ge 0}$ for each menu size/bundle $i$: Personal (10"), Medium (12"), Large (16"), Party (16"×24"), and the Two-Large Cheese Special (2×16").
  * Binary assignment slots $y_{g,k} \in \{0, 1\}$ mapping preference group $g$ onto half-pie slot $k$.
* **Objective:** Minimize pre-tax subtotal $\sum_i c_i x_i + \sum_{g,k} t_{i,g} y_{g,k}$, evaluated across three criteria:
  1. **Lowest Total Cost** meeting area demand constraints.
  2. **Best Value** ($\$/\text{in}^2$ of cheese and sauce area).
  3. **Highest Non-Crust Ratio** (maximizing interior cheese/sauce area relative to the outer crust rim).
* **Key Constraints & Pricing Rules:**
  * **Surface Area Coverage:** Total delivered area (or interior cheese/sauce area excluding a configurable outer crust rim $w$) must satisfy at least 94% of total group demand $N \cdot A_{\text{person}}$.
  * **Promotional Coupling:** Selecting the **Two-Large Cheese Special ($24.00)** restricts those two 16" pies to plain cheese only ($y_{g,k} = 0$).
  * **Tiered Topping Pricing:** Models standard toppings (Tier 1), double toppings (`*`, Tier 2), vegan toppings (`**`, Tier 3), Four Cheese base upgrades, and half-and-half splitting rules.
  * **Piecewise Threshold Alert:** Flags when custom topping additions exceed Sibie's fixed Specialty Pie pricing ($17.75 Med / $24.45 Lrg / $33.95 Party).

## Features
* **Crust Geometry Modeling:** Toggle optimization between total surface area and interior cheese/sauce surface area with an adjustable outer crust width slider (0.5"–1.75").
* **Demand-Driven Group Splitting:** Define separate preference groups (e.g., 2 people wanting pepperoni, 2 wanting mushroom/onion, 1 wanting plain cheese) and automatically pack demands across whole and half-and-half pies.
* **Scaled SVG Visuals:** Renders each recommended order to scale, illustrating outer crust thickness, interior topping area, and half-and-half split lines.
* **Zero Dependencies:** Built with vanilla HTML, CSS, and JavaScript—runs directly in any browser or on GitHub Pages without a build step.

## File Structure
```text
sibies-pizza-optimizer/
├── index.html   # UI layout and parameter controls
├── styles.css   # Responsive grid layout and card styling
├── app.js       # Menu pricing data, combinatorial solver, and SVG renderer
└── README.md    # Project documentation
