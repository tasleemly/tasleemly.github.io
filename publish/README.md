# publish/ — بوابة النشر

`verify-package.py` بتقارن الحزمة (أو شجرة الـPR) بالموقع اللايف بايت ببايت، وبتقبل بس التغييرات المسمّاة.

## الاستخدام

```
python3 publish/verify-package.py --package PKG.zip --allow changes:pairs.json
python3 publish/verify-package.py --package .        --allow changes:publish-allow.json   # من الـPR
python3 publish/verify-package.py --package PKG.zip --allow none                          # مفيش تغيير مسموح
```

`pairs.json` / `publish-allow.json` = `[["<النص القديم بالحرف>", "<النص الجديد بالحرف>"], ...]`
الحزمة لازم تساوي اللايف بعد تطبيق القايمة بالظبط. أي حرف زيادة = رفض (`exit 1`).

`--allow footer` موجودة لكن **مش الافتراضي**: بتقبل أي تغيير جوه `<footer>`، وده أوسع من اللازم.

## في الـCI

`.github/workflows/publish-gate.yml` بيشتغل على كل PR لـ`main` وبينادي نفس السكربت على شجرة الـPR.
لو `publish-allow.json` مش موجود، الوضع الافتراضي إن **أي فرق عن اللايف = رفض**.

<!-- emergency-path test 2026-12-16 12:15 — will be reverted -->
