# ⚡ تعليمات سريعة - للمبتدئين

> شرح مختصر جداً - فقط الضروريات!

---

## 🎯 ما تحتاج (3 أشياء فقط)

1. **حساب GitHub** → https://github.com (مجاني)
2. **حساب Netlify** → https://netlify.com (مجاني)
3. **مفتاح Google Gemini** → https://makersuite.google.com/app/apikey (مجاني)

---

## 🚀 5 خطوات للنشر

### الخطوة 1️⃣: نسخ الملفات
```bash
# انسخ جميع الملفات إلى مجلد جديد
mkdir ai-web-developer-bot
cd ai-web-developer-bot
# [ضع جميع الملفات هنا]
```

### الخطوة 2️⃣: رفع إلى GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/ai-web-developer-bot.git
git push -u origin main
```

### الخطوة 3️⃣: ربط مع Netlify
```
اذهب إلى: https://app.netlify.com
اضغط: Add new site
اختر: Import from Git > GitHub > اختر المستودع
```

### الخطوة 4️⃣: إضافة المفتاح
```
1. في Netlify Dashboard
2. Site settings
3. Build & deploy > Environment
4. أضف: GEMINI_API_KEY = [مفتاحك]
5. Save
```

### الخطوة 5️⃣: إعادة النشر
```
اضغط: Trigger deploy > Deploy site
انتظر حتى ينتهي البناء
```

---

## ✅ يجب أن تجد:

```
✓ مجلد src/
✓ مجلد netlify/functions/
✓ ملف netlify.toml
✓ ملف package.json
✓ ملف index.html
```

---

## 🔧 للتشغيل محلياً (اختياري)

```bash
npm install      # تثبيت
npm run dev      # تشغيل
```

---

## 🆘 أخطاء شائعة

| الخطأ | الحل |
|------|------|
| Build failed | تأكد من وجود جميع الملفات |
| API not found | أضف GEMINI_API_KEY في Netlify |
| Functions error | تأكد من مجلد netlify/functions/ |

---

## 📞 هل تحتاج مساعدة؟

- 📖 اقرأ: **DEPLOY_NETLIFY.md** (شامل)
- ⚡ اقرأ: **QUICK_START.md** (سريع)
- 🤖 اقرأ: **README_NETLIFY.md** (مفصل)

---

**وبعدها سيكون موقعك حي على الإنترنت! 🎉**
