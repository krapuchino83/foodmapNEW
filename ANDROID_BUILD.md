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

## Как собрать APK

1. Выполнить команды выше (`npm run build:client` и `npx cap sync`)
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
