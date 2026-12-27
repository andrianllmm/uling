const root = document.documentElement;

document.getElementById("mode").addEventListener("click", () => {
  const mode = root.classList.toggle("dark") ? "dark" : "light";
  try {
    localStorage.setItem("mode", mode);
  } catch {}
});

const tabs = [...document.querySelectorAll("[role=tab]")];
function select(tab) {
  for (const other of tabs) {
    const selected = other === tab;
    other.setAttribute("aria-selected", selected);
    other.tabIndex = selected ? 0 : -1;
    document.getElementById(other.getAttribute("aria-controls")).classList.toggle("active", selected);
  }
}
for (const [i, tab] of tabs.entries()) {
  tab.addEventListener("click", () => select(tab));
  tab.addEventListener("keydown", (event) => {
    const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: -1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const target = tabs.at(next % tabs.length);
    select(target);
    target.focus();
  });
}

const status = document.getElementById("status");
for (const swatch of document.querySelectorAll(".swatch"))
  swatch.addEventListener("click", async () => {
    if (swatch.dataset.busy) return;
    const label = swatch.querySelector(root.classList.contains("dark") ? ".dark-only" : ".light-only");
    const hex = label.textContent;
    try {
      await navigator.clipboard.writeText(hex);
    } catch {
      return;
    }
    swatch.dataset.busy = true;
    label.textContent = "Copied";
    status.textContent = `Copied ${hex}`;
    setTimeout(() => {
      label.textContent = hex;
      delete swatch.dataset.busy;
    }, 1200);
  });
