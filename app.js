const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware для парсинга JSON
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/**
 * Класс для работы с базой данных URL
 */
class Database {
    constructor() {
        this.dbPath = path.join(__dirname, 'urls.db');
        this.db = null;
    }

    // Инициализация подключения к базе данных
    async initialize() {
        return new Promise((resolve, reject) => {
            this.db = new sqlite3.Database(this.dbPath, (err) => {
                if (err) {
                    reject(err);
                } else {
                    console.log('✓ Подключение к базе данных установлено');
                    this.createTable().then(resolve).catch(reject);
                }
            });
        });
    }

    // Создание таблицы для хранения URL
    async createTable() {
        const sql = `
            CREATE TABLE IF NOT EXISTS urls (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                original_url TEXT NOT NULL,
                short_code TEXT UNIQUE NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `;

        return new Promise((resolve, reject) => {
            this.db.run(sql, (err) => {
                if (err) reject(err);
                else {
                    console.log('✓ Таблица urls готова к работе');
                    resolve();
                }
            });
        });
    }

    // Сохранение нового URL в базу данных
    async saveUrl(originalUrl, shortCode) {
        const sql = 'INSERT INTO urls (original_url, short_code) VALUES (?, ?)';

        return new Promise((resolve, reject) => {
            this.db.run(sql, [originalUrl, shortCode], function(err) {
                if (err) reject(err);
                else resolve({ id: this.lastID, originalUrl, shortCode });
            });
        });
    }

    // Поиск URL по короткому коду
    async findByShortCode(shortCode) {
        const sql = 'SELECT * FROM urls WHERE short_code = ?';

        return new Promise((resolve, reject) => {
            this.db.get(sql, [shortCode], (err, row) => {
                if (err) reject(err);
                else resolve(row || null);
            });
        });
    }
}

/**
 * Сервис для генерации коротких кодов URL
 */
class UrlShortenerService {
    constructor(database) {
        this.database = database;
    }

    // Генерация уникального короткого кода
    generateShortCode(length = 6) {
        return crypto.randomBytes(length)
            .toString('base64')
            .replace(/[+/=]/g, '')
            .substring(0, length);
    }

    // Создание короткого URL
    async createShortUrl(originalUrl) {
        // Валидация URL
        if (!this.isValidUrl(originalUrl)) {
            throw new Error('Некорректный URL');
        }

        let shortCode = this.generateShortCode();
        let attempts = 0;
        const maxAttempts = 10;

        // Проверка уникальности кода
        while (attempts < maxAttempts) {
            const existing = await this.database.findByShortCode(shortCode);
            if (!existing) break;
            shortCode = this.generateShortCode();
            attempts++;
        }

        if (attempts === maxAttempts) {
            throw new Error('Не удалось сгенерировать уникальный код');
        }

        // Сохранение в базу данных
        await this.database.saveUrl(originalUrl, shortCode);
        return shortCode;
    }

    // Валидация URL
    isValidUrl(string) {
        try {
            new URL(string);
            return true;
        } catch (_) {
            return false;
        }
    }
}

// Инициализация базы данных и сервиса
const database = new Database();
const urlService = new UrlShortenerService(database);

/**
 * Endpoint для создания короткого URL
 * GET /create?url=оригинальный_URL
 */
app.get('/create', async (req, res) => {
    try {
        const { url } = req.query;

        if (!url) {
            return res.status(400).json({
                error: 'Параметр url обязателен'
            });
        }

        const shortCode = await urlService.createShortUrl(url);
        const shortUrl = `${req.protocol}://${req.get('host')}/${shortCode}`;

        res.json({
            success: true,
            originalUrl: url,
            shortUrl: shortUrl,
            shortCode: shortCode
        });
    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

/**
 * Endpoint для переадресации по короткому URL
 * GET /:shortCode
 */
app.get('/:shortCode', async (req, res) => {
    try {
        const { shortCode } = req.params;

        const urlData = await database.findByShortCode(shortCode);

        if (!urlData) {
            return res.status(404).json({
                error: 'URL не найден'
            });
        }

        // Переадресация на оригинальный URL
        res.redirect(urlData.original_url);
    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

// Запуск сервера
database.initialize()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`\n🚀 Сервис сокращения URL запущен на порту ${PORT}`);
            console.log(`📝 Создать короткий URL: http://localhost:${PORT}/create?url=<ваш_url>`);
            console.log(`🔗 Переход по короткому URL: http://localhost:${PORT}/<короткий_код>\n`);
        });
    })
    .catch((error) => {
        console.error('Ошибка инициализации:', error);
        process.exit(1);
    });