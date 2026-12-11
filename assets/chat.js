/* تسلملي — مساعد الموقع (الطبقة الأولى)
   ردود جاهزة من محتوى الموقع، وتحويل للنموذج أو لحسام.
   لا يعتمد على أي خدمة خارجية. */
var TL = (function () {
  'use strict';

  var ENDPOINT = 'https://script.google.com/macros/s/AKfycbwWFRf37HuV6BM8vjqBzjRyc0hoenHpAbX9SGPdyB1uOUM6y98e7QHlTJof-D_q7JGg/exec';
  var TOKEN = 'N8w-a6SgUGEmaiqDuqZHNp-E';
  var FORM_URL_AR = 'order.html';
  var FORM_URL_EN = 'order.html';

  /* ---------- تطبيع النص ---------- */
  function norm(s) {
    s = String(s || '').toLowerCase();
    s = s.replace(/[\u064B-\u0652\u0670\u0640]/g, '');      // تشكيل وتطويل
    s = s.replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
    s = s.replace(/[^\w\u0600-\u06FF\s]/g, ' ');
    return s.replace(/\s+/g, ' ').trim();
  }

  /* ---------- نوايا حسام الأربعة: تسبق أي رد ---------- */
  var HOSSAM = [
    { id: 'quote', w: [
      ['عرض سعر', 3], ['عرض السعر', 3], ['عرض رسمي', 3], ['فاتوره', 2], ['فاتورة', 2], ['quotation', 3], ['quote', 3], ['proposal', 3], ['invoice', 3],
      ['سعر محدد', 3], ['السعر النهائي', 3], ['final price', 3], ['خصم', 3], ['discount', 3]
    ] },
    { id: 'complaint', w: [
      ['شكوي', 3], ['شكوى', 3], ['اشتكي', 3], ['محدش رد', 3], ['مردش', 3], ['لم يرد', 2], ['تاخير', 2], ['استرداد', 3], ['فلوسي', 2],
      ['complaint', 3], ['refund', 3], ['nobody replied', 3], ['delay', 2]
    ] },
    { id: 'appointment', w: [
      ['جاهزين', 3], ['جاهزون', 3], ['خلصنا', 3], ['خلصت', 2], ['نحدد موعد', 3], ['موعد الزياره', 3], ['موعد الزيارة', 3],
      ['نريد الزياره', 3], ['نريد الزيارة', 3], ['حددوا موعد', 3], ['ready for the visit', 3], ['schedule a visit', 3], ['book a visit', 3], ['site visit', 2]
    ] },
    { id: 'legal', w: [
      ['قانوني', 3], ['تعاقدي', 3], ['عقد', 2], ['مسؤوليه', 2], ['مسؤولية', 2], ['تعويض', 3], ['سريه', 2], ['سرية', 2],
      ['ملكيه الملفات', 3], ['ملكية الملفات', 3], ['اتفاقيه عدم الافصاح', 3], ['عدم الافصاح', 3], ['non-disclosure', 3], ['nda agreement', 3], ['sign an nda', 3], ['liability', 3], ['contract', 3], ['confidential', 2], ['legal', 3]
    ] }
  ];

  /* ---------- النوايا المعتمدة من محتوى الموقع ---------- */
  var INTENTS = [
    { id: 'services', w: [
      ['الخدمات', 2], ['خدماتكم', 3], ['بتقدموا ايه', 2], ['services', 2], ['what do you offer', 3], ['service list', 2],
      ['بناء ملف الادله', 1], ['بناء ملف الأدلة', 1], ['تقييم فجوات', 1], ['زياره تقييميه', 1], ['زيارة تقييمية', 1], ['تحليل بيانات', 1]
    ] },
    { id: 'prices', w: [
      ['السعر', 2], ['الاسعار', 3], ['الأسعار', 3], ['بكام', 3], ['كام', 1], ['سعر', 2], ['price', 2], ['pricing', 3], ['cost', 2], ['how much', 3], ['تكلفه', 2], ['تكلفة', 2]
    ] },
    { id: 'guarantee', w: [
      ['تضمنوا', 3], ['تضمن', 3], ['ضمان', 2], ['guarantee', 3], ['guaranteed', 3], ['مضمون', 2]
    ] },
    { id: 'gahar_status', w: [
      ['معتمدين', 3], ['معتمد', 2], [' accredited', 3], ['accredited', 3], ['اعتماد رسمي', 2], ['صفه رسميه', 3], ['صفة رسمية', 3]
    ] },
    { id: 'free_assessment', w: [
      ['مجاني', 3], ['مجانا', 3], ['مجانًا', 3], ['free assessment', 3], ['free', 2], ['فحص الجاهزيه', 3], ['فحص الجاهزية', 3], ['الفحص الاولي', 2]
    ] },
    { id: 'durations', w: [
      ['مده', 3], ['مدة', 3], ['كم يوم', 3], ['كم اسبوع', 3], ['مده التنفيذ', 4], ['duration', 2], ['how long', 3], ['timeline', 2], ['تسليم', 1]
    ] },
    { id: 'patient_data', w: [
      ['بيانات المرضي', 3], ['بيانات المرضى', 3], ['بيانات مرضى', 3], ['patient data', 3], ['سجلات طبيه', 2], ['سجلات طبية', 2]
    ] },
    { id: 'payment', w: [
      ['الدفع', 3], ['ادفع', 2], ['أدفع', 2], ['payment', 3], ['pay', 2], ['دفعات', 2], ['فيزا', 2], ['card', 1]
    ] },
    { id: 'gulf', w: [
      ['الخليج', 3], ['السعوديه', 2], ['السعودية', 2], ['الامارات', 2], ['الإمارات', 2], ['قطر', 2], ['الكويت', 2], ['gulf', 3], ['saudi', 2], ['uae', 2], ['qatar', 2], ['kuwait', 2]
    ] },
    { id: 'remote', w: [
      ['عن بعد', 3], ['عن بُعد', 3], ['اونلاين', 2], ['أونلاين', 2], ['remote', 3], ['online', 2]
    ] },
    /* hossam_bio: موقوف بقرار المالك — اسم المؤسس غير منشور على الموقع، فأي سؤال عنه يتحوّل لفريق تسلملي. */
    { id: 'cbahi', w: [
      ['cbahi', 3], ['سباهي', 3], ['sabahi', 3]
    ] },
    { id: 'platform_diff', w: [
      ['الفرق بينكم', 3], ['difference', 2], ['منصه', 1], ['منصة', 1], ['platform', 2], ['self service', 3], ['خدمه ذاتيه', 2], ['خدمة ذاتية', 2],
      ['الفرق بين جاهار', 3], ['الفرق بين GAHAR', 3], ['الفرق بين الاعتماد', 3], ['جاهار والاستعداد', 3], ['GAHAR والاستعداد', 3],
      ['الاعتماد والاستعداد', 3], ['difference between gahar', 3], ['readiness vs', 3]
    ] },
    { id: 'contact', w: [
      ['تواصل', 2], ['contact', 2], ['تليفون', 3], ['رقم', 2], ['phone', 3], ['واتساب', 2], ['whatsapp', 2], ['ماسنجر', 2], ['messenger', 2], ['بريد', 1], ['email', 1]
    ] },
    { id: 'hours', w: [
      ['مواعيد', 3], ['امتي', 2], ['إمتى', 2], ['وقت الرد', 3], ['working hours', 3], ['hours', 2], ['مفتوحين', 2], ['open', 1]
    ] },
    { id: 'training', w: [
      ['تدريب', 3], ['بتدربوا', 3], ['بتدربون', 3], ['تدربوا', 2], ['تدريب الفريق', 3], ['training', 3], ['workshop', 2]
    ] },
    { id: 'identity', w: [
      ['من انت', 3], ['من أنت', 3], ['مين انت', 3], ['مين أنت', 3], ['انت مين', 3], ['انتوا مين', 3], ['انتو مين', 3],
      ['مين تسلملي', 3], ['تسلملي بتعمل ايه', 3], ['تسلملي بتعمل إيه', 3], ['بتعملوا ايه', 2], ['بتعملوا إيه', 2],
      ['عايز اعرف عنكم', 3], ['عايز أعرف عنكم', 3], ['عرفني بنفسك', 3], ['تعريف عنكم', 3], ['مين انتوا', 3], ['من انتم', 3],
      ['مين انتم', 3], ['who are you', 3], ['about you', 2], ['about tasleemly', 3], ['what is tasleemly', 3],
      ['what do you do', 3], ['tell me about you', 3], ['عن الشركه', 2], ['عن الشركة', 2], ['خبرتكم', 2]
    ] },
    { id: 'founder', w: [
      ['مين حسام', 3], ['من هو حسام', 3], ['حسام غلاب', 3], ['مين المؤسس', 3], ['المؤسس', 2],
      ['مين اللي ورا تسلملي', 3], ['مين ورا تسلملي', 3], ['اللي ورا تسلملي', 3], ['مين صاحب تسلملي', 3],
      ['مؤسس تسلملي', 3], ['حسام', 2], ['who is hossam', 3], ['founder', 3], ['who founded', 3],
      ['who is behind tasleemly', 3]
    ] },
    { id: 'facility_needs', w: [
      ['محتاجين من المنشاه', 3], ['محتاجين من المنشأة', 3], ['المطلوب من المنشاه', 3], ['المطلوب من المنشأة', 3],
      ['ايه المطلوب مننا', 3], ['إيه المطلوب مننا', 3], ['المستندات المطلوبه', 3], ['المستندات المطلوبة', 3],
      ['ايه اللي محتاجينه', 3], ['إيه اللي محتاجينه', 3], ['what do you need from us', 3], ['requirements from the facility', 3]
    ] },
    { id: 'limits', w: [
      ['مش بتعملوا ايه', 3], ['ما لا تفعلونه', 3], ['what you do not do', 3], ['حدود الخدمه', 2], ['حدود الخدمة', 2]
    ] },
    { id: 'files', w: [
      ['الملفات', 2], ['files', 2], ['ملكيه', 1], ['ownership', 2], ['تسليم الملفات', 3], ['الملفات تفضل', 3]
    ] },
    { id: 'start', w: [
      ['ازاي ابدا', 3], ['إزاي أبدأ', 3], ['كيف ابدا', 3], ['كيف أبدأ', 3], ['how to start', 3], ['ابدأ', 1], ['get started', 3], ['الخطوات', 2]
    ] },
    { id: 'facility_status', link: true, w: [
      ['منشاتي', 2], ['منشأتي', 2], ['منشاتنا', 2], ['حالتي', 2], ['هتعدي', 3], ['هيعدي', 3], ['هنعدي', 3],
      ['منشاه بعينها', 3], ['منشأة بعينها', 3], ['will we pass', 3], ['my facility', 3], ['our facility', 3]
    ] },
    { id: 'analytics', w: [
      ['مؤشرات', 2], ['kpi', 3], ['dashboard', 2], ['لوحه', 2], ['لوحة', 2], ['تقارير شهريه', 3], ['monthly report', 3]
    ] }
  ];

  /* ---------- نصوص الردود ----------
     مصدر الأرقام والمدد في الردود (لو اتغيرت على الموقع، تتغير هنا):
       أربع خدمات + ٨–١٢ صفحة + تدريب ساعة  → index.html (قسم الخدمات)
       المدد ٥–٧ أيام / ٣–٥ أسابيع / ٣–٥ أيام → pages/pricing.html
       الفحص المجاني حتى ٣١ ديسمبر ٢٠٢٦ + عشرة أسئلة → index.html و pages/order.html
       فريق من خبراء الاعتماد والجودة        → pages/about.html
     ممنوع في أي رد: «معتمدون» أو «نضمن الاعتماد» أو «شركاء GAHAR»، أو اسم أي منشأة عميل.
     قاعدة: أي رقم أو مدة في أي رد لازم يطابق الموقع بالحرف. المرجع هو الموقع مش المساعد؛
     لو رقم اتغير على الموقع يتغير هنا في نفس اليوم، ولو مش متأكد من رقم متكتبوش. */
  var A = {
    ar: {
      greeting: 'مرحبًا، أنا مساعد تسلملي. اسأل عن الخدمات أو الأسعار أو الاعتماد، وأجيب من محتوى الموقع.',
      hint: 'لا ترسل بيانات مرضى أو بيانات حساسة.',
      placeholder: 'اكتب سؤالك…',
      send: 'إرسال',
      open: 'اسأل',
      title: 'مساعد تسلملي',
      close: 'إغلاق',
      teamEmail: 'tasleemly.team@gmail.com',
      askTeam: 'هذا السؤال يحتاج ردًا من فريق تسلملي. يمكنك مراسلتنا على tasleemly.team@gmail.com، أو كتابة بريدك هنا وسأرسله إليهم.',
      emailAsk: 'بريدك أنت (للرد عليك)',
      emailBtn: 'ابعت السؤال',
      emailSent: 'وصل سؤالك لفريق تسلملي، والرد يصلك على بريدك.',
      emailSending: 'ثانية واحدة، ببعت سؤالك…',
      emailFail: 'تعذّر الإرسال دلوقتي. جرّب تاني، أو ابعت سؤالك من صفحة الطلب.',
      invite: 'تحب نبدأ بفحص جاهزية أولي مجاني؟',
      emailBad: 'اكتب بريدًا صحيحًا.',
      emailOwn: 'اكتب بريدك أنت للرد عليك، مش بريد تسلملي.',
      toTeam: {
        quote: 'وصلتني تفاصيلك. هذا يحتاج عرضًا مكتوبًا من فريق تسلملي، وسيصلك على بريدك.',
        complaint: 'أنا آسف على ذلك. سأرفع شكواك إلى فريق تسلملي، وسيتواصل معك.',
        appointment: 'هذا يحتاج ترتيب موعد. سأرفع طلبك إلى فريق تسلملي الآن.',
        legal: 'هذا سؤال تعاقدي، وسأرفعه إلى فريق تسلملي.'
      },
      formBtn: 'افتح النموذج',
      answers: {
        services: 'لدينا أربع خدمات محددة النطاق: تقييم فجوات وقراءة أولية (تقرير ٨–١٢ صفحة بأكبر الفجوات مرتبة بالخطورة وخطة إغلاق)، بناء ملف الأدلة (سياسات وإجراءات بأكواد المعايير مع مرفقاتها وقائمة تحقق)، الزيارة التقييمية (مراجعة بمنطق مراجع الهيئة وتدريب ساعة لفريق المنشأة)، وتحليل بيانات ومؤشرات شهري.',
        prices: 'الأسعار نطاقات تظهر داخل نموذج الطلب بعد اختيار الدولة، وتُثبَّت كتابة في عرض قبل البدء. لا ألتزم برقم هنا.',
        guarantee: 'لا نضمن قرار الاعتماد، فهو قرار GAHAR وحدها. الذي نضمنه أن ملف الأدلة مطابق للمعايير المنشورة، وأن الفجوات معروفة ومرتبة قبل المراجعة.',
        gahar_status: 'لا، ولا ندّعي ذلك. نقدّم تهيئة واستعدادًا للزيارة التقييمية، ولا نصدر قرار اعتماد؛ القرار يبقى لـGAHAR وحدها.',
        free_assessment: 'فحص الجاهزية الأولية مجاني وعن بُعد حتى ٣١ ديسمبر ٢٠٢٦: ترسل تقييمك الذاتي أو إجابات عشرة أسئلة عن الوضع الحالي، ونعود إليك بأكبر ثلاث فجوات متوقعة وخطة إغلاقها. لا يشمل زيارة ميدانية.',
        durations: 'المدد المعلنة: تقييم الفجوات ٥–٧ أيام، بناء ملف الأدلة ٣–٥ أسابيع، الزيارة التقييمية ٣–٥ أيام، والتحليل الشهري اشتراك شهري. كل مدة تُثبَّت في العرض المكتوب قبل البدء.',
        patient_data: 'لا نطلب أي بيانات مرضى. العمل كله على السياسات والسجلات والمؤشرات المجمعة، والملفات تبقى في حوزتك وتُسلَّم لك كاملة في النهاية.',
        payment: 'الدفع بعد عرض مكتوب يوضح النطاق والسعر: المشاريع تُقسم دفعاتها على مراحل التسليم، والاشتراك الشهري في أول كل شهر. لا دفع على الموقع.',
        gulf: 'نعم، في الخليج عن بُعد: تقييم الفجوات وبناء ملف الأدلة وتحليل البيانات تُنجز عن بُعد، والزيارة التقييمية تُرتَّب حسب الحالة.',
        remote: 'العمل كله عن بُعد: تقييم الفجوات وبناء ملف الأدلة وتحليل البيانات تُنجز عن بُعد، والزيارة التقييمية تُرتَّب حسب الحالة.',
        hossam_bio: 'تسلملي خدمة متخصصة في تهيئة المنشآت الصحية للاعتماد وفق معايير GAHAR، وفي تحليل بيانات التشغيل والمؤشرات، تعمل من مصر وتخدم مصر والخليج.\n\nالعمل يقوم به فريق من خبراء الاعتماد والجودة، بخبرة عملية من داخل القطاع الصحي الحكومي: إدارة الجودة، وتهيئة وحدات الرعاية الأولية والمستشفيات، وبناء ملفات سياسات وأدلة اعتماد كاملة.',
        cbahi: 'نعم كدعم تهيئة لا كتقييم رسمي: نعمل من المصادر الرسمية المنشورة لمعايير CBAHI بنفس المنهج — تقييم فجوات وبناء ملف السياسات والأدلة وزيارة تقييمية — وقرار الاعتماد يبقى للجهة المانحة وحدها.',
        platform_diff: 'المنصة تعطيك أدوات وتترك التنفيذ لك. نحن ننفذ معك: نكتب السياسات ونبني ملف الأدلة ونراجع بمنطق مراجع الهيئة.',
        contact: 'الطلبات والأسئلة تصل عبر النموذج في صفحة الطلب، ويصلك الرد على البريد الذي تكتبه. لا ننشر رقم هاتف على الموقع.',
        hours: 'مواعيد الرد من ٩ صباحًا إلى ٩ مساءً بتوقيت القاهرة، من السبت إلى الخميس.',
        training: 'الزيارة التقييمية تشمل تدريب ساعة لفريق المنشأة.',
        founder: 'د. حسام غلاب، مؤسس تسلملي. خبرته في الجودة والاعتماد (جهار) في وحدات الرعاية الأولية والمستشفيات، ودارس دبلومة اعتماد جهار.',
        identity: 'تسلملي خدمة متخصصة في تهيئة المنشآت الصحية للاعتماد وفق معايير GAHAR، وفي تحليل بيانات التشغيل والمؤشرات. تعمل من مصر وتخدم مصر والخليج، والعمل يقوم به فريق من خبراء الاعتماد والجودة، بخبرة عملية من داخل القطاع الصحي الحكومي.',
        facility_needs: 'في الفحص الأولي: تقييمكم الذاتي أو إجابات عشرة أسئلة عن الوضع الحالي. وبعد كده، سياستكم وسجلاتكم الحالية هي أساس ملف الأدلة، ولا نطلب أي بيانات مرضى.',
        who: 'تسلملي خدمة متخصصة في تهيئة المنشآت الصحية للاعتماد وفق معايير GAHAR، وفي تحليل بيانات التشغيل والمؤشرات. تعمل من مصر وتخدم مصر والخليج، بفريق من خبراء الاعتماد والجودة من داخل القطاع الصحي الحكومي.',
        limits: 'لا ندّعي صفة رسمية لدى GAHAR ولا نضمن قرار الاعتماد، ولا نطلب بيانات مرضى، ولا نذكر أسماء منشآت عملنا معها، ولا نكتب معلومة لم يذكرها العميل.',
        files: 'الملفات تبقى في حوزتك وتُسلَّم لك كاملة في النهاية، بصيغ قابلة للتعديل والطباعة.',
        start: 'أرسل طلبك من النموذج: تختار الخدمة والدولة وتكتب تفاصيلك، ونعود إليك بعرض مكتوب يوضح النطاق والسعر. الفحص الأولي مجاني وعن بُعد حتى ٣١ ديسمبر ٢٠٢٦.',
        facility_status: 'لا أستطيع الحكم على حالة منشأة بعينها من غير فحص. أستطيع أن أشرح ما يشمله تقييم الفجوات، وفريق تسلملي يرد على حالتك بعد أن ترسل تفاصيلها.',
        analytics: 'تحليل البيانات والمؤشرات خدمة شهرية: لوحة مؤشرات تشغيلية وقراءة شهرية مكتوبة تحوّل سجلات المنشأة إلى قرارات (إشغال، عدوى، شكاوى، التزام بالسجلات)، مع مؤشرات جودة مرتبطة بالمعايير وتنبيه مبكر عند انحراف مؤشر.'
      }
    },
    en: {
      greeting: 'Hello, I am the Tasleemly assistant. Ask about our services, pricing or accreditation, and I answer from the site content.',
      hint: 'Do not send patient data or sensitive information.',
      placeholder: 'Type your question…',
      send: 'Send',
      open: 'Ask',
      title: 'Tasleemly assistant',
      close: 'Close',
      teamEmail: 'tasleemly.team@gmail.com',
      askTeam: 'This question needs a reply from the Tasleemly team. You can email us at tasleemly.team@gmail.com, or enter your email here and I will send it to them.',
      emailAsk: 'Your email (we reply to you)',
      emailBtn: 'Send the question',
      emailSent: 'Your question reached the Tasleemly team, and the reply will come to your email.',
      emailSending: 'One moment, sending your question…',
      emailFail: 'Could not send just now. Try again, or send it from the request page.',
      invite: 'Shall we start with a free readiness check?',
      emailBad: 'Please enter a valid email.',
      emailOwn: 'Please enter your own email for the reply, not a Tasleemly address.',
      toTeam: {
        quote: 'I have your details. This needs a written quote from the Tasleemly team, and it will reach your email.',
        complaint: 'I am sorry about that. I will raise your complaint to the Tasleemly team and they will get in touch.',
        appointment: 'This needs a date arranged with the Tasleemly team. I will raise your request now.',
        legal: 'This is a contractual question and I will raise it to the Tasleemly team.'
      },
      formBtn: 'Open the form',
      answers: {
        services: 'We have four scoped services: a gap assessment and first read (an 8–12 page report with the largest gaps ranked by severity and a closure plan), building the evidence file (policies and procedures coded to the standards with attachments and a checklist), the assessment visit (a review in the surveyor\'s logic plus a one-hour team training), and a monthly data and KPI review.',
        prices: 'Prices are ranges shown inside the request form once you pick your country, and they are fixed in writing in an offer before work starts. I cannot commit to a number here.',
        guarantee: 'We do not guarantee the accreditation decision; that decision is GAHAR\'s alone. What we guarantee is that the evidence file matches the published standards and that your gaps are known and ordered before the survey.',
        gahar_status: 'No, and we do not claim otherwise. We prepare facilities for the assessment visit; we do not issue an accreditation decision. That stays with GAHAR alone.',
        free_assessment: 'The preliminary readiness assessment is free and remote until 31 December 2026: you send your self-assessment or answers to ten questions, and we come back with the three largest expected gaps and a plan to close them. It does not include an on-site visit.',
        durations: 'Published durations: gap assessment 5–7 days, evidence file 3–5 weeks, assessment visit 3–5 days, monthly analysis a monthly subscription. Every duration is fixed in the written offer before work starts.',
        patient_data: 'We ask for no patient data. All work is on policies, records and aggregated indicators, and the files stay with you and are handed over complete.',
        payment: 'Payment comes after a written offer stating scope and price: projects are split into payments by delivery stage, and the monthly subscription is paid at the start of each month. No payment is taken on the site.',
        gulf: 'Yes, in the Gulf remotely: the gap assessment, the evidence file and the data analysis are all delivered remotely, and the assessment visit is arranged case by case.',
        remote: 'All work is delivered remotely: the gap assessment, the evidence file and the data analysis are done remotely, and the assessment visit is arranged case by case.',
        hossam_bio: 'Tasleemly is a specialist service preparing healthcare facilities for accreditation under GAHAR standards and analysing their operational data and KPIs, working from Egypt for Egypt and the Gulf.\n\nIt is run by a team of accreditation and quality experts with hands-on experience from inside the public health sector: quality management, preparing primary care units and hospitals, and building complete accreditation policy and evidence files.',
        cbahi: 'Yes, as readiness support rather than an official assessment: we work from the published official CBAHI sources with the same method, and the accreditation decision stays with the awarding body alone.',
        platform_diff: 'A platform gives you tools and leaves the execution to you. We execute with you: we write the policies, build the evidence file and review in the surveyor\'s logic.',
        contact: 'Requests and questions reach us through the form on the request page, and the reply comes to the email you enter. We do not publish a phone number on the site.',
        hours: 'Reply hours are 9:00 AM to 9:00 PM Cairo time, Saturday to Thursday.',
        training: 'The assessment visit includes a one-hour training session for your team.',
        founder: 'Tasleemly is founded by Dr. Hossam Ghallab. His experience is in quality and GAHAR accreditation in primary care units and hospitals, and he is a GAHAR accreditation diploma student.',
        identity: 'Tasleemly prepares healthcare facilities for GAHAR accreditation and analyses operational data and indicators. It works from Egypt and serves Egypt and the Gulf, and the work is done by a team of accreditation and quality experts with hands-on experience from inside the public health sector.',
        facility_needs: 'For the first check: your self-assessment or answers to ten questions about your current state. After that, your existing policies and records are the base of the evidence file, and we ask for no patient data.',
        who: 'Tasleemly prepares healthcare facilities for GAHAR accreditation and analyses operational data and indicators. It works from Egypt and serves Egypt and the Gulf, with a team of accreditation and quality experts from inside the public health sector.',
        limits: 'We do not claim official standing with GAHAR and do not guarantee the accreditation decision. We ask for no patient data, we do not name the facilities we have worked with, and we do not write anything the client did not state.',
        files: 'The files stay with you and are handed over complete, in editable and printable formats.',
        start: 'Send your request through the form: pick the service and country, write your details, and we come back with a written offer stating scope and price. The preliminary assessment is free and remote until 31 December 2026.',
        facility_status: 'I cannot judge the status of a specific facility without an assessment. I can explain what the gap assessment covers, and the Tasleemly team will answer for your case once you send its details.',
        analytics: 'The data and KPI service is monthly: an operational dashboard and a written monthly read that turn your records into decisions (occupancy, infection, complaints, record compliance), with quality indicators tied to the standards and an early warning when an indicator drifts.'
      }
    }
  };

  /* ---------- التصنيف ---------- */
  function score(text, table) {
    var best = { id: null, s: 0 }, second = 0, t2 = null;
    for (var i = 0; i < table.length; i++) {
      var t = table[i], s = 0;
      for (var j = 0; j < t.w.length; j++) {
        var key = norm(t.w[j][0]);
        if (key && text.indexOf(key) !== -1) s += t.w[j][1];
      }
      if (s > best.s) { second = best.s; t2 = best.id; best = { id: t.id, s: s }; }
      else if (s > second) { second = s; t2 = t.id; }
    }
    best.second = second;
    best.secondId = t2;
    return best;
  }

  function classify(raw) {
    var text = norm(raw);
    if (!text) return { type: 'empty' };
    var h = score(text, HOSSAM);
    if (h.s >= 3) return { type: 'hossam', id: h.id, score: h.s };
    var a = score(text, INTENTS);
    if (a.s >= 2 && a.s - a.second >= 1) return { type: 'answer', id: a.id, score: a.s, second: a.second };
    return { type: 'team', score: a.s, second: a.second, near: a.id };
  }

  var BYID = {};
  for (var _i = 0; _i < INTENTS.length; _i++) BYID[INTENTS[_i].id] = INTENTS[_i];

  var API = { classify: classify, norm: norm, INTENTS: INTENTS, HOSSAM: HOSSAM, TEXTS: A, ENDPOINT: ENDPOINT, TOKEN: TOKEN };

  /* ---------- الواجهة ---------- */
  if (typeof document === 'undefined') return API;

  function lang() { return (document.documentElement.lang || 'ar').toLowerCase().indexOf('en') === 0 ? 'en' : 'ar'; }
  function T() { return A[lang()]; }
  function formUrl() {
    var en = lang() === 'en';
    var path = location.pathname;
    if (en) return path.indexOf('/en/pages/') !== -1 ? 'order.html' : '../en/pages/order.html';
    return path.indexOf('/pages/') !== -1 ? 'order.html' : 'pages/order.html';
  }

  function log(kind, id, question, email) {
    try {
      var payload = {
        action: 'logq', q: String(question).slice(0, 600), kind: kind, intent: id || '', email: email || '',
        lang: lang(), page: location.href, token: TOKEN, t0: Date.now() - 4000
      };
      fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) })
        .catch(function () {});
    } catch (e) {}
  }

  /* سؤال ببريد: بيتبعت بنفس مسار «استفسار» اللي في صفحة الطلب، فبيوصل للفريق
     ومعاه البريد والسؤال والصفحة. الرد بييجي من إنسان، مش من المساعد. */
  function inquire(question, email, done) {
    var payload = {
      kind: 'inquiry', name: '', email: email, question: String(question).slice(0, 900),
      details: String(question).slice(0, 900), source: 'مساعد الموقع', lang: lang(),
      page: location.href, token: TOKEN, t0: Date.now() - 4000
    };
    fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) })
      .then(function (r) { return r.json(); })
      .then(function (j) { done(!!(j && j.ok)); })
      .catch(function () { done(false); });
  }

  function build() {
    var t = T();
    var wrap = document.createElement('div');
    wrap.id = 'tl-chat';
    wrap.setAttribute('dir', lang() === 'ar' ? 'rtl' : 'ltr');
    wrap.innerHTML =
      '<button id="tl-open" type="button" aria-label="' + t.title + '">' +
        '<span class="tl-dot"></span>' + t.open +
      '</button>' +
      '<div id="tl-panel" role="dialog" aria-modal="false" aria-label="' + t.title + '" hidden>' +
        '<div class="tl-head"><strong>' + t.title + '</strong><button id="tl-close" type="button" aria-label="' + t.close + '">×</button></div>' +
        '<div class="tl-warn">' + t.hint + '</div>' +
        '<div id="tl-log" aria-live="polite"></div>' +
        '<form id="tl-form"><input id="tl-q" type="text" autocomplete="off" maxlength="600" placeholder="' + t.placeholder + '" aria-label="' + t.placeholder + '"><button type="submit">' + t.send + '</button></form>' +
      '</div>';
    document.body.appendChild(wrap);

    var panel = wrap.querySelector('#tl-panel');
    var logEl = wrap.querySelector('#tl-log');
    var input = wrap.querySelector('#tl-q');

    function bubble(text, who) {
      var d = document.createElement('div');
      d.className = 'tl-msg ' + who;
      d.textContent = text;
      logEl.appendChild(d);
      logEl.scrollTop = logEl.scrollHeight;
      return d;
    }
    function formLink(label) {
      var a = document.createElement('a');
      a.className = 'tl-link';
      a.href = formUrl();
      a.textContent = label;
      logEl.appendChild(a);
      logEl.scrollTop = logEl.scrollHeight;
    }

    function mailLink(addr) {
      var a = document.createElement('a');
      a.className = 'tl-link';
      a.href = 'mailto:' + addr;
      a.textContent = addr;
      logEl.appendChild(a);
      logEl.scrollTop = logEl.scrollHeight;
    }

    function askEmail(kind, id, question) {
      if (logEl.querySelector('.tl-ask')) return;
      var box = document.createElement('form');
      box.className = 'tl-ask';
      box.innerHTML = '<input type="email" required maxlength="120" placeholder="' + T().emailAsk + '" aria-label="' + T().emailAsk + '"><button type="submit">' + T().emailBtn + '</button>';
      logEl.appendChild(box);
      logEl.scrollTop = logEl.scrollHeight;
      var em = box.querySelector('input');
      em.focus();
      box.addEventListener('submit', function (e) {
        e.preventDefault();
        var v = em.value.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { bubble(T().emailBad, 'bot'); return; }
        if (/tasleemly/i.test(v.split('@')[1] || '') || /^tasleemly\.team@/i.test(v)) { bubble(T().emailOwn, 'bot'); return; }
        box.parentNode.removeChild(box);
        log(kind, id, question, v);
        bubble(T().emailSending, 'bot');
        inquire(question, v, function (ok) {
          bubble(ok ? T().emailSent : T().emailFail, 'bot');
          if (ok) formLink(T().formBtn);
        });
      });
    }

    bubble(t.greeting, 'bot');

    wrap.querySelector('#tl-open').addEventListener('click', function () {
      panel.hidden = !panel.hidden;
      if (!panel.hidden) input.focus();
    });
    wrap.querySelector('#tl-close').addEventListener('click', function () { panel.hidden = true; });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') panel.hidden = true; });

    wrap.querySelector('#tl-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var q = input.value.trim();
      if (!q) return;
      bubble(q, 'me');
      input.value = '';
      var r = classify(q);
      if (r.type === 'answer') {
        String(T().answers[r.id]).split('\n\n').forEach(function (part) { if (part) bubble(part, 'bot'); });
        if (r.id === 'founder') {
          var fa = document.createElement('a');
          fa.className = 'tl-link';
          fa.href = 'https://www.linkedin.com/in/hossamghallab/';
          fa.target = '_blank';
          fa.rel = 'noopener';
          fa.textContent = 'https://www.linkedin.com/in/hossamghallab/';
          logEl.appendChild(fa);
          logEl.scrollTop = logEl.scrollHeight;
        }
        bubble(T().invite, 'bot');
        if (BYID[r.id] && BYID[r.id].link) formLink(T().formBtn);
      } else if (r.type === 'hossam') {
        bubble(T().toTeam[r.id], 'bot');
        askEmail('hossam', r.id, q);
      } else {
        bubble(T().askTeam, 'bot');
        mailLink(T().teamEmail);
        askEmail('team', '', q);
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();

  return API;
})();
if (typeof module !== 'undefined' && module.exports) module.exports = TL;
