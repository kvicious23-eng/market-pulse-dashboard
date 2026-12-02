const format = new Intl.NumberFormat('ko-KR');

function rankCards(counts) {
  const list = document.querySelector(".cards");
  if (!list) return;
  const cards = Array.from(list.children, element => {
    const field = element.querySelector("[data-model-views]");
    return {element, views: counts[field?.dataset.modelViews] ?? 0};
  });
  // The HTML is already ordered by price, including when view counts are unavailable.
  const ranked = [...cards].sort((a, b) => b.views - a.views);
  if (ranked.some((card, index) => card !== cards[index])) {
    list.append(...ranked.map(card => card.element));
  }
}

async function countPageOpen() {
  try {
    let response = await fetch('/api/catalog-views', {method: 'POST', cache: 'no-store', keepalive: true});
    if (!response.ok) response = await fetch('/api/catalog-views', {cache: 'no-store'});
    if (!response.ok) return;
    const counts = await response.json();
    for (const field of document.querySelectorAll('[data-catalog-views]')) {
      field.textContent = format.format(counts[field.dataset.catalogViews]);
    }
    rankCards(counts.models);
    for (const field of document.querySelectorAll('[data-model-views]')) {
      field.textContent = format.format(counts.models[field.dataset.modelViews] ?? 0);
    }
  } catch {}
}

if (document.prerendering) document.addEventListener('prerenderingchange', countPageOpen, {once: true});
else countPageOpen();
