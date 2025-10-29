# 🔗 Сервис сокращения URL

Простой и эффективный сервис для сокращения URL-адресов, построенный на Node.js, Express и SQLite.

## 📋 Возможности

- ✅ Создание коротких URL из длинных ссылок
- ✅ Автоматическая переадресация по короткой ссылке
- ✅ Хранение данных в SQLite базе данных
- ✅ ООП структура кода
- ✅ Валидация URL
- ✅ Генерация уникальных коротких кодов

## 🚀 Установка

### 1. Установите зависимости:

```bash
npm install
```

### 2. Запустите сервер:

```bash
npm start
```

Или для разработки с автоперезагрузкой:

```bash
npm run dev
```

Сервер запустится на порту **3000** (по умолчанию).

## 📖 Использование

### Создание короткого URL

**Запрос:**
```
GET /create?url=https://example.com/very/long/url/that/needs/shortening
```

**Ответ:**
```json
{
  "success": true,
  "originalUrl": "https://example.com/very/long/url/that/needs/shortening",
  "shortUrl": "http://localhost:3000/aBcDeF",
  "shortCode": "aBcDeF"
}
```

### Переадресация по короткому URL

**Запрос:**
```
GET /aBcDeF
```

**Результат:** Автоматическая переадресация на оригинальный URL.

## 🏗️ Структура проекта

```
KT_Shortcut/
├── app.js           # Основной файл приложения
├── package.json     # Зависимости и скрипты
├── README.md        # Документация
└── urls.db          # База данных SQLite (создается автоматически)
```

## 🔧 Технологии

- **Node.js** - серверная платформа
- **Express** - веб-фреймворк
- **SQLite3** - встроенная база данных
- **Crypto** - генерация уникальных кодов

## 📊 Структура базы данных

Таблица `urls`:

| Поле | Тип | Описание |
|------|-----|----------|
| id | INTEGER | Первичный ключ (автоинкремент) |
| original_url | TEXT | Оригинальный URL |
| short_code | TEXT | Уникальный короткий код |
| created_at | DATETIME | Дата создания |

## 🎯 Примеры использования

### Через браузер:
```
http://localhost:3000/create?url=https://github.com
```

### Через curl:
```bash
curl "http://localhost:3000/create?url=https://github.com"
```

### Через JavaScript (fetch):
```javascript
fetch('http://localhost:3000/create?url=https://github.com')
  .then(response => response.json())
  .then(data => console.log(data.shortUrl));
```

## ⚙️ Настройка порта

Измените порт через переменную окружения:

```bash
set PORT=8080
node app.js
```

## 📝 Лицензия

MIT