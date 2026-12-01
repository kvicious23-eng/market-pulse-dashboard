const format = new Intl.NumberFormat('ko-KR');

async function countPageOpen() {
  try {
    const response = await fetch('/api/catalog-views', {method: 'POST', cache: 'no-store', keepalive: true});
    if (!response.ok) return;
    const counts = await response.json();
    for (const field of document.querySelectorAll('[data-catalog-views]')) {
      field.textContent = format.format(counts[field.dataset.catalogViews]);
    }
    for (const field of document.querySelectorAll('[data-model-views]')) {
      field.textContent = format.format(counts.models[field.dataset.modelViews] ?? 0);
    }
  } catch {}
}

if (document.prerendering) document.addEventListener('prerenderingchange', countPageOpen, {once: true});
else countPageOpen();
