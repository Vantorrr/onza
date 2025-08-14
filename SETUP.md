# Настройка проекта ONZA 🚀

## 1. Быстрый старт

Проект уже готов к запуску! Зависимости установлены, остается только настроить Supabase:

```bash
# Проект уже запущен на http://localhost:3000
# Если нет, выполните: npm run dev
```

## 2. Настройка Supabase

### Создание проекта
1. Перейдите на [supabase.com](https://supabase.com)
2. Создайте новый проект
3. Дождитесь инициализации

### Настройка переменных окружения
Создайте файл `.env.local` в корне проекта:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### Настройка базы данных
1. Откройте SQL Editor в Supabase Dashboard
2. Скопируйте содержимое файла `supabase/migrations/001_initial_schema.sql`
3. Выполните SQL-запрос

## 3. Проверка работы

После настройки Supabase:

1. Откройте http://localhost:3000
2. Зарегистрируйтесь как заказчик или исполнитель
3. Создайте тестовый заказ
4. Попробуйте отправить отклик

## 4. Структура проекта

```
ONZA/
├── app/                 # Next.js App Router
│   ├── auth/           # Страницы входа/регистрации
│   ├── orders/         # Заказы и их создание
│   ├── profile/        # Профиль пользователя
│   └── page.tsx        # Главная страница
├── components/         # React компоненты
│   ├── ui/            # Базовые UI компоненты
│   └── layout/        # Layout компоненты
├── hooks/             # React хуки
├── lib/               # Утилиты и конфигурация
├── types/             # TypeScript типы
└── supabase/          # SQL миграции
```

## 5. Основные функции

✅ **Реализовано:**
- Аутентификация (регистрация/вход)
- Профили пользователей
- Создание и просмотр заказов
- Фильтрация и поиск
- Адаптивный дизайн
- TypeScript типизация

🔄 **Можно добавить:**
- Детальную страницу заказа с откликами
- Систему сообщений/чат
- Гарант сделки (эскроу)
- Систему отзывов
- Уведомления

## 6. Технологии

- **Frontend**: Next.js 14 + TailwindCSS
- **Backend**: Supabase (PostgreSQL + Auth)
- **UI**: Custom компоненты + Lucide Icons
- **TypeScript**: Полная типизация

## 7. Полезные команды

```bash
# Разработка
npm run dev

# Сборка
npm run build

# Запуск production
npm start

# Проверка типов
npm run lint
```

---

**Готово!** ONZA готова разрушать рынок IT-фриланса! 💪 