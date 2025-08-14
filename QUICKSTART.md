# 🚀 Быстрый запуск ONZA

Проект уже запущен на **http://localhost:3000**

## Что вы увидите

На данный момент отображается экран настройки Supabase, потому что база данных еще не подключена.

## Следующие шаги

### 1. Настройте Supabase (5 минут)

1. Перейдите на [supabase.com](https://supabase.com) и создайте проект
2. Создайте файл `.env.local` в корне проекта:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

3. В Supabase Dashboard → SQL Editor выполните код из файла:
   `supabase/migrations/001_initial_schema.sql`

4. Перезапустите проект:
```bash
npm run dev
```

### 2. Готово! 🎉

После настройки вы увидите:
- Красивую главную страницу
- Регистрацию/вход в систему  
- Создание и просмотр заказов
- Профили пользователей

## Что уже реализовано

✅ **Полная аутентификация**
✅ **Создание заказов** 
✅ **Поиск и фильтрация**
✅ **Профили пользователей**
✅ **Адаптивный дизайн**
✅ **TypeScript**

---

**Все готово для разрушения рынка IT-фриланса!** 💪 