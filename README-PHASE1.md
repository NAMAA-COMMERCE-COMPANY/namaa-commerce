# NAMAA COMMERCE: المرحلة 1

مشروع Next.js (App Router) + TypeScript + Tailwind + Supabase.

## ما يحتويه المستودع بعد رفع كل المجموعات
- ملفات الإعداد في الجذر (package.json و tsconfig.json وغيرها).
- proxy.ts: تحديث الجلسة (Next.js 16).
- src/app: الصفحات (الرئيسية، الدخول، لوحة التحكم).
- src/components و src/lib و src/types.

## النشر على Vercel
1. استورد المستودع من GitHub في Vercel (Framework: Next.js).
2. أضف متغيرات البيئة في Vercel > Settings > Environment Variables:
   - NEXT_PUBLIC_SUPABASE_URL
   - NEXT_PUBLIC_SUPABASE_ANON_KEY
   - OWNER_EMAIL
   (قيمها من لوحة Supabase ومن بريدك أنت؛ لا ترفعها إلى GitHub.)
3. اضغط Deploy.

## قبل الدخول للوحة
- أنشئ حساب المالك يدويًا: Supabase > Authentication > Users > Add user.
- ضع بريده في OWNER_EMAIL.
- عطّل التسجيل العام: Authentication > Sign In / Providers > أوقف "Allow new users to sign up".

## التشغيل المحلي (اختياري)
1. npm install
2. انسخ .env.example إلى .env.local واملأ القيم
3. npm run dev

لا ترفع ملف .env.local إلى GitHub أبدًا. لا تضع مفتاح service_role في أي متغير يبدأ بـ NEXT_PUBLIC.
