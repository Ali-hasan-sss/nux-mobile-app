@echo off
echo 🔧 حل مشكلة إصدار Expo...

echo.
echo 📱 الحلول المتاحة:
echo 1. تشغيل على Web Browser
echo 2. تحديث Expo Go على الهاتف  
echo 3. استخدام Development Build
echo.

echo 🌐 الحل الأول: Web Browser
echo npx expo start --web
echo.

echo 📲 الحل الثاني: تحديث Expo Go
echo - احذف تطبيق Expo Go من الهاتف
echo - حمل أحدث إصدار من Play Store/App Store
echo - الإصدار الجديد يدعم SDK 53 و 54
echo.

echo 🚀 الحل الثالث: Development Build
echo npx expo run:android
echo npx expo run:ios
echo.

echo 🔄 تشغيل على Web الآن...
npx expo start --web

pause
