// Home-page example: opens one claim at a time and draws the path to its source passage.
const example = document.getElementById("example");
const claims = [...example.querySelectorAll(".claim")];
const panel = example.querySelector(".panel");
const trail = example.querySelector(".trail");
const path = trail.querySelector("path");
const stacked = window.matchMedia("(max-width: 55.99rem)");
let current = claims[0];

const passageFor = (claim) => document.getElementById(claim.dataset.passage);

function drawPath() {
  const box = panel.getBoundingClientRect();
  const from = current.getBoundingClientRect();
  // A wrapped passage has one box per line; aim for the line that starts nearest the margin.
  const lines = [...passageFor(current).getClientRects()];
  const to = lines.reduce((best, line) => (line.left < best.left ? line : best));
  const sheet = example.querySelector(".sheet").getBoundingClientRect();
  // Stop at the sheet's margin when the passage starts mid-line, so the path never crosses text.
  const pad = parseFloat(getComputedStyle(example.querySelector(".sheet")).paddingLeft);
  const margin = sheet.left - box.left + pad - 6;
  const x2 = Math.min(to.left - box.left - 6, margin);
  const y1 = from.top - box.top + from.height / 2;
  const y2 = to.top - box.top + to.height / 2;
  if (stacked.matches) {
    // Down the page margin, then into the passage.
    const x1 = from.left - box.left - 5;
    const lane = x1 - 8;
    path.setAttribute("d", `M${x1} ${y1} H${lane} V${y2} H${x2}`);
    return;
  }
  const x1 = from.right - box.left + 14;
  const bend = Math.max(40, (x2 - x1) / 2);
  path.setAttribute("d", `M${x1} ${y1} C${x1 + bend} ${y1} ${x2 - bend} ${y2} ${x2} ${y2}`);
}

function select(claim) {
  current = claim;
  const contradicts = claim.dataset.result === "contradicts";
  for (const other of claims) {
    const open = other === claim;
    other.setAttribute("aria-expanded", String(open));
    document.getElementById(other.getAttribute("aria-controls")).hidden = !open;
    passageFor(other).className = "";
  }
  passageFor(claim).className = contradicts ? "active contradicts" : "active";
  trail.setAttribute("class", contradicts ? "trail contradicts" : "trail");
  drawPath();
  void trail.getBoundingClientRect(); // Restart the drawing animation.
  trail.classList.add("draw");
}

document.documentElement.classList.add("js");
for (const claim of claims) claim.addEventListener("click", () => select(claim));
new ResizeObserver(drawPath).observe(panel);
document.fonts.ready.then(() => select(claims[0]));
select(claims[0]);
