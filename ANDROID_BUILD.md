# Сборка и запуск Android (Capacitor)

## Что сделано

- Подключён **Capacitor** к проекту Vite + React + TypeScript
- Добавлены платформы **Android** и **iOS**
- Настроен скролл для WebView (правки в `index.css`)
- Нижнее меню прибито к низу экрана

## Как обновить и проверить в эмуляторе

### 1. PowerShell (из корня проекта)

```powershell
cd "C:\Users\andro\Downloads\Meal-Planner-UI"
```

```powershell
npm run build:client
```

```powershell
npx cap sync
```

### 2. Android Studio

1. Открыть папку `android` в Android Studio
2. Дождаться Gradle sync
3. Выбрать эмулятор (например, Pixel 7 Pro) в списке устройств
4. Нажать Run ▶

## APK через GitHub (без Android Studio на вашем ПК)

На GitHub настроена **автоматическая сборка**. Android Studio на компьютере **не нужна**.

### Как это работает

1. Код попадает на GitHub (вы просите меня сделать **push**, или сами).
2. GitHub **сам** в облаке: собирает сайт → копирует в Android → делает APK.
3. Вы **скачиваете готовый файл** из браузера.

### Как скачать APK

1. Откройте в браузере: https://github.com/krapuchino83/foodmapNEW
2. Вкладка **Actions** (сверху).
3. Слева выберите **Build Android APK**.
4. Откройте последний зелёный запуск (галочка ✓).
5. Прокрутите вниз до **Artifacts** → нажмите **foodmap-debug-apk** — скачается zip с `app-debug.apk`.
6. Перекиньте APK на телефон и установите (может понадобиться «разрешить установку из неизвестных источников»).

### Собрать APK вручную (кнопка на GitHub)

1. **Actions** → **Build Android APK** → справа **Run workflow** → **Run workflow**.
2. Через несколько минут — скачать артефакт, как выше.

APK хранится на GitHub **30 дней**.

---

## Как собрать APK в Android Studio (если понадобится эмулятор)

1. Выполнить `npm run android:sync` (или `npm run build:client` и `npx cap sync`)
2. В Android Studio: **Build** → **Generate App Bundles or APKs** → **Generate APKs**
3. Дождаться сборки
4. Нажать **locate** — откроется папка с `app-debug.apk`

Файл APK: `android/app/build/outputs/apk/debug/app-debug.apk`

## Git: закоммитить изменения

```powershell
cd "C:\Users\andro\Downloads\Meal-Planner-UI"
```

```powershell
git add .
```

```powershell
git commit -m "Описание: что сделал"
```

```powershell
git push
```
