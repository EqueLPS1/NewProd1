const industrySelect = document.getElementById('industry');
const searchInput = document.getElementById('q');
const searchBtn = document.getElementById('search');
const statusEl = document.getElementById('status');
const resultsEl = document.getElementById('results');

async function loadIndustries() {
  const res = await fetch('/api/industries');
  const data = await res.json();
  Object.keys(data).forEach((key) => {
    const opt = document.createElement('option');
    opt.value = key;
    opt.textContent = key;
    industrySelect.appendChild(opt);
  });
}

function render(items) {
  resultsEl.innerHTML = '';
  items.forEach((p) => {
    const el = document.createElement('article');
    el.className = 'card';
    el.innerHTML = `
      <h3>${p.name}</h3>
      <p>${p.description.slice(0, 320)}...</p>
      <p><strong>Отрасли:</strong> ${p.industries.join(', ')}</p>
      <a href="${p.link}" target="_blank">Открыть</a>
    `;
    resultsEl.appendChild(el);
  });
}

async function search() {
  statusEl.textContent = 'Идет сбор и анализ данных...';
  const params = new URLSearchParams();
  if (industrySelect.value) params.set('industry', industrySelect.value);
  if (searchInput.value.trim()) params.set('q', searchInput.value.trim());

  const res = await fetch(`/api/partners?${params.toString()}`);
  const data = await res.json();
  statusEl.textContent = `Найдено: ${data.total}`;
  render(data.items);
}

searchBtn.addEventListener('click', search);
loadIndustries().then(search);
