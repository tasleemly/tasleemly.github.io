# publish/ — بوابة النشر

`verify-package.py` بتقارن الحزمة (أو شجرة الـPR) بالموقع اللايف بايت ببايت، وبتقبل بس التغييرات المسمّاة.

## الاستخدام

```
python3 publish/verify-package.py --package PKG.zip --allow changes:pairs.json
python3 publish/verify-package.py --package .        --allow changes:publish-allow.json   # من الـPR
python3 publish/verify-package.py --package PKG.zip --allow none                          # مفيش تغيير مسموح
python3 publish/verify-package.py --package PKG.zip --allow none --allow new:articles/x.html   # ملف جديد مصرّح باسمه
python3 publish/verify-package.py --package PKG.zip --base-dir /tmp/main-tree --allow none      # مقارنة بشجرة main
```

**الأساس واحد بالظبط:** `--base` (اللايف) أو `--base-dir` (شجرة محلية) — مش الاتنين مع بعض. لو اتبعتوا مع بعض السكربت بيرفض وينهي بـ`exit 2`، ومش بيقارن بحاجة. `--base` من غير سلاش في الآخر بيضيفه السكربت.

**ملف جديد لازم يتسمى:** أي ملف في الحزمة مش موجود في الأساس = **رفض**، إلا لو اتسمى بالحرف في `--allow new:<path>` (أو `--allow new-files:<list.json>` قايمة). وقتها الحكم عليه `new-file` وبيتحسب في «ملفات جديدة مصرّح بها». مفيش أي مسار بيتخطى الملف بصمت.

**الحذف كمان لازم يتسمى (قاعدة ١٦ ديسمبر ١٢:٣٧ — فراغ لقه IT في مراجعة #12):** السكربت بيلف على ملفات الأساس كمان، وأي ملف موجود في الأساس ومش في الحزمة = **رفض**، إلا لو اتسمى في `--allow del:<path>` (أو `--allow del-files:<list.json>`). قبل كده كان بيفحص ملفات الحزمة بس — يعني حزمة فيها ملف واحد من أصل ١٠٧ كانت بتعدّي PASS، والـ١٠٦ الناقصين محدش بيسأل عنهم. بوابة بتسمح تحذف الموقع مش بوابة.
**الحذف بيتفحص بس مع `--base-dir`** (شجرة محلية ممكن تتعدّ). على أساس URL مفيش طريقة تعدّ ملفات الموقع اللايف، والسكربت بيقول كده في المخرجات بدل ما يسكت.

`pairs.json` / `publish-allow.json` = `[["<النص القديم بالحرف>", "<النص الجديد بالحرف>"], ...]`
الحزمة لازم تساوي اللايف بعد تطبيق القايمة بالظبط. أي حرف زيادة = رفض (`exit 1`).

`--allow footer` موجودة لكن **مش الافتراضي**: بتقبل أي تغيير جوه `<footer>`، وده أوسع من اللازم.

## في الـCI

`.github/workflows/publish-gate.yml` بيشتغل على كل PR لـ`main` وبينادي نفس السكربت على شجرة الـPR.
لو `publish-allow.json` مش موجود، الوضع الافتراضي إن **أي فرق = رفض**.

**قاعدة ١٦ ديسمبر ١٢:٢٠ — الأساس هو `main` مش اللايف:** الـworkflow بيعمل `git archive origin/main` في مجلد مؤقت وبيمرّره بـ`--base-dir`. السبب: اللايف بيتأخر دقيقة–دقيقتين بعد الدمج (بناء Pages)، فحزمة كانت هتتقاس على حالة قديمة. المقارنة على شجرة `main` وقت الفحص مالهاش نافذة زمنية.

**قاعدة ١٦ ديسمبر ١٢:٢٦ — مراجعة مستقلة لملفات البوابة:** أي PR بيلمس `publish/` أو `.github/` بيتطلب مراجعة مسؤول تقني (IT) قبل الدمج، والمراجعة تتكتب في سجل النشر باسم المراجع. المراجعة الأولى (PR #11) لقت ٣ عيوب في السكربت وصلحهم في PR منفصل:
1. `--base` و`--base-dir` مع بعض كانوا مقبولين (الأساس بيتحدد بالترتيب) → دلوقتي `exit 2`.
2. ملف جديد (أو محذوف/مُعاد تسميته) كان بيتخطى بصمت لأن فحص «404» كان بيعتبره مطابق → دلوقتي رفض إلا بتسمية صريحة.
3. `except` كان بيمسك رسالة فيها «404» ويتخطى الملف → اتشال، وبقى استثناء مسمّى (`BaseMissing`).

**المقابل:** البوابة بتحمي الشجرة، مش اللي الناس بتشوفه. لو Pages فشل أو اتأخر، `main` واللايف بيختلفوا والبوابة مش هتمسكها — ده شغل فحص صحة الموقع (مقارنة يومية `main` ↔ اللايف).

## فحص انحراف اللايف (روتين صحة الموقع — يومي)

نفس السكربت بيقيس **`main` مقابل الموقع اللايف** (الأساس = اللايف، مفيش قايمة تغييرات):

```
git fetch origin main && git checkout origin/main -- .   # أو شجرة main نضيفة
python3 publish/verify-package.py --package . --allow none
```

- `PASS` = اللي في `main` هو اللي الناس بتشوفه.
- `FAIL` = انحراف: البناء فشل أو اتأخر أو في ملف في اللايف مش في الشجرة. السكربت بيطبع الملفات والمقطع.
- ده مش شغل البوابة (البوابة بتحمي الشجرة) — ده بيحمي اللي المستخدم بيشوفه.

**حدود البوابة (بصراحة):** السكربت بيفحص بس `.html` و`.css` و`.js` و`.json` و`.xml` و`.txt`. ملفات `publish/*.py` و`.github/*.yml` **برّه نطاق الفحص** — عشان كده البوابة بتعدّي على تغيير في البوابة نفسها، وده بالظبط اللي خلّى #11 يعدّي بلا فحص. الضابط الحقيقي على الملفات دي هو مراجعة IT، مش الـworkflow.

**الحزمة = الشجرة كاملة. زيب فيه الملفات المتغيّرة بس هيترفض كأنه حذف لكل الباقي، وده مقصود.**

## اختبارات المراجعة المستقلة — ٨ حالات، أوامر حرفية (من IT، مجرّبة على `main`)

**مين ينفذها:** المراجع (IT) أو بديله (مالك المحتوى والنشر) قبل أي دمج يلمس `publish/` أو `.github/`.
**قاعدة:** رقم `N` في المخرجات = عدد ملفات الشجرة (بيتغيّر مع الوقت) — **متقارنوش بالأرقام المحفوظة هنا، اقارنه بعدد ملفات `--base-dir` اللي بنيته**.
**المجموع المطلوب:** ٤ حالات FAIL · ٣ حالات PASS · ١ حالة exit 2. **أي انحراف = ممنوع الدمج.**

### التحضير (مرة واحدة)

```bash
git fetch origin main
rm -rf /tmp/gate-base /tmp/gate-full /tmp/gate-mod /tmp/gate-del
mkdir -p /tmp/gate-base
git archive origin/main | tar -x -C /tmp/gate-base
cp -r /tmp/gate-base /tmp/gate-full
cp -r /tmp/gate-base /tmp/gate-mod
cp -r /tmp/gate-base /tmp/gate-del
```

### ١) شجرة كاملة مطابقة → لازم PASS

```bash
python3 publish/verify-package.py --package /tmp/gate-full --base-dir /tmp/gate-base --allow none
```
**متوقع:** `exit 0` · `الحكم: PASS` · `مطابقة للأساس` = نفس عدد `ملفات`.

### ٢) ملف واحد معدّل → لازم FAIL

```bash
sed -i 's#</title># | X</title>#' /tmp/gate-mod/hosp-act.html
python3 publish/verify-package.py --package /tmp/gate-mod --base-dir /tmp/gate-base --allow none
```
**متوقع:** `exit 1` · `الحكم: FAIL` · سطر `✗ hosp-act.html` و«file differs at byte».

### ٣) ملف محذوف → لازم FAIL وبيسمّي الملف

```bash
rm /tmp/gate-del/hosp-ath.html
python3 publish/verify-package.py --package /tmp/gate-del --base-dir /tmp/gate-base --allow none
```
**متوقع:** `exit 1` · `✗ hosp-ath.html` · «missing from the package (deletion)».

### ٤) نفس الحذف مصرّح به → لازم PASS

```bash
python3 publish/verify-package.py --package /tmp/gate-del --base-dir /tmp/gate-base --allow del:hosp-ath.html
```
**متوقع:** `exit 0` · `الحكم: PASS` · «حذف مصرّح به: 1».

### ٥) ملف جديد من غير تسمية → لازم FAIL

```bash
echo '<html>n</html>' > /tmp/gate-full/brand-new.html
python3 publish/verify-package.py --package /tmp/gate-full --base-dir /tmp/gate-base --allow none
```
**متوقع:** `exit 1` · `✗ brand-new.html` · «new/renamed/broken».

### ٦) نفس الملف مسمّى → لازم PASS

```bash
python3 publish/verify-package.py --package /tmp/gate-full --base-dir /tmp/gate-base --allow new:brand-new.html
```
**متوقع:** `exit 0` · `الحكم: PASS` · «جديدة مصرّح بها: 1».

### ٧) أساسين مع بعض → لازم exit 2 ومفيش فحص

```bash
python3 publish/verify-package.py --package /tmp/gate-full --base https://example.invalid --base-dir /tmp/gate-base --allow none
```
**متوقع:** `exit 2` · `ERROR: --base and --base-dir are mutually exclusive` · **مفيش أي حكم**.

### ٨) مجلد أساس مش موجود → لازم FAIL (مش تخطّي)

```bash
python3 publish/verify-package.py --package /tmp/gate-full --base-dir /tmp/does-not-exist --allow none
```
**متوقع:** `exit 1` · `الحكم: FAIL` · كل الملفات مرفوضة (مفيش «مطابق»).

### تنظيف

```bash
rm -rf /tmp/gate-base /tmp/gate-full /tmp/gate-mod /tmp/gate-del
```

### اللي بيثبتوه (لو أي واحدة اتغيرت، البوابة اتغيرت)

| الحالة | اللي بتمنعه |
|---|---|
| ١ | بوابة بترفض كل حاجة (بتفشل دايمًا = مش بوابة) |
| ٢ | تعديل محتوى من غير تسمية |
| ٣ + ٤ | حذف صفحة من غير تسمية |
| ٥ + ٦ | إضافة صفحة من غير تسمية |
| ٧ | أساس ملتبس بيعدّي في صمت |
| ٨ | فحص بيموت مفتوح لما الأساس يضيع |

**مين يراجع:** IT (المراجع الأساسي) · **البديل:** مالك المحتوى والنشر.
**قاعدة:** لو الاتنين مش موجودين، التغيير يستنى. **البوابة اللي بتمر بمراجعة شكلية أسوأ من بوابة متوقفة.**
**وممنوع الكاتب والمراجع يكونوا نفس الشخص في نفس اليوم** — ومين راجع يتسجل في سجل النشر.

### ٩–١٢) اختبارات القايمة الحقيقية (أضيفت ١٦ ديسمبر بعد ما البوابة رفضت PR #14)

**السبب:** الثمانية اللي فوق كلهم بيستخدموا خيارات الأداة (`--allow none` · `new:` · `del:`) — **مفيش واحد فيهم فيه `publish-allow.json`**. فالبوابة عدّت على مسار مش مسلوك، ولما جه أول نشر حقيقي رفضته: كانت بتقرا القايمة كمدخل وبتفحصها كمان كمحتوى، فالقايمة كان لازم تسمّح نفسها.

```bash
git fetch origin main
rm -rf /tmp/gate-base /tmp/gate-pr && mkdir -p /tmp/gate-base
git archive origin/main | tar -x -C /tmp/gate-base
cp -r /tmp/gate-base /tmp/gate-pr
```

**٩) حزمة حقيقية: ملف محتوى متغيّر + القايمة بتسمّيه → لازم PASS**

```bash
sed -i 's#</title># | X</title>#' /tmp/gate-pr/hosp-act.html
python3 -c "import json;print(json.dumps([['</title>',' | X</title>']],ensure_ascii=False))" > /tmp/gate-pr/publish-allow.json
python3 publish/verify-package.py --package /tmp/gate-pr --base-dir /tmp/gate-base --allow changes:/tmp/gate-pr/publish-allow.json
```
**متوقع:** `exit 0` · `PASS` · `تغيير مقبول: 1` · **و`publish-allow.json` نفسه مش محسوب في عدد الملفات.**

**١٠) نفس الحزمة بقايمة فاضية → لازم FAIL**

```bash
echo '[]' > /tmp/gate-pr/publish-allow.json
python3 publish/verify-package.py --package /tmp/gate-pr --base-dir /tmp/gate-base --allow none
```
**متوقع:** `exit 1` · `✗ hosp-act.html` · «no change allowed».

**١١) زوج أصله مش موجود في الأساس → لازم FAIL، مش تخطّي**

```bash
python3 -c "import json;print(json.dumps([['NOT-IN-BASE-TEXT','x']],ensure_ascii=False))" > /tmp/gate-pr/pairs.json
python3 publish/verify-package.py --package /tmp/gate-pr --base-dir /tmp/gate-base --allow changes:/tmp/gate-pr/pairs.json
```
**متوقع:** `exit 1` · «named change not found in the base (1 of 1 pairs)».

**١٢) قايمة أكبر من ٥٠ زوج → لازم `exit 2`**

```bash
python3 -c "import json;print(json.dumps([['a','b']]*51))" > /tmp/gate-pr/many.json
python3 publish/verify-package.py --package /tmp/gate-pr --base-dir /tmp/gate-base --allow changes:/tmp/gate-pr/many.json
```
**متوقع:** `exit 2` · «above the hard limit of 50».

**وشرط على المخرج في الحالة ٩:** البوابة **بتطبع كل زوج** («التغييرات المسمّاة (N)» + سطر لكل زوج) — عدد مش بيتقرا، وزوج بيتقرا.

**ومراجعة `publish-allow.json` جزء من مراجعة الـPR، مش استثناء منها:** البوابة تقدر تتأكد إن المحتوى = الأساس + القايمة، **بس مش تقدر تعرف إن القايمة معقولة** — دي عين المراجع.

## قاعدة ١٦ ديسمبر ١:١٤ — اعتماد بصمة ≠ اعتماد تعديل

**اعتماد بصمة ≠ اعتماد تعديل.** أي تغيير بعد الاعتماد، حتى كلمة، بيرجّع الملف للبوابة تاني. البوابة عدّت لأنها بتقارن بالحزمة مش بالسجل — **الاتنين لازم يتطابقوا.** وبعد النشر: **البصمة اللي بتتسجل هي بصمة الصفحة الحية، مقيسة من الصفحة نفسها، مش من تقرير الناشر.** تقرير الناشر إثبات، مش اعتماد.

## قاعدة ١٦ ديسمبر ١:١٥ — كل صف سجل جنبه نسخة من الملف

**كل صف في سجل النشر لازم يكون جنبه نسخة من الملف المنزّل في `evidence/`.** صف على بصمة ملف مش محفوظ = ادعاء، مش سجل. آخر عمود في شيت سجل النشر بياخد لينك الملف في `evidence/`، ومفيش صف من غير لينك أو سبب مكتوب ليه مش موجود.

## طبقة البايتات — قاعدة ١٦ ديسمبر ١٦:٣٠

**البوابة كانت بتقرا النص بس** (`.html` `.css` `.js` `.json` `.xml` `.txt`)، فأي ملف تاني — صورة، خط، workflow، أو سكربت البوابة نفسه — كان بيعدّي من غير فحص خالص: **١٤ ملف في الشجرة كانوا بره الفحص، منهم `publish/verify-package.py` و`.github/workflows/publish-gate.yml`.**

**القاعدة دلوقتي:**
1. **كل ملف في الشجرة بيتقارن بالبايتات** (sha256)، بغض النظر عن امتداده.
2. **الملف النصي** بيتفحص بالزوج المسمّح زي قبل.
3. **الملف اللي مش نصي (أو أي ملف مش داخل في قايمة النص)** لازم يتسمّى **بالمسار والهاش** في `publish-allow.json`:
```json
{"changes": [["نص قديم","نص جديد"]],
 "files": [{"path": "assets/fonts/x.woff2", "sha256": "<64 hex>"}]}
```
القايمة القديمة (مصفوفة أزواج لوحدها) لسه مقبولة.
4. **البوابة بتطبع في كل تشغيل: `ملفات في الشجرة: N · اتنفحصت: M · مش اتنفحصت: K`. ولو `K > 0` ⇒ فشل (`exit 2`).** الملف الواحد اللي مش متفحوص بيفشّل التشغيل — مش تحذير.
5. **السماح بالإسم لوحده مش كفاية:** الهاش لازم يطابق الملف اللي في الحزمة. لو الملف اتغيّر بعد ما اتسمّى، البوابة بترفض.

**اختبار ١٣ — صورة جديدة مش مسمّاة ⇒ `exit 1`**
```bash
cp assets/logo-lockup.png /tmp/pk/assets/new-img.png
python3 publish/verify-package.py --package /tmp/pk --base-dir /tmp/base-tree --allow none
```
**متوقع:** `file is absent from the base (new) and not named with path+sha256 in the allowlist`.

**اختبار ١٤ — نفس الصورة مسمّاة بالهاش ⇒ PASS**
```bash
SHA=$(sha256sum /tmp/pk/assets/new-img.png | cut -d' ' -f1)
printf '[{"path":"assets/new-img.png","sha256":"%s"}]' "$SHA" > /tmp/f.json
python3 publish/verify-package.py --package /tmp/pk --base-dir /tmp/base-tree --allow files:/tmp/f.json
```

**اختبار ١٥ — صورة موجودة اتغيّر بايت واحد ⇒ `exit 1`** (`file bytes differ from the base and are not named with path+sha256`).

**اختبار ١٦ — تشغيل من غير `--base-dir` ⇒ `exit 2`** لأن مقارنة البايتات مش ممكنة، و`مش اتنفحصت` بيبقى أكبر من صفر.
