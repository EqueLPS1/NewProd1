const http = require('http');
const fs = require('fs');
const path = require('path');
const axios = require('axios');
const cheerio = require('cheerio');

const PORT = process.env.PORT || 3000;
const BASE_URL = 'https://www.bitrix24.ru/partners/';

const industries = {
  'строительство': ['строительство', 'ремонт', 'благоустройство', 'девелопмент', 'жск'],
  'производство': ['производство', 'промышленность', 'завод', 'фабрика', 'металлургия'],
  'оборудование': ['оборудование', 'техника', 'машиностроение', 'инструменты'],
  'страхование': ['страхование', 'страховая', 'insurance'],
  'медицина': ['медицина', 'фармацевтика', 'клиника', 'больница', 'здравоохранение'],
  'логистика': ['логистика', 'доставка', 'транспорт', 'склад', 'перевозки'],
  'финансы': ['финансы', 'банки', 'бухгалтерия', 'аудит', 'инвестиции'],
  'образование': ['образование', 'наука', 'университет', 'школа', 'курсы'],
  'ритейл': ['ритейл', 'торговля', 'магазин', 'маркетплейс', 'ecommerce'],
  'it': ['it', 'интернет', 'софт', 'разработка', 'технологии']
};

function detectIndustries(text) {
  const ltext = text.toLowerCase();
  const found = [];
  for (const [industry, synonyms] of Object.entries(industries)) {
    if (synonyms.some((s) => ltext.includes(s.toLowerCase()))) {
      found.push(industry);
    }
  }
  return found;
}

async function fetchPartners() {
  const { data } = await axios.get(BASE_URL, { timeout: 20000 });
  const $ = cheerio.load(data);
  const cards = [];

  $('a, div, article, section').each((_, el) => {
    const name = $(el).find('h1,h2,h3,h4,.partner-name,.title').first().text().trim() || $(el).text().trim().slice(0, 80);
    const href = $(el).attr('href') || $(el).find('a').attr('href') || '';
    const description = $(el).find('p,.description,.desc').text().trim() || $(el).text().trim();
    if (name.length < 4 || description.length < 20) return;

    const link = href.startsWith('http') ? href : href ? `https://www.bitrix24.ru${href}` : BASE_URL;
    cards.push({
      name,
      link,
      description,
      industries: detectIndustries(`${name} ${description}`)
    });
  });

  const unique = new Map();
  for (const c of cards) {
    const key = `${c.name}|${c.link}`;
    if (!unique.has(key)) unique.set(key, c);
  }

  return Array.from(unique.values()).filter((x) => x.industries.length > 0).slice(0, 400);
}

function serveStatic(req, res) {
  const filePath = req.url === '/' ? path.join(__dirname, 'public', 'index.html') : path.join(__dirname, 'public', req.url);

  if (!filePath.startsWith(path.join(__dirname, 'public'))) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext = path.extname(filePath);
    const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript' };
    res.writeHead(200, { 'Content-Type': types[ext] || 'text/plain; charset=utf-8' });
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  if (req.url.startsWith('/api/partners')) {
    try {
      const url = new URL(req.url, `http://localhost:${PORT}`);
      const industryQuery = (url.searchParams.get('industry') || '').toLowerCase().trim();
      const q = (url.searchParams.get('q') || '').toLowerCase().trim();

      let data = await fetchPartners();

      if (industryQuery) {
        const normalized = Object.keys(industries).find((key) => key === industryQuery || industries[key].some((s) => s.toLowerCase() === industryQuery));
        if (normalized) {
          data = data.filter((p) => p.industries.includes(normalized));
        }
      }

      if (q) {
        data = data.filter((p) => (`${p.name} ${p.description} ${p.industries.join(' ')}`).toLowerCase().includes(q));
      }

      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ total: data.length, items: data }, null, 2));
    } catch (e) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: e.message }));
    }
    return;
  }

  if (req.url === '/api/industries') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(industries, null, 2));
    return;
  }

  serveStatic(req, res);
});

server.listen(PORT, () => {
  console.log(`Server started on http://localhost:${PORT}`);
});
