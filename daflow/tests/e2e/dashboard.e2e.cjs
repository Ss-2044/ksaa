/**
 * Dashboard end-to-end test (Arabic UI): login, every page, key actions, permissions, signup.
 *   npm run build && ALLOW_LOCALHOST_URLS=true npm start
 *   npm run test:e2e:dashboard            # screenshots go to ./test-results
 * Adds test data to the demo merchant — run `npm run db:seed` afterwards.
 */
const { createRequire } = require("node:module");
const { chromium } = createRequire(__filename)("playwright");
const fs = require("fs");
const VIEWER=`viewer${Date.now()}@example.org`;const B=process.env.BASE_URL??'http://localhost:3000', out=process.argv[2]??'test-results';fs.mkdirSync(out,{recursive:true});
const log=(...a)=>console.log('•',...a);
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1440,height:900},acceptDownloads:true});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(p.url()+' '+e.message));
p.on('response',r=>{if(r.status()>=500)errs.push('HTTP '+r.status()+' '+r.url())});
p.on('console',m=>{if(/Content Security Policy|Refused to/i.test(m.text()))errs.push('CSP: '+m.text().slice(0,200))});
const shot=async n=>{await p.waitForTimeout(600);await p.screenshot({path:`${out}/${n}.png`,fullPage:true})};
const go=async u=>{await p.goto(B+u,{waitUntil:'load'});};

// Login
await go('/login');await p.fill('input[name=email]','demo@daflow.sa');await p.fill('input[name=password]','Demo@12345');
await p.click('button[type=submit]');await p.waitForURL('**/dashboard',{waitUntil:'commit'});log('login ok');

// Payments + filter + detail with failover
await go('/dashboard/payments?gateway=GEIDEA&status=SUCCEEDED&method=MADA');
log('filtered count:',await p.locator('h2').first().innerText());await shot('p-payments');
await go('/dashboard/payments?q=ORD-10000');log('search rows:',await p.locator('tbody tr').count());
const pid=(await p.locator('tbody a').first().getAttribute('href'));
// find a failover payment
await go('/dashboard/payments');
const fo=p.locator('tbody tr', {hasText:'تحويل تلقائي'}).first();
await fo.locator('a').click();await p.waitForURL('**/payments/**',{waitUntil:'commit'});await p.waitForSelector('ol li');
log('detail attempts:',await p.locator('ol li').count());await shot('p-detail');

// CSV export
const [dl]=await Promise.all([p.waitForEvent('download'),p.evaluate(()=>{location.href='/api/dashboard/payments/export?gateway=TAP&from=2026-11-25'})]);
const csv=fs.readFileSync(await dl.path(),'utf8');log('csv lines:',csv.split('\r\n').length,'bom:',csv.charCodeAt(0)===0xFEFF,'header:',csv.split('\r\n')[0].slice(1,60));

// Gateways: update keys
await go('/dashboard/gateways');
await p.locator('section',{hasText:'ميسر'}).getByRole('button',{name:'تحديث المفاتيح'}).click();
await p.fill('input[name=publishableKey]','pk_test_moyasar_ABCD1234');await p.fill('input[name=secretKey]','sk_test_super_secret_value');
await p.getByRole('button',{name:'حفظ'}).click();await p.waitForSelector('text=تم ربط البوابة');
log('gateway hint:',await p.locator('section',{hasText:'ميسر'}).locator('p.text-xs').first().innerText());await shot('p-gateways');

// Routing: create rule, move up, toggle
await go('/dashboard/routing?new=1');
await p.fill('input[name=name]','Apple Pay ← تاب');await p.locator('label',{hasText:'Apple Pay'}).click();
await p.locator('label',{hasText:'بوابة محددة'}).click();await p.selectOption('select[name=gateway]','TAP');
await p.locator('select[name=fallbacks]').first().selectOption('MOYASAR');
await p.getByRole('button',{name:'حفظ'}).click();await p.waitForURL(u=>!u.search.includes('new'),{waitUntil:'commit'});await p.waitForTimeout(500);
log('rules:',await p.locator('ol > li').count());
await p.locator('ol > li').last().getByRole('button',{name:'رفع الأولوية'}).click();await p.waitForTimeout(800);
log('order:',(await p.locator('ol > li p.font-medium').allInnerTexts()).join(' | '));
await shot('p-routing');

// Fees
await go('/dashboard/fees');await shot('p-fees');

// Developers: key + webhook
await go('/dashboard/developers');
await p.fill('input[name=name]','E2E key');await p.getByRole('button',{name:'مفتاح جديد'}).click();
await p.waitForSelector('text=تم إنشاء المفتاح');log('new key:',(await p.locator('code').first().innerText()).slice(0,14)+'…');
await p.fill('input[name=url]','https://shop.example.sa/hooks');await p.getByRole('button',{name:'إضافة رابط'}).click();
await p.waitForSelector('text=سر التوقيع');log('webhook secret shown');
await p.fill('input[name=url]','http://insecure.example.com/x');await p.getByRole('button',{name:'إضافة رابط'}).click();
await p.waitForSelector('[role=alert]:has-text("HTTPS")');log('http rejected:',await p.locator('[role=alert]:has-text("HTTPS")').innerText());
await shot('p-developers');

// Settings: add viewer
await go('/dashboard/settings');
await p.fill('input[name=email]',VIEWER);await p.selectOption('select[name=role]','VIEWER');
await p.getByRole('button',{name:'إضافة مستخدم'}).click();await p.waitForSelector('text=كلمة المرور المؤقتة');
const temp=await p.locator('code').first().innerText();log('temp pw issued');
await shot('p-settings');
await go('/en/dashboard?range=7d');await p.emulateMedia({colorScheme:'dark'});await shot('p-overview-en-dark');await p.emulateMedia({colorScheme:'light'});

// Logout
await p.locator('form button[aria-label="تسجيل الخروج"], form button[aria-label="Log out"]').first().click();
await p.waitForURL('**/login',{waitUntil:'commit'});log('logged out ->',new URL(p.url()).pathname);
await go('/dashboard');log('after logout /dashboard ->',new URL(p.url()).pathname);

// Viewer: read-only
await ctx.clearCookies();
await go('/login');await p.fill('input[name=email]',VIEWER);await p.fill('input[name=password]',temp);
await p.click('button[type=submit]');await p.waitForURL('**/dashboard',{waitUntil:'commit'});
await go('/dashboard/routing');log('viewer sees read-only:',await p.locator('text=صلاحياتك للعرض فقط').count()>0,'| edit buttons:',await p.locator('button[aria-label="حذف"]').count());
const r=await p.request.get(B+'/api/dashboard/payments/export');log('viewer export status:',r.status());
await ctx.clearCookies();

// Signup → empty dashboard; other merchant's payment → 404
await go('/signup');await p.fill('input[name=name]','تاجر جديد');await p.fill('input[name=company]','متجر الاختبار');
await p.fill('input[name=email]',`new${Date.now()}@example.org`);await p.fill('input[name=password]','longpasswordnodigit');
await p.check('input[name=terms]');await p.click('button[type=submit]');await p.waitForSelector('form .text-danger');
log('weak pw rejected:',await p.locator('form .text-danger').first().innerText().catch(()=>'?'));
await p.fill('input[name=password]','Strong123pass');await p.click('button[type=submit]');
await p.waitForURL('**/dashboard',{waitUntil:'commit'});await p.waitForSelector('text=لا توجد عمليات بعد');log('new merchant empty state ok');await shot('p-empty');
const res=await p.goto(B+pid);log('other merchant payment status:',res.status());

console.log('ERRORS:',errs.length?errs:'none');await b.close();if(errs.length)process.exit(1)})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});
