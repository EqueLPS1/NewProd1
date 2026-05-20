# Деплой на сервер

## 1) Что загрузить на сервер

Минимальный набор файлов/папок для деплоя:

- `Dockerfile`
- `docker-compose.yml`
- `package.json`
- `server.js`
- `public/` (вся папка)
- `deploy.sh`
- `.dockerignore`

Рекомендуется также загрузить:

- `README.md`
- `DEPLOY.md`

> Не загружайте `.git/`, `node_modules/`, `.env`.

---

## 2) Требования на сервере

- Linux-сервер (Ubuntu/Debian/CentOS)
- Установлены Docker и Docker Compose plugin
- Пользователь с правами на Docker

Проверка:

```bash
docker --version
docker compose version
```

---

## 3) Быстрый деплой

### Вариант A: запуск из папки проекта на сервере

```bash
chmod +x deploy.sh
./deploy.sh
```

### Вариант B: c указанием кастомной директории

```bash
APP_DIR=/opt/bitrix-partner-analyzer ./deploy.sh
```

Сервис поднимется на порту `3000` (по умолчанию).

---

## 4) Проверка после деплоя

```bash
docker compose ps
curl -I http://localhost:3000
curl http://localhost:3000/api/industries
```

---

## 5) Обновление приложения

1. Замените файлы новой версией.
2. Повторно запустите:

```bash
./deploy.sh
```

Скрипт пересоберёт образ и перезапустит контейнер.


---

## 6) Деплой через ваш ПК (VibeCode Deploy API)

1. На вашем ПК выставьте ключ:

```bash
export VIBE_API_KEY='vibe_api_...'
```

2. Запустите скрипт:

```bash
chmod +x deploy_via_pc.sh
./deploy_via_pc.sh
```

3. При необходимости переопределите параметры:

```bash
SERVER_ID=fe9a9393-2723-44e9-8137-48bbd10fa0b9 REMOTE_DIR=/opt/bitrix-partner-analyzer ./deploy_via_pc.sh
```
