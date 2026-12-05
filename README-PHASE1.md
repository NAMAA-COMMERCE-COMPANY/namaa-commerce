
# NAMAA COMMERCE | نماء كومرس

مشروع إدارة المتاجر مبني باستخدام:

- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS 4
- Supabase (Database & Authentication)

## بنية المشروع

- `src/app`: صفحات الموقع وتسجيل الدخول ولوحة التحكم.
- `src/components`: مكونات واجهة الموقع ولوحة التحكم.
- `src/lib`: أدوات الاتصال بـ Supabase والتحقق من الصلاحيات.
- `src/types`: تعريفات TypeScript.
- `proxy.ts`: التحقق من جلسة المستخدم وتحديثها.

## إعداد Supabase

يستخدم المشروع متغيري البيئة التاليين:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

يمكن الحصول عليهما من:
Supabase Dashboard > Project Settings > API.

لا تضع أي مفاتيح سرية في GitHub.

لا تستخدم `service_role` في المتصفح أو في أي متغير يبدأ بـ `NEXT_PUBLIC`.

## نظام تسجيل الدخول والصلاحيات

- تسجيل الدخول يتم باستخدام Supabase Authentication.
- التسجيل العام للمستخدمين معطّل.
- صلاحية المالك تُحدد من جدول `public.owners`.
- يتم التحقق من صلاحية المالك باستخدام الدالة `is_owner()` في Supabase.
- لا يعتمد التحقق من صلاحية المالك على `OWNER_EMAIL`.
- لا يستطيع المستخدم العادي الوصول إلى لوحة التحكم.

عند إضافة مالك جديد:
1. أنشئ حسابه من Supabase Authentication.
2. أضف معرّف المستخدم (UID) إلى جدول `public.owners` باستخدام إجراء إداري آمن في Supabase SQL Editor.

## التشغيل المحلي

1. ثبّت Node.js بإصدار 20.9 أو أحدث.
2. نفّذ:

   `npm install`

3. أنشئ ملف `.env.local` في جذر المشروع.
4. أضف المتغيرين:

   `NEXT_PUBLIC_SUPABASE_URL=`

   `NEXT_PUBLIC_SUPABASE_ANON_KEY=`

5. شغّل المشروع:

   `npm run dev`

6. افتح:

   `http://localhost:3000`

## إعداد عناوين المصادقة

أثناء التطوير المحلي:

- Site URL: `http://localhost:3000`
- Redirect URLs: `http://localhost:3000/**`

يجب تحديث هذه القيم عند اختيار الاستضافة والدومين النهائيين.

## البناء والتحقق

لتجربة بناء المشروع:

`npm run build`

## ملاحظات أمنية

- لا ترفع `.env.local` إلى GitHub.
- لا تشارك كلمات المرور أو مفاتيح Supabase السرية.
- لا تضع `service_role` في كود الواجهة الأمامية.
- يجب أن تتحقق الصفحات والعمليات الحساسة من صلاحية المالك على الخادم.
