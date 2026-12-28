# Universitet o‘quv bo‘limi tizimi: o‘rnatish va ishlatish

## Avvalgi versiyani o‘rnatgan bo‘lsangiz
`supabase/01_baza.sql` ni o‘sha loyihada yana bir marta ishga tushiring (ma’lumot o‘chmaydi) va saytdagi fayllarni yangisiga almashtiring. `config.js` ingizni saqlab qoling.

## 1. Yangi baza
Bepul tarifda ko‘pi bilan 2 ta faol loyiha bo‘ladi: joy bo‘lmasa, keraksizini pauza qiling.
1. supabase.com → **New project**. Bu eski Registrator va Audiokitobdan alohida, yangi loyiha bo‘lsin.
2. **SQL Editor** → `supabase/01_baza.sql` faylining hammasini qo‘ying → **Run**.
3. Ixtiyoriy: 2026/2027 o‘quv jarayoni jadvali (205 qator) kerak bo‘lsa, `supabase/02_oquv_jarayoni_2026_2027.sql` ni ham ishga tushiring.

## 2. Ro‘yxatdan o‘tish sozlamasi
**Authentication → Sign In / Providers → Email**: email orqali ro‘yxatdan o‘tish yoqilgan bo‘lsin.
- Supabase’ning o‘z pochta xizmati juda kam xat yuboradi. O‘qituvchilar ko‘p bo‘lgani uchun yo o‘z SMTP pochtangizni ulang, yo **Confirm email** ni o‘chiring. O‘chirilsa ham begona odam vakolat ololmaydi: vakolat faqat kirish kodi yoki o‘quv bo‘limi orqali beriladi.
- **URL Configuration → Site URL** ga saytingiz manzilini yozing (parolni tiklash havolasi uchun).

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
5. *Kafedralarga taqsimlash*, keyin *Foydalanuvchilar → Kirish kodlari*.
6. Kafedralar soatlarni o‘qituvchilarga bergach: *Dars jadvali → Avtomatik tuzish*. Darsni bosib ko‘chirish va qulflash mumkin. Tayyor bo‘lgach *E’lon qilish*.
7. Haftada bir marta *Yillar va sozlamalar → Zaxira nusxani olish*.

**Kafedra mudiri**: soatlarni o‘qituvchilarga beradi, malaka va ochiq darsni kiritadi, dasturga tuzuvchi tayinlaydi, tayyor dasturni tasdiqlaydi yoki qaytaradi.

**O‘qituvchi**: kirish oynasida “O‘qituvchi”ni tanlab, kodi bilan ro‘yxatdan o‘tadi. Yuklamasini va jadvalini ko‘radi, fan dasturini yozadi.

**Talaba**: kodsiz ro‘yxatdan o‘tadi, guruhini tanlaydi. O‘z fanlari, soatlari, dars jadvali va tasdiqlangan dasturlarni ko‘radi.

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
