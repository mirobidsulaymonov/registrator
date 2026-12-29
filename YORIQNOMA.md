# Universitet o‘quv bo‘limi tizimi: o‘rnatish va ishlatish

## Avvalgi versiyani o‘rnatgan bo‘lsangiz
`supabase/01_baza.sql` ni o‘sha loyihada yana bir marta ishga tushiring (ma’lumot o‘chmaydi) va saytdagi fayllarni yangisiga almashtiring. `config.js` ingizni saqlab qoling.

## 1. Yangi baza
Bepul tarifda ko‘pi bilan 2 ta faol loyiha bo‘ladi: joy bo‘lmasa, keraksizini pauza qiling.
1. supabase.com → **New project**. Bu eski Registrator va Audiokitobdan alohida, yangi loyiha bo‘lsin.
2. **SQL Editor** → `supabase/01_baza.sql` faylining hammasini qo‘ying → **Run**.
3. Ixtiyoriy: 2026/2027 o‘quv jarayoni jadvali (205 qator) kerak bo‘lsa, `supabase/02_oquv_jarayoni_2026_2027.sql` ni ham ishga tushiring.

## 2. Email orqali ro‘yxatdan o‘tish
O‘qituvchi va mudir kodsiz, emaili orqali ulanadi. Shu tartibda sozlang:
1. Tizim uchun yangi Gmail oching, 2 bosqichli himoyani yoqing va https://myaccount.google.com/apppasswords da **ilova paroli** yarating (16 belgi).
2. Supabase: **Authentication → Emails → SMTP Settings → Enable custom SMTP**. Host `smtp.gmail.com`, Port `465`, Username va Sender email — o‘sha Gmail, Password — ilova paroli (probelsiz).
3. **Authentication → Rate Limits**: soatlik xat sonini oshiring.
4. **Authentication → URL Configuration → Site URL**: sayt manzili (oxiridagi `/` bilan).
5. Eng oxirida **Sign In / Providers → Confirm email** ni yoqing va yoqiq qoldiring. U o‘chiq bo‘lsa, hech kim emaili bo‘yicha ulanmaydi (faqat kod bilan).

## 3. config.js
**Project Settings → API Keys** dan ikki qiymatni yozing:
```
const SUPABASE_URL = 'https://xxxx.supabase.co';
const SUPABASE_KEY = 'sb_publishable_...';
```
`sb_secret_...` kalitni hech qayerga yozmang va hech kimga yubormang.

## 4. Saytga joylash
Papkadagi hamma faylni GitHub repozitoriysiga yuklang → **Settings → Pages → Deploy from a branch → main / root**.
Eski registrator manzilida ochilsin desangiz, `registrator` repozitoriysidagi eski fayllarni shularga almashtiring (avval nusxasini saqlab qo‘ying).

## 5. Birinchi administrator
1. Saytda o‘zingiz ro‘yxatdan o‘ting.
2. SQL Editor’da: `select public.admin_qil('sizning@email.uz');`
3. Sahifani yangilang.

## 6. Ish tartibi
**O‘quv bo‘limi**
1. *Yillar va sozlamalar*: o‘quv yili, universitetga kelgan jami soat va **yuklama me’yorlari** (guruh 25, laboratoriya 20, oqim chegarasi, kurs ishi, bitiruv, nazorat, ochiq dars, malaka 144, haftada 5 kun, semestrda 15 hafta).
2. *Ma’lumotnomalar*: fakultet va dekanlar, kafedralar, yo‘nalishlar, o‘qituvchilar, **kontingent** (yo‘nalish va kursdagi talaba soni), lavozim normalari, **auditoriyalar**, **dars vaqtlari** (kechki ta’lim 2-smena).
3. *O‘quv reja*: fayldan yuklang. Kurs ishi bor fanlarda “Kurs ishi” ustuniga “bor” deb yozing.
4. *O‘quv reja → Talaba sonidan hisoblash*: guruh, kichik guruh, oqim va soatlar chiqadi. Bitta fanda qo‘lda tuzatish uchun “Tahrirlash”.
5. *Kafedralarga taqsimlash*. O‘qituvchilar ro‘yxatida email va “Tizimdagi roli” yozilgan bo‘lsin, keyin *Foydalanuvchilar → O‘qituvchilarni taklif qilish*.
6. Kafedralar soatlarni o‘qituvchilarga bergach: *Dars jadvali → Avtomatik tuzish*. Darsni bosib ko‘chirish va qulflash mumkin. Tayyor bo‘lgach *E’lon qilish*.
7. Haftada bir marta *Yillar va sozlamalar → Zaxira nusxani olish*.

**Kafedra mudiri**: *Fan tanlash* bo‘limida umumiy bazadan o‘z fanlarini oladi (olingan fanni boshqa kafedra ololmaydi), soatlarni o‘qituvchilarga beradi, malaka va ochiq darsni kiritadi, dasturga tuzuvchi tayinlaydi, tayyor dasturni tasdiqlaydi yoki qaytaradi.

**O‘qituvchi**: kirish oynasida “O‘qituvchi”ni tanlab, ro‘yxatdagi emaili bilan ro‘yxatdan o‘tadi va xatdagi havolani bosadi. Yuklamasini va jadvalini ko‘radi, fan dasturini yozadi.

**Talaba**: kodsiz ro‘yxatdan o‘tadi, guruhini tanlaydi. O‘z fanlari, soatlari, dars jadvali va tasdiqlangan dasturlarni ko‘radi.

**Xatoni bekor qilish**: sahifa tepasidagi *↶ Bekor qilish* tugmasi (Ctrl+Z) oxirgi amalingizni qaytaradi, qayta bossangiz, undan oldingisini. Amallar 2 kun saqlanadi. Yozuvni shu orada boshqa odam o‘zgartirgan bo‘lsa, bekor qilinmaydi. Fan dasturi muharririda *Orqaga* va *Oldinga* tugmalari bor.

## 7. Hisoblash qoidalari
- Guruhlar soni = talaba soni ÷ 25, yuqoriga yaxlitlanadi, talabalar teng bo‘linadi: 35 → 18 + 17.
- Laboratoriyada 20 tadan ko‘p talabali guruh bo‘linadi: 25 → 13 + 12.
- Oqim: fani, ta’lim shakli, semestri, ma’ruza soati va kafedrasi bir xil yo‘nalishlar birlashadi. Ma’ruza soati bitta yo‘nalishda hisoblanadi, qolganlarida “birga” deb turadi. Oqim chegarasi yozilmasa, hammasi bitta oqimga tushadi. Mavzular ham bir xilligini tizim tekshira olmaydi: bir xil bo‘lmasa, “Tahrirlash”da “Alohida o‘tiladi”ni tanlang.
- Jami yuklama = ma’ruza × oqim + (amaliy + seminar) × guruh + laboratoriya × kichik guruh + kurs ishi + nazorat + bitiruv + boshqa.
- Malaka oshirish va ochiq dars o‘qituvchining o‘z yuklamasiga qo‘shiladi, universitetga kelgan soatga kirmaydi.

## 8. Dars jadvali qoidalari
- Bitta juftlik 2 soat. 15 haftada 30 soat haftada 1 marta, 15 soat ikki haftada 1 marta (toq yoki juft hafta), 60 soat haftada 2 marta.
- O‘qituvchi, guruh va auditoriya bir vaqtda ikki joyda bo‘lmaydi, buni baza ham tekshiradi. Xona sig‘imi va turi hisobga olinadi. Ikki kichik guruh bir vaqtda turli xonada o‘qishi mumkin.
- Sirtqi va masofaviy ta’lim sessiya bilan o‘qigani uchun haftalik jadvalga kirmaydi.

## 9. Talabalar, tasdiqlash va hisobotlar
- **Talabalar ro‘yxati** (faqat o‘quv bo‘limi ko‘radi): Excel ustunlari F.I.Sh., Talaba ID, Yo‘nalish (shifri bilan), Ta’lim shakli, Kurs, Guruh. *Guruhsizlarni guruhlarga taqsimlash* 25 tadan bo‘ladi, qo‘lda ko‘proq o‘tkazish mumkin. Guruh va kontingent soni o‘zi yangilanadi, keyin *Yuklamani hisoblash*ni bosing.
- **Yangi o‘quv yili**: yilni qo‘shing → *Talabalar → Keyingi yilga o‘tkazish* → *Yillar va sozlamalar → Rejani boshqa yilga nusxalash*. 5 yillik yo‘nalishlarda “O‘qish muddati”ga 5 yozing.
- **Kafedra yuklamasini tasdiqlash**: mudir hamma soatni taqsimlab, *Tasdiqlashga yuborish*ni bosadi → o‘quv bo‘limi tasdiqlaydi yoki qaytaradi → o‘qituvchi *Tanishdim*ni bosadi. Yuborilgan taqsimot qulflanadi.
- **Yuklama balansi**: norma = lavozim normasi × stavka. *Qolgan soatlarni avtomatik taqsimlash* taklif beradi, saqlashdan oldin tekshiring.
- **Topshiriqlar**: o‘quv bo‘limi → mudir yoki o‘qituvchi, mudir → o‘z o‘qituvchisi. Hujjat havola (masalan, Google Drive) orqali biriktiriladi.
- **Hisobotlar**: chop etish, PDF, Word, Excel.

## 10. O‘chirish va unvonlar
- **O‘chirish**: Ma’lumotnomalar yoki O‘quv rejada *Tahrirlash → O‘chirish*. Tizim avval nima birga o‘chishini ko‘rsatadi. Xato bo‘lsa, *↶ Bekor qilish* 2 kun ishlaydi. Yopilgan yillar himoyalangan.
- **Foydalanuvchini olib tashlash**: *Foydalanuvchilar → O‘chirish*. Hisob butunlay o‘chadi va qaytarilmaydi, o‘qituvchining soatlari ro‘yxatda qoladi.
- **Unvonlar**: dekanniki *Fakultetlar*da, mudirniki *Kafedralar*da. Dekan unvoni fan dasturi muqovasiga, mudirniki hisobot imzosiga chiqadi.
- **Adashib berilgan fan**: *O‘qituvchilarga taqsimlash* yoki o‘qituvchi yuklamasi sahifasida *Almashtirish* yoki *Olib tashlash*. Yuklama tasdiqlashga yuborilgan bo‘lsa, avval qaytarib olinadi.

## 11. Nima yuklamaga kiradi
- **Kiradi**: ma’ruza, amaliy, seminar, laboratoriya, kurs ishi, bitiruv ishi, ochiq dars, to‘g‘ridan-to‘g‘ri malaka oshirish (144 soat). Yakuniy nazorat ham kiradi: kerak bo‘lmasa, *Yillar va sozlamalar*da me’yoriga 0 yozib, yuklamani qayta hisoblang.
- **Kirmaydi**: mustaqil ta’lim, muqobil va masofaviy malaka oshirish. Ular faqat qayd etiladi.

## 12. Laboratoriyani bo‘lish
- *O‘qituvchilarga taqsimlash* → fan → **Laboratoriyani bo‘lish**. Har bir guruhning kichik guruhlariga alohida o‘qituvchi tanlanadi. “Hammasiga birdan” qatori butun ustunni to‘ldiradi.
- Guruh bir vaqtda bo‘linadi, shuning uchun bitta o‘qituvchi bitta guruhning ikkala kichik guruhini ola olmaydi. Shunday taqsimot tasdiqlashga ham yuborilmaydi.
- Dars jadvalida kichik guruhlar imkon boricha bir vaqtga, turli xonaga qo‘yiladi: kamida ikkita laboratoriya xonasi kiriting.

## 13. Yuklama qanday hisoblanadi
Ma’ruza × oqim + (amaliy + seminar) × guruh + laboratoriya × kichik guruh + kurs ishi + nazorat + bitiruv + boshqa. Har bir fan tagida shu hisob yozib turiladi. Mustaqil ta’lim × guruh alohida ko‘rsatiladi va yuklamaga kirmaydi.
- *Talaba sonidan hisoblash* oynasida “Ma’ruza qanday o‘qiladi”: oqim bilan yoki har guruhga alohida.
- *Yillar va sozlamalar*: “Yakuniy nazorat: bir guruhga soat” yoki “bir talabaga soat”. Ikkalasi yozilsa, qo‘shiladi.
