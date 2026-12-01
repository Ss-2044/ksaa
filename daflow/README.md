# دَفلو | Daflow — منصة تنسيق المدفوعات

منصة سعودية لتنسيق المدفوعات (Payment Orchestration). يربط التاجر مرة واحدة مع المنصة، فتوصله بعدة بوابات دفع (ميسر، هايبرباي، تاب، جيديا). المنصة:

- توجّه كل عملية إلى البوابة الأنسب حسب قواعد يحددها التاجر.
- تحوّل العملية تلقائياً إلى بوابة بديلة إذا فشلت (Failover).
- تعرض المبيعات والعمولات والتسويات في لوحة واحدة.

> **مهم:** المنصة لا تمسك أموال التاجر ولا تخزّن بيانات البطاقات إطلاقاً. الدفع يتم عبر صفحات البوابات نفسها (Hosted/Tokenization).

> **تغيير الاسم والهوية:** كل ما يخص الاسم والشعار والألوان موجود في ملف واحد: `src/config/site.ts`.

## حالة المشروع

| المرحلة | الحالة |
|---|---|
| 1. هيكل المشروع وقاعدة البيانات | ✅ |
| 2. الموقع التعريفي | ⏳ |
| 3. المصادقة ولوحة التحكم | ⏳ |
| 4. محرك التوجيه والـ API | ⏳ |
| 5. الأمان والاختبارات | ⏳ |

## التقنيات

- **الواجهة:** Next.js 16 (App Router) مع TypeScript و Tailwind CSS 4.
- **قاعدة البيانات:** PostgreSQL عبر Prisma 6.
- **المصادقة:** Auth.js v5.
- **اللغات:** next-intl. العربية على `/` والإنجليزية على `/en`.
- **المظهر:** الخط IBM Plex Sans Arabic، والوضع الداكن عبر next-themes.
- **الرسوم البيانية:** Recharts.
- **الاختبارات:** Vitest.

## التشغيل محلياً

المتطلبات: Node.js 20.9 أو أحدث، و PostgreSQL 14 أو أحدث.

```bash
cd daflow
npm install
cp .env.example .env        # ثم عبّئ القيم (انظر الجدول أدناه)
npm run db:migrate          # إنشاء الجداول
npm run db:seed             # تاجر تجريبي + 3 أشهر من العمليات
npm run dev                 # http://localhost:3000
```

إن لم يكن PostgreSQL مثبتاً، شغّله عبر Docker:

```bash
docker run -d --name daflow-db -p 5432:5432 \
  -e POSTGRES_USER=daflow -e POSTGRES_PASSWORD=daflow -e POSTGRES_DB=daflow postgres:16
```

### الحساب التجريبي

| | |
|---|---|
| البريد | `demo@daflow.sa` |
| كلمة المرور | `Demo@12345` |

ينشئ الـ seed أيضاً مفتاح API تجريبياً ويطبعه **مرة واحدة** في الطرفية. البيانات حتمية (deterministic)، فتظهر الأرقام نفسها عند كل تشغيل.

## متغيرات البيئة

| المتغير | الوصف |
|---|---|
| `DATABASE_URL` | رابط اتصال PostgreSQL |
| `AUTH_SECRET` | سر توقيع الجلسات. أنشئه بـ `npx auth secret` أو `openssl rand -base64 32` |
| `ENCRYPTION_KEY` | مفتاح AES-256-GCM لتشفير مفاتيح البوابات. يجب أن يكون **32 بايت بصيغة base64**: `openssl rand -base64 32` |
| `NEXT_PUBLIC_APP_URL` | الرابط العام للموقع |

> ⚠️ إذا غيّرت `ENCRYPTION_KEY` بعد حفظ مفاتيح البوابات، فلن تُفك المفاتيح المحفوظة. احفظه في مدير أسرار آمن.

## الأوامر

| الأمر | الوظيفة |
|---|---|
| `npm run dev` | خادم التطوير |
| `npm run build` / `npm start` | بناء الإنتاج وتشغيله |
| `npm run typecheck` | فحص الأنواع |
| `npm run lint` | ESLint |
| `npm test` | الاختبارات (Vitest) |
| `npm run db:migrate` | إنشاء migration وتطبيقها (للتطوير) |
| `npm run db:deploy` | تطبيق الـ migrations (للإنتاج) |
| `npm run db:seed` | تعبئة البيانات التجريبية |
| `npm run db:reset` | حذف قاعدة البيانات وإعادة إنشائها |

## هيكل المشروع

```
daflow/
├─ prisma/
│  ├─ schema.prisma      # نموذج البيانات
│  ├─ migrations/
│  └─ seed.ts            # البيانات التجريبية
├─ messages/             # ترجمات ar.json / en.json
├─ src/
│  ├─ config/site.ts     # ← الاسم والهوية (ملف واحد)
│  ├─ app/[locale]/      # الصفحات (عربي/إنجليزي)
│  ├─ components/        # مكوّنات الواجهة والشعار
│  ├─ i18n/              # إعداد اللغات والتوجيه
│  ├─ lib/               # db، التشفير، المبالغ، بيانات البوابات
│  └─ proxy.ts           # Proxy (كان اسمه middleware قبل Next 16)
└─ tests/
```

### نموذج البيانات (مختصر)

- **التاجر والمستخدمون:** `Merchant` (المنشأة)، `User`، و `Membership` (الصلاحيات: OWNER / ADMIN / DEVELOPER / VIEWER).
- **البوابات والعمولات:**
  - `GatewayConnection`: ربط التاجر ببوابة، والمفاتيح **مشفّرة**.
  - `FeeSchedule`: جدول العمولات لكل بوابة ولكل طريقة دفع.
- **التوجيه:** `RoutingRule` فيه الشروط، والاستراتيجية (الأقل عمولة / الأعلى نجاحاً / بوابة ثابتة)، وترتيب البوابات البديلة.
- **العمليات:**
  - `Payment`: العملية نفسها. المبالغ **بالهللة** (أعداد صحيحة)، ولها `idempotencyKey` فريد لكل تاجر.
  - `PaymentAttempt`: كل محاولة على بوابة، فيظهر الـ failover كمحاولات متتالية.
  - `Refund`: الاستردادات.
  - `Settlement`: التسويات.
- **للمطورين:**
  - `ApiKey`: يُخزَّن **هاش** المفتاح فقط.
  - `WebhookEndpoint` و `WebhookDelivery`: الـ Webhooks الصادرة.
  - `GatewayEvent`: الـ Webhooks الواردة من البوابات.
- **الامتثال والمبيعات:** `AuditLog` (سجل التدقيق) و `Lead` (طلبات العرض التجريبي).

> **تنبيه:** جدول العمولات الافتراضي في `src/lib/gateways-meta.ts` أرقام توضيحية للعرض فقط، وليس أسعار البوابات الرسمية.

## النشر على Vercel

1. **قاعدة البيانات:** أنشئ قاعدة PostgreSQL مُدارة، مثل Neon أو Supabase أو Vercel Postgres.
2. **المستودع:** استورد المستودع في Vercel، واضبط **Root Directory** على `daflow`.
3. **المتغيرات:** أضف متغيرات البيئة من الجدول أعلاه. استخدم قيماً جديدة لـ `AUTH_SECRET` و `ENCRYPTION_KEY`، ولا تعِد استخدام قيم التطوير.
4. **أمر البناء:** اضبط **Build Command** على:
   ```
   prisma migrate deploy && next build
   ```
5. **البيانات التجريبية (اختياري):** شغّل الـ seed مرة واحدة من جهازك على قاعدة الإنتاج:
   ```
   DATABASE_URL=... ENCRYPTION_KEY=... npm run db:seed
   ```

> إذا كانت قاعدة البيانات تستخدم connection pooling (مثل Neon)، فاستخدم رابط الـ pooled في `DATABASE_URL`.
