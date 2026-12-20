/* تسلملي — مساعد الموقع (الطبقة الأولى)
   ردود جاهزة من محتوى الموقع، بحث في فصول المكتبة، وإرشاد للفيديوهات والبوستات،
   وتحويل للنموذج أو للفريق. لا يعتمد على أي خدمة خارجية ولا سيرفر.

   الأرقام: مش مكتوبة في الملف ده. بتتقرأ وقت التشغيل من assets/chat-counts.json
   (مولّد من الصفحات الحيّة على tasleemly.github.io).
   الفهرس: assets/chat-index-<lang>.json، نفس تاريخ التوليد. */
var TL = (function () {
  'use strict';

  var ENDPOINT = (typeof window !== 'undefined' && window.TL_EP) || 'https://script.google.com/macros/s/AKfycbwekNbntTIg0ibUoK30NmaNikCTD57zkxGchynYqB1LC-T3uACnK0Xr5gKd45CtaD3Tig/exec';
  var TOKEN = 'N8w-a6SgUGEmaiqDuqZHNp-E';

  /* عرض الفحص المجاني مفتوح بلا تاريخ نهاية — مفيش تاريخ نهاية في الملف ده */
  var FORM_URL_AR = 'order.html';
  var FORM_URL_EN = 'order.html';

  /* الأرقام كلها بتتولّد من فهرس المكتبة (assets/chat-counts.json).
     مفيش رقم مكتوب بالإيد في أي إجابة — عشان ما يقدمش مع الوقت. */
  var CNT = null, CNT_P = null;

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
    { id: 'videos', w: [
      ['فيديو', 2], ['فيديوهات', 2], ['يوتيوب', 3], ['يوتيوب', 2], ['مقاطع', 2], ['شرح مرئي', 3],
      ['video', 2], ['videos', 2], ['youtube', 3]
    ] },
    { id: 'phc_en', w: [
      ['primary care', 3], ['primary-care', 3], ['phc', 2], ['in english', 3], ['english', 2],
      ['بالانجليزي', 3], ['بالإنجليزي', 3], ['انجليزي', 2], ['إنجليزي', 2], ['النسخه الانجليزيه', 3], ['النسخة الإنجليزية', 3]
    ] },
    { id: 'posts', w: [
      ['بوست', 3], ['بوستات', 3], ['منشور', 3], ['منشورات', 3], ['صفحتكم', 3], ['لينكدإن', 3], ['لينكدان', 3],
      ['فيسبوك', 3], ['فيسبوك', 2], ['facebook', 3], ['linkedin', 3], ['متابعة', 2]
    ] },
    { id: 'analytics', w: [
      ['مؤشرات', 2], ['kpi', 3], ['dashboard', 2], ['لوحه', 2], ['لوحة', 2], ['تقارير شهريه', 3], ['monthly report', 3]
    ] }
  ];

  /* ---------- نصوص الردود ----------
     مصدر الأرقام والمدد في الردود (لو اتغيرت على الموقع، تتغير هنا):
       أربع خدمات + ٨–١٢ صفحة + تدريب ساعة  → index.html (قسم الخدمات)
       المدد ٥–٧ أيام / ٣–٥ أسابيع / ٣–٥ أيام → pages/pricing.html
       الفحص المجاني (مفتوح بلا تاريخ نهاية) + عشرة أسئلة → index.html و pages/order.html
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
      searching: 'بدور في فصول المكتبة…',
      noHits: 'مالقيتش ده في الفصول المنشورة. الفريق يجاوبك عليه:',
      clinical: 'السؤال ده طبي، والفريق هو اللي يجاوب عليه:',
      searchOff: 'البحث في الفصول مش شغال عندي دلوقتي. الفريق يجاوبك:',
      dataOff: 'مش قادر أقرأ بيانات الموقع دلوقتي، ومش هخمّن رقم. الفريق يجاوبك على السؤال ده:',
      hitsHead: 'لقيت ده في المكتبة:',
      readMore: 'افتح المعيار',
      openChapter: 'افتح الفصل',
      videoOf: 'فيديو الفصل على يوتيوب',
      videos: '{{VIDEO_BODY}}\n\nالقناة: https://www.youtube.com/@Tasleemly',
      posts: 'بننشر على لينكدإن وفيسبوك بنفس ترتيب الفصول:\nhttps://www.linkedin.com/company/147066011/\nhttps://www.facebook.com/tasleemly',
      phc_en: 'فصول المستشفيات منشورة بالإنجليزي كمان، والرعاية الأولية كمان: ١٤ فصل وقسم APC بصفحات إنجليزية كاملة (١٥ صفحة) في مكتبة الرعاية الأولية.',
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
        services: 'لدينا أربع خدمات محددة النطاق: تقييم فجوات وقراءة أولية (تقرير {{REPORT_PAGES}} صفحة بأكبر الفجوات مرتبة بالخطورة وخطة إغلاق)، بناء ملف الأدلة (سياسات وإجراءات بأكواد المعايير مع مرفقاتها وقائمة تحقق)، الزيارة التقييمية (مراجعة بمنطق مراجع الهيئة وتدريب ساعة لفريق المنشأة)، وتحليل بيانات ومؤشرات شهري.',
        prices: 'الأسعار تُحدَّد في عرض سعر مكتوب لكل منشأة بحسب حجمها وتخصصها ونطاق العمل. اطلب عرض سعر من النموذج، ويصلك العرض مكتوبًا قبل البدء. لا ألتزم برقم هنا.',
        guarantee: 'لا نضمن قرار الاعتماد، فهو قرار GAHAR وحدها. الذي نلتزم به أن نراجع ملف الأدلة مقابل المعايير المنشورة، وأن نسمّي الفجوات ونرتّبها بالأولوية قبل المراجعة.',
        gahar_status: 'لا، ولا ندّعي ذلك. نقدّم تهيئة واستعدادًا للزيارة التقييمية، ولا نصدر قرار اعتماد؛ القرار يبقى لـGAHAR وحدها.',
        free_assessment: '{{FREE_ANSWER}}',
        durations: 'المدد المعلنة: تقييم الفجوات {{DUR_GAP}}، بناء ملف الأدلة {{DUR_EVID}}، الزيارة التقييمية {{DUR_MOCK}}، والتحليل الشهري اشتراك شهري. كل مدة تُثبَّت في العرض المكتوب قبل البدء.',
        patient_data: 'لا نطلب أي بيانات مرضى. العمل كله على السياسات والسجلات والمؤشرات المجمعة، والملفات تبقى في حوزتك وتُسلَّم لك كاملة في النهاية.',
        payment: 'الدفع بعد عرض مكتوب يوضح النطاق والسعر: المشاريع تُقسم دفعاتها على مراحل التسليم، والاشتراك الشهري في أول كل شهر. لا دفع على الموقع.',
        gulf: 'نعم، في الخليج عن بُعد: تقييم الفجوات وبناء ملف الأدلة وتحليل البيانات تُنجز عن بُعد، والزيارة التقييمية تُرتَّب حسب الحالة.',
        remote: 'العمل كله عن بُعد: تقييم الفجوات وبناء ملف الأدلة وتحليل البيانات تُنجز عن بُعد، والزيارة التقييمية تُرتَّب حسب الحالة.',
        hossam_bio: 'تسلملي خدمة متخصصة في تهيئة المنشآت الصحية للاعتماد وفق معايير GAHAR، وفي تحليل بيانات التشغيل والمؤشرات، تعمل من مصر وتخدم مصر والخليج.\n\nالعمل يقوم به فريق من خبراء الاعتماد والجودة، بخبرة عملية: إدارة الجودة، وتهيئة وحدات الرعاية الأولية والمستشفيات، وبناء ملفات سياسات وأدلة اعتماد كاملة.',
        cbahi: 'نعم كدعم تهيئة لا كتقييم رسمي: نعمل من المصادر الرسمية المنشورة لمعايير CBAHI بنفس المنهج — تقييم فجوات وبناء ملف السياسات والأدلة وزيارة تقييمية — وقرار الاعتماد يبقى للجهة المانحة وحدها.',
        platform_diff: 'المنصة تعطيك أدوات وتترك التنفيذ لك. نحن ننفذ معك: نكتب السياسات ونبني ملف الأدلة ونراجع بمنطق مراجع الهيئة.',
        contact: 'الطلبات والأسئلة تصل عبر النموذج في صفحة الطلب، ويصلك الرد على البريد الذي تكتبه. لا ننشر رقم هاتف على الموقع.',
        hours: 'مواعيد الرد {{HOURS}}.',
        training: 'الزيارة التقييمية تشمل تدريب ساعة لفريق المنشأة.',
        founder: 'تسلملي بيشتغل عليها فريق من خبراء الاعتماد والجودة، بخبرة عملية: إدارة الجودة، وتهيئة وحدات الرعاية الأولية والمستشفيات، وبناء ملفات أدلة كاملة. الموقع مش بينشر أسماء الفريق؛ لو محتاج تفاصيل عن اللي هيعمل الشغل على منشأتك، اكتب سؤالك والفريق يرد عليك.',
        identity: 'تسلملي خدمة متخصصة في تهيئة المنشآت الصحية للاعتماد وفق معايير GAHAR، وفي تحليل بيانات التشغيل والمؤشرات. تعمل من مصر وتخدم مصر والخليج، والعمل يقوم به فريق من خبراء الاعتماد والجودة.',
        facility_needs: 'في الفحص الأولي: تقييمكم الذاتي أو إجابات عشرة أسئلة عن الوضع الحالي. وبعد كده، سياستكم وسجلاتكم الحالية هي أساس ملف الأدلة، ولا نطلب أي بيانات مرضى.',
        who: 'تسلملي خدمة متخصصة في تهيئة المنشآت الصحية للاعتماد وفق معايير GAHAR، وفي تحليل بيانات التشغيل والمؤشرات. تعمل من مصر وتخدم مصر والخليج، بفريق من خبراء الاعتماد والجودة.',
        limits: 'لا ندّعي صفة رسمية لدى GAHAR ولا نضمن قرار الاعتماد، ولا نطلب بيانات مرضى، ولا نذكر أسماء منشآت عملنا معها، ولا نكتب معلومة لم يذكرها العميل.',
        files: 'الملفات تبقى في حوزتك وتُسلَّم لك كاملة في النهاية، بصيغ قابلة للتعديل والطباعة.',
        start: 'أرسل طلبك من النموذج: تختار الخدمة والدولة وتكتب تفاصيلك، ونعود إليك بعرض مكتوب يوضح النطاق والسعر. الفحص الأولي ' + freeOfferText() + '.',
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
      searching: 'Searching the library…',
      noHits: 'I could not find this in the published chapters. The team can answer it:',
      clinical: 'This is a clinical question, and the team is the one to answer it:',
      searchOff: 'Chapter search is not available to me right now. The team can answer:',
      dataOff: 'I cannot read the site data right now, and I will not guess a number. The team can answer:',
      hitsHead: 'Found in the library:',
      readMore: 'Open the standard',
      openChapter: 'Open the chapter',
      videoOf: 'Chapter video on YouTube',
      videos: '{{VIDEO_BODY}}\n\nChannel: https://www.youtube.com/@Tasleemly',
      posts: 'We post on LinkedIn and Facebook in the same chapter order:\nhttps://www.linkedin.com/company/147066011/\nhttps://www.facebook.com/tasleemly',
      phc_en: 'Hospital chapters are published in English, and the primary care chapters are too: 14 chapters plus the APC section as full English pages (15 pages) in the primary care library.',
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
        services: 'We have four scoped services: a gap assessment and first read (a {{REPORT_PAGES}}-page report with the largest gaps ranked by severity and a closure plan), building the evidence file (policies and procedures coded to the standards with attachments and a checklist), the assessment visit (a review in the surveyor\'s logic plus a one-hour team training), and a monthly data and KPI review.',
        prices: 'Prices are set in a written quote for each facility, by its size, specialty and scope. Request a quote from the form and it reaches you in writing before work starts. I cannot commit to a number here.',
        guarantee: 'We do not guarantee the accreditation decision; that decision is GAHAR\'s alone. What we commit to is reviewing the evidence file against the published standards, naming your gaps and ranking them by priority before the review.',
        gahar_status: 'No, and we do not claim otherwise. We prepare facilities for the assessment visit; we do not issue an accreditation decision. That stays with GAHAR alone.',
        free_assessment: '{{FREE_ANSWER}}',
        durations: 'Published durations: gap assessment {{DUR_GAP}}, evidence file {{DUR_EVID}}, assessment visit {{DUR_MOCK}}, monthly analysis a monthly subscription. Every duration is fixed in the written offer before work starts.',
        patient_data: 'We ask for no patient data. All work is on policies, records and aggregated indicators, and the files stay with you and are handed over complete.',
        payment: 'Payment comes after a written offer stating scope and price: projects are split into payments by delivery stage, and the monthly subscription is paid at the start of each month. No payment is taken on the site.',
        gulf: 'Yes, in the Gulf remotely: the gap assessment, the evidence file and the data analysis are all delivered remotely, and the assessment visit is arranged case by case.',
        remote: 'All work is delivered remotely: the gap assessment, the evidence file and the data analysis are done remotely, and the assessment visit is arranged case by case.',
        hossam_bio: 'Tasleemly is a specialist service preparing healthcare facilities for accreditation under GAHAR standards and analysing their operational data and KPIs, working from Egypt for Egypt and the Gulf.\n\nIt is run by a team of accreditation and quality experts with hands-on experience: quality management, preparing primary care units and hospitals, and building complete accreditation policy and evidence files.',
        cbahi: 'Yes, as readiness support rather than an official assessment: we work from the published official CBAHI sources with the same method, and the accreditation decision stays with the awarding body alone.',
        platform_diff: 'A platform gives you tools and leaves the execution to you. We execute with you: we write the policies, build the evidence file and review in the surveyor\'s logic.',
        contact: 'Requests and questions reach us through the form on the request page, and the reply comes to the email you enter. We do not publish a phone number on the site.',
        hours: 'Reply hours are {{HOURS}}.',
        training: 'The assessment visit includes a one-hour training session for your team.',
        founder: 'Tasleemly is run by a team of accreditation and quality experts with hands-on experience: quality management, preparing primary care units and hospitals, and building complete evidence files. The site does not publish the team names; if you need to know who will do the work, send your question and the team will answer.',
        identity: 'Tasleemly prepares healthcare facilities for GAHAR accreditation and analyses operational data and indicators. It works from Egypt and serves Egypt and the Gulf, and the work is done by a team of accreditation and quality experts with hands-on experience.',
        facility_needs: 'For the first check: your self-assessment or answers to ten questions about your current state. After that, your existing policies and records are the base of the evidence file, and we ask for no patient data.',
        who: 'Tasleemly prepares healthcare facilities for GAHAR accreditation and analyses operational data and indicators. It works from Egypt and serves Egypt and the Gulf, with a team of accreditation and quality experts.',
        limits: 'We do not claim official standing with GAHAR and do not guarantee the accreditation decision. We ask for no patient data, we do not name the facilities we have worked with, and we do not write anything the client did not state.',
        files: 'The files stay with you and are handed over complete, in editable and printable formats.',
        start: 'Send your request through the form: pick the service and country, write your details, and we come back with a written offer stating scope and price. The preliminary assessment is ' + freeOfferText() + '.',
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

  var FAQ = [
 {
  "k": [
   "جهار",
   "ايه جهار",
   "الهييه العامه للاعتماد"
  ],
  "a": "جهار هي الهيئة العامة للاعتماد والرقابة الصحية، الجهة اللي بتعتمد المنشآت الصحية في مصر وبتنشر المعايير على موقعها الرسمي.",
  "s": "library.html"
 },
 {
  "k": [
   "مستشفي صغير",
   "منشاه صغيره",
   "عدد الاسره"
  ],
  "a": "ينفع. {{HOSP_STATE}} — والسعر بيتحدد بحجم المنشأة وتخصصها.",
  "s": "hosp.html + pages/pricing.html"
 },
 {
  "k": [
   "بتشتغلوا فين",
   "فرع",
   "فين بتشتغلوا"
  ],
  "a": "عن بُعد في مصر والخليج: السعودية والإمارات وقطر والكويت. مفيش فرع ميداني، والزيارة التقييمية بتترتب حسب الحالة.",
  "s": "pages/faq.html + pages/order.html"
 },
 {
  "k": [
   "كام علي تقييم",
   "بكام",
   "كام التقييم",
   "التكلفه",
   "بتاخدوا",
   "كام السعر",
   "بتاخدوا كام"
  ],
  "a": "السعر بيتحدد في عرض سعر مكتوب لكل منشأة بحسب حجمها وتخصصها ونطاق العمل. اطلبه من النموذج، وبيتثبّت مكتوب في العرض قبل البدء. مفيش دفع على الموقع.",
  "s": "pages/pricing.html + pages/order.html"
 },
 {
  "k": [
   "الفحص المجاني",
   "بجد مجاني",
   "مجاني"
  ],
  "a": "{{FREE_ANSWER}}",
  "s": "pages/pricing.html + pages/faq.html"
 },
 {
  "k": [
   "لحد امتي","لحد امتى","امتى ينتهي","امتى بيخلص","العرض لحد","الفحص المجاني لحد","آخر ميعاد"
  ],
  "a": "الفحص المبدئي المجاني متاح لعدد محدود كل شهر.",
  "s": "pages/pricing.html"
 },
 {
  "k": [
   "بتضمنوا الاعتماد",
   "بتضمنوا",
   "ضمان الاعتماد"
  ],
  "a": "لا، وقرار الاعتماد لجهار وحدها. اللي بنلتزم بيه إننا نراجع ملف الأدلة مقابل المعايير المنشورة، ونسمّي الفجوات ونرتّبها بالأولوية قبل المراجعة.",
  "s": "pages/faq.html"
 },
 {
  "k": [
   "الفرق بينكم",
   "مكتب اعتماد",
   "منصات الخدمه الذاتيه"
  ],
  "a": "المنصات بتديك أدوات وتسيبك تنفّذ. إحنا بنكتب السياسات ونبني ملف الأدلة ونراجع بمنطق مراجع الهيئة.",
  "s": "pages/faq.html"
 },
 {
  "k": [
   "وقت قد ايه",
   "المده",
   "بياخد وقت"
  ],
  "a": "تقييم الفجوات {{DUR_GAP}}، بناء ملف الأدلة {{DUR_EVID}}، الزيارة التقييمية {{DUR_MOCK}}. التحليل الشهري اشتراك.",
  "s": "pages/pricing.html"
 },
 {
  "k": [
   "بيانات المرضي",
   "بيانات مرضي"
  ],
  "a": "لا. مفيش أي بيانات مرضى: الشغل على السياسات والسجلات والمؤشرات المجمّعة، والملفات تفضل في حوزتك وتتسلّمك كاملة.",
  "s": "pages/faq.html"
 },
 {
  "k": [
   "بتدربوا",
   "تدريب الفريق",
   "تدريب"
  ],
  "a": "الزيارة التقييمية فيها مراجعة بمنطق مراجع الهيئة، وتدريب ساعة لفريق المنشأة، وخطة تصحيح قبل الزيارة الحقيقية.",
  "s": "pages/products.html"
 },
 {
  "k": [
   "مين ورا تسلملي",
   "مين انتوا",
   "مين ورا"
  ],
  "a": "تسلملي بيشتغل عليها فريق من خبراء الاعتماد والجودة، بخبرة عملية. الموقع مش بينشر أسماء الفريق — لو محتاج تعرف مين هيعمل الشغل على منشأتك، اكتب سؤالك والفريق يرد عليك.",
  "s": "pages/about.html + رد المؤسس"
 },
 {
  "k": [
   "مش من شغلكم",
   "حدود شغلكم",
   "مش بتعملوا"
  ],
  "a": "مفيش عندنا صفة رسمية ولا إصدار شهادات ولا ضمان قرار. ولو الطلب محتاج ترخيصًا مهنيًا أو مسؤولية قانونية، بنرفضه ونقول السبب.",
  "s": "pages/about.html + pages/products.html"
 },
 {
  "k": [
   "الفرق بين التهييه",
   "التهييه والاعتماد"
  ],
  "a": "التهيئة شغلنا: تجهيز المنشأة وملف أدلتها وفق المعايير المنشورة. الاعتماد قرار جهار وحدها، وإحنا مش بنصدره.",
  "s": "pages/faq.html"
 },
 {
  "k": [
   "عيادات",
   "مراكز رعايه اوليه",
   "مستشفيات بس"
  ],
  "a": "مع الاتنين: دليل المستشفيات إصدار ٢٠٢٥ ({{HOSP_CH}} فصل)، ودليل مراكز الرعاية الأولية الإصدار الثاني ٢٠٢٥ ({{PHC_CH}} فصل). والاتنين منشورين بالإنجليزي كمان بصفحات كاملة: ١٧ صفحة للمستشفيات (منها صفحة متطلبات السلامة) و١٥ صفحة للرعاية الأولية.",
  "s": "hosp.html + phc.html"
 },
 {
  "k": [
   "معمل تحاليل",
   "مركز اشعه",
   "معامل"
  ],
  "a": "الشغل المنشور عندنا على الدليلين: المستشفيات ومراكز الرعاية الأولية. لو نوع منشأتك مختلف، ابعتها في النموذج ونجاوبك على حالتك.",
  "s": "library.html"
 },
 {
  "k": [
   "سباهي",
   "cbahi"
  ],
  "a": "دعم تهيئة على معايير CBAHI من المصادر الرسمية المنشورة، بنفس المنهج، ومش تقييم رسمي. قرار الاعتماد للجهة المانحة.",
  "s": "pages/faq.html"
 },
 {
  "k": [
   "ازاي ابدا",
   "ابدا ازاي",
   "ابدا"
  ],
  "a": "من نموذج الطلب: تختار الخدمة والدولة وتكتب تفاصيلك، ويصلك الرد على بريدك. مفيش دفع على الموقع.",
  "s": "pages/order.html"
 },
 {
  "k": [
   "عقد",
   "اتفاق مكتوب",
   "فيه عقد",
   "اتابع الشغل"
  ],
  "a": "كل مهمة ليها عرض مكتوب يحدد النطاق والسعر قبل البدء، وتسليمات أسبوعية مكتوبة واجتماع متابعة دوري.",
  "s": "pages/pricing.html + pages/faq.html"
 },
 {
  "k": [
   "بتسلموا ايه",
   "التسليم",
   "بتسلموا"
  ],
  "a": "تقرير {{REPORT_PAGES}} صفحة بأكبر الفجوات مرتبة بالخطورة وخطة إغلاق، أو ملف سياسات وإجراءات بأكواد المعايير مع مرفقاته وقائمة تحقق مكتملة.",
  "s": "pages/products.html"
 },
 {
  "k": [
   "ورق ولا الكتروني",
   "الكتروني",
   "ملفات قابله للتعديل"
  ],
  "a": "تسليم بصيغ قابلة للتعديل والطباعة، والملفات تفضل في حوزتك وتتسلّمك كاملة في النهاية.",
  "s": "pages/products.html + pages/faq.html"
 },
 {
  "k": [
   "ليه مش مكتوبه",
   "الاسعار ليه مش"
  ],
  "a": "لأنها بتتحدد بحجم المنشأة وتخصصها ونطاق العمل. اطلب عرض سعر من النموذج، وبيتثبّت مكتوب في العرض.",
  "s": "pages/pricing.html"
 },
 {
  "k": [
   "من دوله لدوله",
   "دوله لدوله",
   "عمله"
  ],
  "a": "أيوه. تختار الدولة في النموذج فتظهر أسعار الخدمات الأربع بعملتها.",
  "s": "pages/pricing.html + pages/order.html"
 },
 {
  "k": [
   "بتقسطوا",
   "تقسيط",
   "دفعات"
  ],
  "a": "المشاريع بتتقسم دفعاتها على مراحل التسليم، والاشتراك الشهري في أول كل شهر.",
  "s": "pages/faq.html"
 },
 {
  "k": [
   "بتدفعوا ازاي",
   "طريقه الدفع",
   "فيزا",
   "تحويل"
  ],
  "a": "الدفع بيتم بعد عرض مكتوب يوضح النطاق والسعر. مفيش دفع على الموقع خالص.",
  "s": "pages/faq.html + pages/order.html"
 },
 {
  "k": [
   "فاتوره",
   "بند يظهر"
  ],
  "a": "سعر مكتوب قبل البدء. لا فاتورة غامضة ولا بند بيظهر بعد التسليم.",
  "s": "pages/pricing.html"
 },
 {
  "k": [
   "خصم",
   "كود خصم"
  ],
  "a": "في خانة كود خصم اختيارية في نموذج الطلب، لو معاك كود.",
  "s": "pages/order.html"
 },
 {
  "k": [
   "معايير ايه",
   "انهي معايير",
   "اصدار الدليل"
  ],
  "a": "دليل GAHAR لاعتماد المستشفيات إصدار ٢٠٢٥ (فترة الاعتماد: ديسمبر ٢٠٢٤ حتى ديسمبر ٢٠٢٨)، وإصدار الرعاية الأولية الثاني ٢٠٢٥.",
  "s": "hosp.html + phc.html"
 },
 {
  "k": [
   "الدليل معتمد",
   "دليلكم معتمد"
  ],
  "a": "الدليل الرسمي هو المرجع. المعايير المنشورة على الموقع ترجع لنص الدليل الرسمي بإصداره وتاريخه، والمرجع عند أي خلاف هو الدليل.",
  "s": "pages/about.html + library.html"
 },
 {
  "k": [
   "علاقه الفصول بالدليل",
   "نص الدليل",
   "الدليل الرسمي"
  ],
  "a": "الفصول على الموقع قراءة عملية في المعايير المنشورة، ومعاها النص المرجعي اللي بيستند عليه كل بند. المحتوى مش بديل عن الدليل الرسمي، والدليل هو المرجع عند أي خلاف.",
  "s": "pages/about.html + library.html"
 },
 {
  "k": [
   "الفصول كامله",
   "كام فصل",
   "فصول ناقصه"
  ],
  "a": "المستشفيات: {{HOSP_STATE}}. الرعاية الأولية: {{PHC_STATE}}.",
  "s": "hosp.html + phc.html"
 },
 {
  "k": [
   "نسخه انجليزي",
   "بالانجليزي",
   "english"
  ],
  "a": "أيوه: فصول المستشفيات متاحة بالإنجليزي بصفحات كاملة، والرعاية الأولية كمان — ١٤ فصل وقسم APC بصفحات إنجليزية كاملة (١٥ صفحة) في مكتبة الرعاية الأولية. وفي كل صفحة إنجليزية لينك للنسخة العربية.",
  "s": "en/chapters.html"
 },
 {
  "k": [
   "نماذج",
   "ادوات جاهزه",
   "قوالب",
   "نماذج جاهزه"
  ],
  "a": "في صفحة الأدوات: {{TOOLS_N}} أدوات عمل جاهزة للطباعة (APC · GSR · IPC · MMS · QPI · WFM)، تستخدمها في المراجعة الداخلية. مش لكل فصول المكتبة — اللي ليه أداة مذكور في صفحة الأدوات.",
  "s": "instruments/index.html"
 },
 {
  "k": [
   "الزياره التقييميه",
   "زياره الهييه"
  ],
  "a": "لا، مراجعة بمنطق مراجع الهيئة قبل الزيارة الحقيقية: أين سيقف، وماذا سيسأل، وأي الفجوات نقيسها ونسمّيها ونرتّبها بالأولوية. ومعاها قراءة فجوات مقابل معايير GAHAR.",
  "s": "pages/products.html"
 },
 {
  "k": [
   "لوحه موشرات",
   "موشرات",
   "dashboard"
  ],
  "a": "أيوه في التحليل الشهري: لوحة مؤشرات تشغيلية، وقراءة شهرية مكتوبة، ومؤشرات جودة مرتبطة بالمعايير، وتنبيه مبكر عند انحراف مؤشر.",
  "s": "pages/products.html"
 },
 {
  "k": [
   "اكتر حاجه بتسقط",
   "بتسقط",
   "السلامه",
   "المنشاه ترسب",
   "بترسب"
  ],
  "a": "السلامة أول حاجة بتتختبر في الممر مش في الورق. متطلبات السلامة (GSR) مش فصل كالفصول: بتتقيّم داخل الفصول اللي بتنتمي ليها، ومتطلب واحد «غير مستوفٍ» بيوقف قرار الاعتماد كله. صفحة GSR بتشرح القاعدة دي ومعاها قائمة فحص ذاتي.",
  "s": "hosp-gsr.html"
 },
 {
  "k": [
   "بتكتبوا السياسات",
   "السياسات"
  ],
  "a": "بنكتبها: سياسات وإجراءات بأكواد المعايير، مع مرفقات وسجلات لكل سياسة، وقائمة تحقق مكتملة.",
  "s": "pages/products.html"
 },
 {
  "k": [
   "بياناتنا",
   "تحفظ فين",
   "الخصوصيه"
  ],
  "a": "الملفات تفضل في حوزتك وتتسلّمك كاملة، ومفيش أي بيانات مرضى في الشغل من الأصل.",
  "s": "pages/faq.html"
 },
 {
  "k": [
   "تليفون",
   "رقم تليفون",
   "واتساب"
  ],
  "a": "مفيش رقم هاتف منشور. التواصل عبر النموذج أو البريد tasleemly.team@gmail.com.",
  "s": "pages/contact.html"
 },
 {
  "k": [
   "برد امتي",
   "مواعيد الرد",
   "وقت الرد"
  ],
  "a": "مواعيد الرد {{HOURS}}.",
  "s": "pages/contact.html"
 },
 {
  "k": [
   "لسه ما بداناش",
   "منشاه جديده",
   "لسه باديين"
  ],
  "a": "ينفع. فحص الجاهزية الأولية المجاني متاح لعدد محدود كل شهر: تبعت تقييمك الذاتي أو إجابات ١٠ أسئلة، ونرجعلك بأكبر ٣ فجوات وخطة إغلاقها. والفحص عن بُعد، ولا يشمل زيارة ميدانية.",
  "s": "pages/pricing.html"
 },
 {
  "k": [
   "الاعتماد بياخد وقت",
   "مده الاعتماد"
  ],
  "a": "مدة الاعتماد قرار جهار مش قرارنا. اللي بنقوله مدد شغلنا: تقييم {{DUR_GAP}}، ملف الأدلة {{DUR_EVID}}، الزيارة {{DUR_MOCK}}.",
  "s": "pages/pricing.html"
 },
 {
  "k": [
   "هنعدي المراجعه",
   "نعدي المراجعه",
   "هنعدي"
  ],
  "a": "لا، مفيش حد يقدر يضمن قرار الجهة. اللي بنلتزم بيه إننا نراجع ملف الأدلة مقابل المعايير المنشورة، ونسمّي الفجوات ونرتّبها بالأولوية قبل المراجعة.",
  "s": "pages/faq.html"
 },
 {
  "k": [
   "يجي المنشاه",
   "ميداني",
   "عن بعد"
  ],
  "a": "الأساس عن بُعد: تقييم الفجوات وبناء الملف والتحليل. الزيارة التقييمية بس ميدانية وبتترتب حسب الحالة.",
  "s": "pages/faq.html"
 },
 {
  "k": [
   "شغل قديم",
   "امثله شغل",
   "اسماء منشات"
  ],
  "a": "ما بنذكرش أسماء منشآت عملنا معها. اللي نقدر نوريه هو المنهج: الفصول المنشورة، والأدوات، وطريقة العرض والتسليم.",
  "s": "pages/about.html"
 },
 {
  "k": [
   "الامارات",
   "قطر",
   "الكويت",
   "الخليج"
  ],
  "a": "أيوه، عن بُعد في الخليج كلها: السعودية والإمارات وقطر والكويت. اطلب عرض سعر من النموذج، ويصلك مكتوبًا.",
  "s": "pages/order.html + pages/faq.html"
 },
 {
  "k": [
   "متابعه بعد",
   "بعد ما نخلص",
   "متابعه شهريه"
  ],
  "a": "في متابعة شهرية بعد التهيئة: تحليل مؤشرات وتقرير مكتوب كل شهر.",
  "s": "pages/pricing.html"
 },
 {
  "k": [
   "الخبره",
   "خبرتكم",
   "الفريق",
   "الخبره بتاعتكم",
   "خبره الفريق"
  ],
  "a": "فريق من خبراء الاعتماد والجودة، بخبرة عملية: إدارة الجودة، وتهيئة وحدات الرعاية الأولية والمستشفيات، وبناء ملفات اعتماد كاملة.",
  "s": "pages/about.html"
 },
 {
  "k": [
   "نحافظ علي الاعتماد",
   "تجديد الاعتماد"
  ],
  "a": "في متطلبات APC استمرار الامتثال بعد الاعتماد، والتحليل الشهري بيحافظ على المؤشرات بعد الاعتماد.",
  "s": "hosp.html + pages/products.html"
 },
 {
  "k": [
   "ترفضوا شغل",
   "رفض الشغل"
  ],
  "a": "لو الطلب محتاج ترخيصًا مهنيًا أو مسؤولية قانونية، بنرفضه ونقول السبب. وما بندّعيش صفة رسمية لدى جهار ولا نضمن قرار الاعتماد.",
  "s": "pages/products.html + pages/about.html"
 },
 {
  "k": [
   "اتكلم مع حد",
   "تواصل مع الفريق"
  ],
  "a": "أيوه: اكتب سؤالك في النموذج أو ابعت على tasleemly.team@gmail.com، والرد بيوصلك على بريدك.",
  "s": "pages/contact.html"
 }
];


  /* ---------- English Q&A (first 10, mirrors the Arabic answers) ---------- */
  var FAQ_EN = [
 {
  "k": ["gahar", "what is gahar", "general authority for healthcare accreditation", "who accredits"],
  "a": "GAHAR is the General Authority for Healthcare Accreditation and Regulation, the body that accredits healthcare facilities in Egypt and publishes the standards on its official site.",
  "s": "library.html"
 },
 {
  "k": ["small hospital", "bed count", "number of beds", "small facility", "how many beds"],
  "a": "Yes. {{HOSP_STATE}} — and price is set by the size and specialty of the facility.",
  "s": "hosp.html + pages/pricing.html"
 },
 {
  "k": ["where do you work", "do you have an office", "which countries", "where are you based"],
  "a": "Remotely, in Egypt and the Gulf: Saudi Arabia, the UAE, Qatar and Kuwait. There is no field office, and the assessment visit is arranged case by case.",
  "s": "pages/faq.html + pages/order.html"
 },
 {
  "k": ["how much", "how much does it cost", "price", "cost", "pricing", "your fees"],
  "a": "Price is set in a written quote for each facility, by its size, specialty and scope. Request a quote from the form and it is fixed in writing before work starts. There is no payment on the site.",
  "s": "pages/pricing.html + pages/order.html"
 },
 {
  "k": ["free assessment", "is it really free", "free of charge", "free"],
  "a": "{{FREE_ANSWER}}",
  "s": "pages/pricing.html + pages/faq.html"
 },
 {
  "k": ["until when", "when does it end", "deadline", "offer ends", "last date"],
  "a": "The free initial check is available for a limited number of slots each month.",
  "s": "pages/pricing.html"
 },
 {
  "k": ["do you guarantee accreditation", "guarantee accreditation", "guarantee", "is it guaranteed"],
  "a": "No. The accreditation decision is GAHAR's alone. What we commit to is reviewing the evidence file against the published standards, naming the gaps and ranking them by priority before the review.",
  "s": "pages/faq.html"
 },
 {
  "k": ["difference between you", "accreditation office", "self-service platforms", "why you and not"],
  "a": "Platforms give you tools and leave you to execute. We write the policies, build the evidence file, and review in the surveyor's logic, with hands-on experience.",
  "s": "pages/faq.html"
 },
 {
  "k": ["how long does it take", "how long", "duration", "timeline"],
  "a": "Gap assessment {{DUR_GAP}}, evidence file build {{DUR_EVID}}, assessment visit {{DUR_MOCK}}. The monthly analysis is a subscription.",
  "s": "pages/pricing.html"
 },
 {
  "k": ["patient data", "patient records", "patient information"],
  "a": "No. There is no patient data at all: the work is on policies, registers and aggregated indicators, and the files stay with you and are handed over to you complete.",
  "s": "pages/faq.html"
 },
 {
  "k": ["do you train", "team training", "training"],
  "a": "The assessment visit includes a review in the surveyor's logic, a one-hour training for the facility's team, and a correction plan before the real visit.",
  "s": "pages/products.html"
 },
 {
  "k": ["who is behind tasleemly", "who are you", "who is behind"],
  "a": "Tasleemly is run by a team of accreditation and quality experts, with practical experience. The site does not publish the team's names — if you need to know who will do the work on your facility, write your question and the team will reply.",
  "s": "pages/about.html"
 },
 {
  "k": ["not your work", "your limits", "what you do not do"],
  "a": "We have no official status, we do not issue certificates, and we do not guarantee a decision. If a request needs a professional licence or legal liability, we decline it and say why.",
  "s": "pages/about.html + pages/products.html"
 },
 {
  "k": ["preparation and accreditation", "difference between preparation", "readiness and accreditation"],
  "a": "Preparation is our work: getting the facility and its evidence file ready under the published standards. Accreditation is GAHAR's decision alone, and we do not issue it.",
  "s": "pages/faq.html"
 },
 {
  "k": ["clinics", "primary care centres", "hospitals only", "primary care"],
  "a": "Both: the hospital guide, 2025 edition ({{HOSP_CH}} chapters), and the primary care centers guide, second edition 2025 ({{PHC_CH}} chapters). Both are published in English as full pages too: 17 hospital pages (including the safety-requirements page) and 15 primary care pages.",
  "s": "hosp.html + phc.html"
 },
 {
  "k": ["laboratory", "lab", "radiology centre", "imaging centre"],
  "a": "Our published work covers the two guides: hospitals, and primary care centers. If your facility type is different, send it in the form and we will answer for your case.",
  "s": "library.html"
 },
 {
  "k": ["cbahi", "saudi standards", "spahi"],
  "a": "Readiness support on CBAHI standards from the published official sources, with the same method, and it is not an official assessment. The accreditation decision belongs to the awarding body.",
  "s": "pages/faq.html"
 },
 {
  "k": ["how do i start", "get started", "how to start"],
  "a": "From the request form: you pick the service and the country, write your details, and the reply reaches your email. There is no payment on the site.",
  "s": "pages/order.html"
 },
 {
  "k": ["contract", "written agreement", "is there a contract", "signed offer"],
  "a": "Every engagement has a written offer stating scope and price before work starts, written weekly deliverables, and a regular follow-up meeting.",
  "s": "pages/pricing.html + pages/faq.html"
 },
 {
  "k": ["what do you deliver", "deliverables", "what do i get"],
  "a": "A {{REPORT_PAGES}}-page report with the largest gaps ranked by severity and a closure plan, or a policy and procedure file with standard codes, its attachments, and a complete evidence checklist.",
  "s": "pages/products.html"
 },
 {
  "k": ["paper or electronic", "editable files", "file format"],
  "a": "Delivered in editable and printable formats, and the files stay with you and are handed over to you complete at the end.",
  "s": "pages/products.html + pages/faq.html"
 },
 {
  "k": ["why are prices not", "why not listed", "no prices on the site"],
  "a": "Because the price depends on the facility's size, specialty and scope. Request a quote from the form and you get it in writing, fixed in the offer.",
  "s": "pages/pricing.html"
 },
 {
  "k": ["another country", "different country", "currency", "which currency"],
  "a": "Yes. Pick your country in the form and request a quote; the quote comes in that country's currency.",
  "s": "pages/pricing.html + pages/order.html"
 },
 {
  "k": ["installments", "instalments", "payment in stages", "split payments"],
  "a": "Project payments are split across delivery stages, and the monthly subscription is due at the start of each month.",
  "s": "pages/faq.html"
 },
 {
  "k": ["how do you pay", "payment method", "visa", "bank transfer"],
  "a": "Payment comes after a written offer setting out the scope and the price. There is no payment on the site at all.",
  "s": "pages/faq.html + pages/order.html"
 },
 {
  "k": ["invoice", "hidden line", "extra charge"],
  "a": "A price written before the work starts. No vague invoice and no line that appears after delivery.",
  "s": "pages/pricing.html"
 },
 {
  "k": ["discount", "promo code", "coupon"],
  "a": "There is an optional discount-code field in the request form, if you have a code.",
  "s": "pages/order.html"
 },
 {
  "k": ["which standards", "what standards", "which edition", "gahar edition"],
  "a": "The GAHAR hospital accreditation guide, 2025 edition (accreditation period: December 2024 to December 2028), and the second edition of the primary care guide, 2025.",
  "s": "hosp.html + phc.html"
 },
 {
  "k": ["is your guide approved", "official guide", "is the guide accredited"],
  "a": "The official guide is the reference. The standards published on the site go back to the official guide's text with its edition and date, and the guide is the reference in any disagreement.",
  "s": "pages/about.html + library.html"
 },
 {
  "k": ["how do chapters relate", "guide text", "official guide text"],
  "a": "The chapters on the site are a practical reading of the published standards, with the reference text each item relies on. The content is not a substitute for the official guide, and the guide is the reference in any disagreement.",
  "s": "pages/about.html + library.html"
 },
 {
  "k": ["how many chapters", "all chapters", "chapters complete", "missing chapters"],
  "a": "Hospitals: {{HOSP_STATE}}. Primary care: {{PHC_STATE}}.",
  "s": "hosp.html + phc.html"
 },
 {
  "k": ["english version", "in english", "arabic only"],
  "a": "Yes: the hospital chapters are available in English as full pages, and so is primary care — 14 chapters plus the APC section as full English pages (15 pages) in the primary care library. Every English page also links to the Arabic version.",
  "s": "en/chapters.html"
 },
 {
  "k": ["templates", "tools", "ready-made forms", "checklists"],
  "a": "The tools page has {{TOOLS_N}} printable work tools (APC · GSR · IPC · MMS · QPI · WFM) for internal review. Not every chapter has one — the tools page lists which do.",
  "s": "instruments/index.html"
 },
 {
  "k": ["mock survey", "mock inspection", "assessment visit", "practice visit"],
  "a": "No — it is a review in the surveyor's logic before the real visit: where the surveyor will stand, what they will ask, and which gaps we measure, name and rank. It comes with a gap read against the GAHAR standards.",
  "s": "pages/products.html"
 },
 {
  "k": ["dashboard", "indicators", "kpi"],
  "a": "Yes, in the monthly analysis: an operational indicators dashboard, a written monthly reading, quality indicators linked to the standards, and an early warning when an indicator drifts.",
  "s": "pages/products.html"
 },
 {
  "k": ["what fails most", "why do facilities fail", "gsr", "safety requirements"],
  "a": "Safety is the first thing tested in the corridor, not on paper. The safety requirements (GSR) are not a chapter like the chapters: they are assessed inside the chapters they belong to, and a single \"not met\" requirement stops the whole accreditation decision. The GSR page explains this rule and has a self-assessment checklist.",
  "s": "hosp-gsr.html"
 },
 {
  "k": ["do you write the policies", "policies", "procedures"],
  "a": "We write them: policies and procedures with the standard codes, with attachments and registers for each policy, and a complete checklist.",
  "s": "pages/products.html"
 },
 {
  "k": ["our data", "where is it stored", "privacy"],
  "a": "The files stay with you and are handed over to you complete, and there is no patient data in the work to begin with.",
  "s": "pages/faq.html"
 },
 {
  "k": ["phone", "phone number", "whatsapp", "call you"],
  "a": "There is no published phone number. Contact is through the form or the email tasleemly.team@gmail.com.",
  "s": "pages/contact.html"
 },
 {
  "k": ["when do you reply", "reply hours", "response time"],
  "a": "Reply hours are {{HOURS}}.",
  "s": "pages/contact.html"
 },
 {
  "k": ["new facility", "haven't started", "just starting"],
  "a": "Yes. Your free initial readiness check is available to a limited number each month: you send your self-assessment or answers to ten questions, and we come back with the three largest gaps and a plan to close them. The check is remote and does not include an on-site visit.",
  "s": "pages/pricing.html"
 },
 {
  "k": ["how long is accreditation", "accreditation duration", "how long does accreditation take"],
  "a": "The accreditation duration is GAHAR's decision, not ours. What we state is our own work durations: assessment {{DUR_GAP}}, evidence file {{DUR_EVID}}, visit {{DUR_MOCK}}.",
  "s": "pages/pricing.html"
 },
 {
  "k": ["will we pass", "pass the review", "pass the survey"],
  "a": "No one can guarantee the authority's decision. What we commit to is reviewing the evidence file against the published standards, naming the gaps and ranking them by priority before the review.",
  "s": "pages/faq.html"
 },
 {
  "k": ["on site", "onsite", "do you come to the facility", "remote work"],
  "a": "The base is remote: the gap assessment, building the file and the analysis. Only the assessment visit is on site, and it is arranged case by case.",
  "s": "pages/faq.html"
 },
 {
  "k": ["past work", "examples of work", "client names", "references"],
  "a": "We do not name the facilities we have worked with. What we can show is the method: the published chapters, the tools, and the way the offer and the delivery work.",
  "s": "pages/about.html"
 },
 {
  "k": ["uae", "qatar", "kuwait", "gulf", "saudi arabia"],
  "a": "Yes, remotely across the Gulf: Saudi Arabia, the UAE, Qatar and Kuwait. Request a quote from the form and it reaches you in writing.",
  "s": "pages/order.html + pages/faq.html"
 },
 {
  "k": ["follow-up", "after we finish", "monthly follow-up"],
  "a": "There is monthly follow-up after preparation: an indicators analysis and a written report every month.",
  "s": "pages/pricing.html"
 },
 {
  "k": ["experience", "your team", "team experience", "background"],
  "a": "A team of accreditation and quality experts, with practical experience: quality management, preparing primary care units and hospitals, and building complete accreditation files.",
  "s": "pages/about.html"
 },
 {
  "k": ["maintain accreditation", "renew accreditation", "renewal"],
  "a": "The APC requirements cover continued compliance after accreditation, and the monthly analysis keeps the indicators up after accreditation.",
  "s": "hosp.html + pages/products.html"
 },
 {
  "k": ["do you refuse work", "refuse", "decline work"],
  "a": "If a request needs a professional licence or legal liability, we decline it and say why. And we do not claim official status with GAHAR or guarantee an accreditation decision.",
  "s": "pages/products.html + pages/about.html"
 },
 {
  "k": ["talk to someone", "contact the team", "human", "speak to a person"],
  "a": "Yes: write your question in the form or send it to tasleemly.team@gmail.com, and the reply reaches your email.",
  "s": "pages/contact.html"
 }
 ];

  function faqList() { return (typeof document !== 'undefined' && lang() === 'en') ? FAQ_EN : FAQ; }
  function scoreFaq(text, arr) {
    var best = { i: -1, s: 0 };
    for (var i = 0; i < arr.length; i++) {
      var sc = 0, ks = arr[i].k;
      for (var j = 0; j < ks.length; j++) {
        if (ks[j] && text.indexOf(ks[j]) !== -1) sc += (ks[j].indexOf(' ') !== -1 ? 3 : 1);
      }
      if (sc > best.s) { best = { i: i, s: sc }; }
    }
    return best;
  }

  // Clinical-advice guard: a clinical question goes to the team unless it is clearly
  // asking for a standard's text. Ambiguous clinical questions go to the team.
  var CLINICAL_WORDS = ['علاج','جرعة','جرعات','دواء','دوا','مضاد حيوي','مريضي','مريض','المريض بتاعي','تشخيص','أعراض','حقنة','عدوى',
    'حرارة','سخونية','جرح','ألم','وجع','تسمم','سقوط','إسهال','ترجيع','نزيف','تنفس','سكر','كسر','حرق','إغماء','تشنج','حساسية','صداع','دوخة','كحة',
    'treatment','dose','dosage','medicine','medication','antibiotic','my patient','patient','diagnose','symptoms','blood pressure','infection',
    'fever','wound','pain','bleeding','seizure','allergy'];
  var DECISION_CUES = ['أعمل إيه','اعمل ايه','أعمل ايه','أعمله','أعملها','أتصرف','إيه التصرف','نعمل إيه','أعالجه','أعالج','إزاي أعالج','أعطيه','أدّي',
    'what should i do','should i','should we','how do i treat','how should i treat','what do i give','what should i give'];
  var TEXT_CUES = ['متطلب','متطلبات','بنود','بند','يقول إيه','بتقول إيه','نص','معيار','معايير','فصل','فصول','كود','مكتبة',
    'require','requirement','standard','chapter','section','code','library'];
  function isClinical(q) {
    var s = String(q || '').toLowerCase();
    var i;
    function any(list) { for (i = 0; i < list.length; i++) { if (s.indexOf(list[i]) >= 0) return true; } return false; }
    var clinical = any(CLINICAL_WORDS);
    if (clinical && any(DECISION_CUES)) return true;   // clinical decision asked: team, even when a code is present
    if (any(TEXT_CUES)) return false;                  // asking for a standard's text: library
    return clinical;                                   // ambiguous clinical question: team
  }

  function classify(raw) {
    var text = norm(raw);
    if (!text) return { type: 'empty' };
    var h = score(text, HOSSAM);
    if (h.s >= 3) return { type: 'hossam', id: h.id, score: h.s };
    var f = typeof document !== 'undefined' ? scoreFaq(text, faqList()) : { i: -1, s: 0 };
    if (f.s >= 3) return { type: 'faq', id: 'faq' + f.i, score: f.s, faq: f.i };
    var a = score(text, INTENTS);
    if (a.s >= 2 && a.s - a.second >= 1) return { type: 'answer', id: a.id, score: a.s, second: a.second };
    if (f.s >= 2) return { type: 'faq', id: 'faq' + f.i, score: f.s, faq: f.i };
    return { type: 'team', score: a.s, second: a.second, near: a.id };
  }

  var INTENT_SRC = {
  "quote": "pages/order.html",
  "complaint": "pages/contact.html",
  "appointment": "pages/order.html",
  "legal": "pages/faq.html",
  "services": "pages/products.html",
  "prices": "pages/pricing.html",
  "guarantee": "pages/faq.html",
  "gahar_status": "pages/faq.html",
  "free_assessment": "pages/pricing.html",
  "durations": "pages/pricing.html",
  "patient_data": "pages/faq.html",
  "payment": "pages/pricing.html + pages/faq.html",
  "gulf": "pages/order.html",
  "remote": "pages/faq.html",
  "cbahi": "pages/faq.html",
  "platform_diff": "pages/faq.html",
  "contact": "pages/contact.html",
  "hours": "pages/contact.html",
  "training": "pages/products.html",
  "identity": "pages/about.html",
  "founder": "pages/about.html",
  "facility_needs": "pages/pricing.html",
  "limits": "pages/about.html",
  "files": "pages/products.html",
  "start": "pages/order.html",
  "facility_status": "pages/products.html",
  "phc_en": "en/chapters.html",
  "analytics": "pages/products.html"
  };

  /* مصادر خارجية: القناة والحسابات نفسها، مش صفحة داخل الموقع */
  var INTENT_EXT = {
    videos: [{ url: 'https://www.youtube.com/@Tasleemly', ar: 'قناة يوتيوب', en: 'YouTube channel' }],
    posts: [
      { url: 'https://www.linkedin.com/company/147066011/', ar: 'لينكدإن', en: 'LinkedIn' },
      { url: 'https://www.facebook.com/tasleemly', ar: 'فيسبوك', en: 'Facebook' }
    ]
  };

  var BYID = {};
  for (var _i = 0; _i < INTENTS.length; _i++) BYID[INTENTS[_i].id] = INTENTS[_i];

  var API = { classify: classify, norm: norm, INTENTS: INTENTS, HOSSAM: HOSSAM, TEXTS: A, ENDPOINT: ENDPOINT, TOKEN: TOKEN };

  /* ---------- الواجهة ---------- */
  if (typeof document === 'undefined') return API;

  function lang() { return (document.documentElement.lang || 'ar').toLowerCase().indexOf('en') === 0 ? 'en' : 'ar'; }
  function T() { return A[lang()]; }

  /* ---------- أرقام المكتبة: من الملف المولّد، مش مكتوبة بالإيد ---------- */
  function arDigits(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function num(n) { return lang() === 'en' ? String(n) : arDigits(n); }
  function famC(f) { return (CNT && CNT[lang()] && CNT[lang()][f]) || null; }
  function assetUrl(name) {
    var ss = document.querySelectorAll('script[src*="chat.js"]');
    var u = ss.length ? ss[ss.length - 1].src : '';
    var i = u.indexOf('assets/chat.js');
    return (i > -1 ? u.slice(0, i) : '') + 'assets/' + name;
  }
  function loadCounts() {
    if (CNT_P) return CNT_P;
    try {
      CNT_P = fetch(assetUrl('chat-counts.json'), { cache: 'no-cache' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) { CNT = j; return j; })
        .catch(function () { return null; });
    } catch (e) { CNT_P = Promise.resolve(null); }
    return CNT_P;
  }
  function stateText(f) {
    var c = famC(f), en = lang() === 'en';
    if (f === 'hosp') {
      if (!c) return en ? 'the library page shows exactly what is published' : 'صفحة المكتبة بتوضّح المنشور بالتفصيل';
      if (en) return c.pages - (c.safety || 0) + ' chapters: ' + c.full + ' in full standard-by-standard text, ' + c.article + ' as analysis pages, and a separate safety-requirements page (' + (c.safetyCodes || []).join('') + ')';
      return num(c.pages - (c.safety || 0)) + ' فصلًا: ' + num(c.full) + ' بالنص الكامل معيارًا بمعيار و' + num(c.article) + ' بصفحات تحليل عملية، وصفحة مستقلة لمتطلبات السلامة \u2066' + (c.safetyCodes || []).join('') + '\u2069';
    }
    var ca = c || (CNT && CNT.ar && CNT.ar.phc) || null;
    var n = ca ? (ca.pages - (ca.safety || 0)) : 0;
    if (en) return n
      ? (n + ' chapters in English — the primary care chapters plus the APC section, on ' + ca.pages + ' pages — with a separate safety-requirements page (' + (ca.safetyCodes || []).join('') + ')')
      : 'published in Arabic only';
    if (!ca) return 'فصول الرعاية الأولية منشورة على صفحة المكتبة';
    return num(n) + ' فصل عربي منشور' + (ca.safety ? '، وصفحة متطلبات السلامة \u2066' + (ca.safetyCodes || []).join('') + '\u2069' : '');
  }

  /* ---------- بحث الفصول: فهرس محلي مولّد من صفحات المكتبة ---------- */
  var IDX = null, IDX_P = null;
  var STOP = { 'في': 1, 'من': 1, 'عن': 1, 'علي': 1, 'الي': 1, 'ايه': 1, 'هو': 1, 'هي': 1, 'ازاي': 1, 'كام': 1, 'هل': 1, 'ولا': 1, 'او': 1, 'ان': 1, 'ده': 1, 'دي': 1, 'علي': 1, 'the': 1, 'and': 1, 'of': 1, 'to': 1, 'is': 1, 'are': 1, 'what': 1, 'how': 1, 'for': 1, 'in': 1, 'on': 1, 'do': 1, 'does': 1 };
  function loadIndex() {
    if (IDX_P) return IDX_P;
    try {
      IDX_P = fetch(assetUrl('chat-index-' + lang() + '.json'), { cache: 'force-cache' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) { IDX = j; return j; })
        .catch(function () { return null; });
    } catch (e) { IDX_P = Promise.resolve(null); }
    return IDX_P;
  }
  function qTokens(q) {
    return norm(q).split(' ').filter(function (t) { return t.length > 2 && !STOP[t]; });
  }
  function searchIdx(q) {
    if (!IDX || !IDX.chapters) return [];
    var ts = qTokens(q);
    if (!ts.length) return [];
    var hits = [], need = ts.length > 1 ? 2 : 1;
    var qn = norm(q), upper = String(q).toUpperCase();
    for (var i = 0; i < IDX.chapters.length; i++) {
      var ch = IDX.chapters[i], ct = norm(ch.t), es = ch.s || [];
      /* نتيجة على مستوى الفصل نفسه */
      var cHit = 0;
      for (var c = 0; c < ts.length; c++) { if (ct.indexOf(ts[c]) !== -1) cHit++; }
      var codeHit = ch.c && new RegExp('(^|[^A-Z])' + ch.c + '([^A-Z]|$)').test(upper) ? 1 : 0;
      if (codeHit || (cHit >= Math.min(2, ts.length) && cHit > 0)) {
        hits.push({ s: 15 + cHit * 2 + (codeHit ? 6 : 0), ch: ch, chapter: true });
      }
      for (var j = 0; j < es.length; j++) {
        var e = es[j], et = norm(e.t), ex = norm(e.x), sc = 0, m = 0;
        for (var k = 0; k < ts.length; k++) {
          var tok = ts[k];
          if (et.indexOf(tok) !== -1) { sc += 6; m++; }
          else if (ex.indexOf(tok) !== -1) { sc += 2; m++; }
          else if (ct.indexOf(tok) !== -1) { sc += 1; }
        }
        var ph = norm(q);
        if (ph.length > 3) {
          if (et.indexOf(ph) === 0) sc += 10;
          else if (et.indexOf(ph) !== -1) sc += 5;
        }
        sc -= Math.min(6, Math.floor(et.length / 40));
        if (m >= need && sc > 0) hits.push({ s: sc, e: e, ch: ch });
      }
    }
    hits.sort(function (a, b) { return b.s - a.s; });
    var out = [], seenCh = {};
    for (var h = 0; h < hits.length && out.length < 3; h++) {
      var it = hits[h];
      if (it.chapter) { if (!seenCh[it.ch.c]) { seenCh[it.ch.c] = 1; out.push(it); } }
      else out.push(it);
    }
    return out;
  }
  /* جرد الفيديوهات: منشور على يوتيوب، ولا متضمّن جوّه صفحة الموقع بس. مش نفس الحاجة. */
  function wrapCodes(arr) { return '\u2066' + arr.join(' · ') + '\u2069'; }
  /* جذر الموقع من مسار السكربت نفسه — متاح بره نطاق الواجهة كمان */
  function rootBase() {
    try {
      var ss = document.querySelectorAll('script[src*="chat.js"]');
      var u = ss.length ? ss[ss.length - 1].src : '';
      var i = u.indexOf('assets/chat.js');
      return i > -1 ? u.slice(0, i) : '';
    } catch (e) { return ''; }
  }
  /* اسم الدليل جنب أي كود فصل — نفس الكود موجود في الدليلين (PCC مثلاً) */
  function guideLabel(g) {
    var en = lang() === 'en';
    if (g === 'phc') return en ? 'the primary care guide' : 'دليل الرعاية الأولية';
    return en ? 'the hospital guide' : 'دليل المستشفيات';
  }
  /* فيديو الفصل: الفهرس بيغطي المستشفيات؛ الرعاية الأولية بتيجي من الجرد المولّد */
  function videoYtForChapter(ch) {
    if (!ch) return '';
    if (ch.yt) return ch.yt;
    var f = (CNT && CNT.facts) || {};
    var py = f.videoYtPhc || [];
    for (var i = 0; i < py.length; i++) {
      if (py[i].page === ch.u) return py[i].url;
    }
    return '';
  }
  function videoBody() {
    try { return videoBody2(); } catch (e) { return ''; }
  }
  function videoBody2() {
    var f = (CNT && CNT.facts) || {};
    var en = lang() === 'en';
    var out = [];
    var hosp = (famC('hosp') || {}).withVideo || [];
    if (hosp.length) {
      out.push(en
        ? ('On YouTube: ' + num(hosp.length) + ' hospital chapters, and each video also plays inside its chapter page:\n' + wrapCodes(hosp))
        : ('على يوتيوب: ' + num(hosp.length) + ' فصل من فصول المستشفيات، وكل فيديو بيتشغّل جوّه صفحة فصله كمان:\n' + wrapCodes(hosp)));
    }
    var py = f.videoYtPhc || [];
    for (var i = 0; i < py.length; i++) {
      var u1 = rootBase() + py[i].page;
      out.push(en
        ? ('From ' + guideLabel(py[i].guide) + ': chapter ' + py[i].code + ' has its video on the channel and embedded inside its page: ' + u1)
        : ('ومن ' + guideLabel(py[i].guide) + ': فصل ' + py[i].code + ' الفيديو على القناة ومتضمّن جوّه صفحته: ' + u1));
    }
    var eo = f.videoEmbedOnly || [];
    for (var j = 0; j < eo.length; j++) {
      var u2 = rootBase() + eo[j].page;
      out.push(en
        ? ('Embedded on the site (not published on YouTube): chapter ' + eo[j].code + ' of ' + guideLabel(eo[j].guide) + ', the video is inside its page: ' + u2)
        : ('متضمّن في الموقع (مش منشور على يوتيوب): فصل ' + eo[j].code + ' في ' + guideLabel(eo[j].guide) + '، الفيديو جوّه صفحته: ' + u2));
    }
    var hf = f.homeFilm;
    if (hf && hf.seconds) {
      var u3 = rootBase() + (hf.page || 'index.html');
      out.push(en
        ? ('There is also an intro film on the home page, ' + num(hf.seconds) + ' seconds: ' + u3)
        : ('وفي فيلم تعريفي على الصفحة الرئيسية، ' + num(hf.seconds) + ' ثانية: ' + u3));
    }
    return out.join('\n\n');
  }
  /* ---------- حقائق الموقع: من نفس ملف الأعداد ---------- */
  function fact(k) { var f = CNT && CNT.facts; return (f && f[k]) || ''; }
  function fv(arKey, enKey) { return fact(lang() === 'en' ? enKey : arKey); }
  function freeDateText() { return ''; }
  function freeActive() { return null; }
  function freeOfferText() {
    return lang() === 'en' ? 'free and available to a limited number each month' : 'مجاني، ومتاح لعدد محدود كل شهر';
  }
  function freeUntilText() {
    return lang() === 'en'
      ? 'The free initial check is available for a limited number of slots each month.'
      : 'الفحص المبدئي المجاني متاح لعدد محدود كل شهر.';
  }
  function freeAnswerText() {
    var en = lang() === 'en';
    return en
      ? 'Your free initial readiness check is available to a limited number each month: you send your self-assessment or answers to ten questions, and we come back with the three largest gaps and a plan to close them. The check is remote and does not include an on-site visit, and carries no commitment.'
      : 'فحص الجاهزية الأولية المجاني متاح لعدد محدود كل شهر: تبعت تقييمك الذاتي أو إجابات ١٠ أسئلة، ونرجعلك بأكبر ٣ فجوات وخطة إغلاقها. والفحص عن بُعد، ولا يشمل زيارة ميدانية، وبلا التزام.';
  }
  function subst(txt) {
    return String(txt)
      .replace(/\{\{HOSP_STATE\}\}/g, stateText('hosp'))
      .replace(/\{\{PHC_STATE\}\}/g, stateText('phc'))
      .replace(/\{\{VIDEO_BODY\}\}/g, videoBody())
      .replace(/\{\{REPORT_PAGES\}\}/g, fv('reportAr', 'reportEn'))
      .replace(/\{\{DUR_GAP\}\}/g, fv('durGapAr', 'durGapEn'))
      .replace(/\{\{DUR_EVID\}\}/g, fv('durEvidAr', 'durEvidEn'))
      .replace(/\{\{DUR_MOCK\}\}/g, fv('durMockAr', 'durMockEn'))
      .replace(/\{\{TOOLS_N\}\}/g, fv('toolsAr', 'toolsEn'))
      .replace(/\{\{HOURS\}\}/g, fv('hoursAr', 'hoursEn'))
      .replace(/\{\{HOSP_CH\}\}/g, String((famC('hosp') || {}).chapters || ''))
      .replace(/\{\{PHC_CH\}\}/g, String((famC('phc') || {}).chapters || ''))
      .replace(/\{\{FREE_DATE\}\}/g, freeDateText())
      .replace(/\{\{FREE_OFFER\}\}/g, freeOfferText())
      .replace(/\{\{FREE_UNTIL\}\}/g, freeUntilText())
      .replace(/\{\{FREE_ANSWER\}\}/g, freeAnswerText());
  }
  function fillTokens(txt, cb) {
    txt = String(txt).replace(/\{\{FREE\}\}/g, lang() === 'en' ? 'available now' : 'متاح حاليًا');
    if (txt.indexOf('{{') === -1) { cb(txt); return; }
    var done = false;
    function go() { if (done) return; done = true; cb(CNT ? subst(txt) : T().dataOff); }
    loadCounts().then(go);
    setTimeout(go, 1500);
  }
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
      scrollBottom();
      return d;
    }
    /* الارتفاع مايكونش اتحسب لحظة الإضافة، فبنعيد التمرير بعد ما المتصفح يرسم */
    function scrollBottom() {
      logEl.scrollTop = logEl.scrollHeight;
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(function () { logEl.scrollTop = logEl.scrollHeight; });
      }
      setTimeout(function () { logEl.scrollTop = logEl.scrollHeight; }, 0);
    }
    function formLink(label) {
      var a = document.createElement('a');
      a.className = 'tl-link';
      a.href = formUrl();
      a.textContent = label;
      logEl.appendChild(a);
      logEl.scrollTop = logEl.scrollHeight;
    }

    function rootUrl() {
      var ss = document.querySelectorAll('script[src*="chat.js"]');
      var u = ss.length ? ss[ss.length - 1].src : '';
      var i = u.indexOf('assets/chat.js');
      return i > -1 ? u.slice(0, i) : '';
    }
    var PAGE_NAMES = {
      'library.html': ['صفحة المكتبة', 'Library'],
      'hosp.html': ['فصول المستشفيات', 'Hospital chapters'],
      'phc.html': ['فصول الرعاية الأولية', 'Primary care chapters'],
      'hosp-gsr.html': ['متطلبات السلامة', 'Safety requirements'],
      'pages/pricing.html': ['صفحة الأسعار', 'Pricing'],
      'pages/faq.html': ['الأسئلة الشائعة', 'FAQ'],
      'pages/products.html': ['صفحة الخدمات', 'Services'],
      'pages/order.html': ['نموذج الطلب', 'Request form'],
      'pages/about.html': ['صفحة عن الشركة', 'About'],
      'pages/contact.html': ['صفحة التواصل', 'Contact'],
      'en/chapters.html': ['فهرس الفصول الإنجليزي', 'English chapter index'],
      'instruments/index.html': ['صفحة الأدوات', 'Tools page']
    };
    function srcLink(path) {
      var a = document.createElement('a');
      a.className = 'tl-link';
      var first = String(path).split('+')[0].trim();
      var nm = PAGE_NAMES[first];
      a.href = rootUrl() + first;
      a.textContent = (lang() === 'en' ? 'Source: ' : 'المصدر: ') + (nm ? nm[lang() === 'en' ? 1 : 0] : first);
      logEl.appendChild(a);
      logEl.scrollTop = logEl.scrollHeight;
    }
    function extSrc(links) {
      for (var i = 0; i < links.length; i++) {
        var l = links[i];
        var a = document.createElement('a');
        a.className = 'tl-link';
        a.href = l.url;
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = (lang() === 'en' ? 'Source: ' : 'المصدر: ') + (lang() === 'en' ? l.en : l.ar);
        logEl.appendChild(a);
        logEl.scrollTop = logEl.scrollHeight;
      }
    }
    function showFaq(it) {
      fillTokens(String(it.a), function (txt) {
        txt.split('\n\n').forEach(function (part) { if (part) bubble(part, 'bot'); });
        srcLink(it.s);
        scrollBottom();
      });
    }
    function pageLink(href, label) {
      var a = document.createElement('a');
      a.className = 'tl-link';
      a.href = rootUrl() + href;
      a.textContent = label;
      logEl.appendChild(a);
      logEl.scrollTop = logEl.scrollHeight;
    }
    /* صفحات المعايير بتطلع عنوان «Intent» / «الغرض» ملزوق في نص الجملة.
       العنوان بيتحط في سطر لوحده في اللغتين — النص نفسه مايتغيرش. */
    function cleanExcerpt(x) {
      var t = String(x || '');
      t = t.replace(/^(Standard statement:\s*){2,}/, 'Standard statement: ');
      t = t.replace(/([.!?])\s+Intent\s+/g, '$1\nIntent\n');
      t = t.replace(/^Intent\s+/, 'Intent\n');
      t = t.replace(/([.،؛])\s+الغرض\s+/g, '$1\nالغرض\n');
      t = t.replace(/^الغرض\s+/, 'الغرض\n');
      t = t.replace(/[ \t]{2,}/g, ' ');
      return t;
    }
    function showHits(hits) {
      bubble(T().hitsHead, 'bot');
      hits.forEach(function (h) {
        var ytv = videoYtForChapter(h.ch);
        if (h.chapter) {
          var dc = bubble(h.ch.t, 'bot');
          dc.className += ' tl-hit';
          pageLink(h.ch.u, T().openChapter + ' ' + h.ch.c);
          if (ytv) {
            var ac = document.createElement('a');
            ac.className = 'tl-link';
            ac.href = ytv;
            ac.target = '_blank';
            ac.rel = 'noopener';
            ac.textContent = T().videoOf + ' (' + h.ch.c + ')';
            logEl.appendChild(ac);
          }
          return;
        }
        var e = h.e, ttl = (e.c ? e.c + ' — ' : '') + e.t;
        var d = bubble(ttl, 'bot');
        d.className += ' tl-hit';
        if (e.x) { var xt = cleanExcerpt(e.x); bubble(xt.slice(0, 190) + (xt.length > 190 ? '…' : ''), 'bot'); }
        pageLink(h.ch.u + (e.a || ''), T().readMore + (e.c ? ' ' + e.c : ''));
        if (ytv) {
          var a = document.createElement('a');
          a.className = 'tl-link';
          a.href = ytv;
          a.target = '_blank';
          a.rel = 'noopener';
          a.textContent = T().videoOf + ' (' + h.ch.c + ')';
          logEl.appendChild(a);
        }
      });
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
      setTimeout(function () { logEl.scrollTop = logEl.scrollHeight; }, 60);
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
    loadCounts();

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
        fillTokens(String(T().answers[r.id] || T()[r.id] || ''), function (txt) {
          txt.split('\n\n').forEach(function (part) { if (part) bubble(part, 'bot'); });
          if (INTENT_EXT[r.id]) extSrc(INTENT_EXT[r.id]);
          else if (INTENT_SRC[r.id]) srcLink(INTENT_SRC[r.id]);
          bubble(T().invite, 'bot');
          if (BYID[r.id] && BYID[r.id].link) formLink(T().formBtn);
          scrollBottom();
        });
      } else if (r.type === 'faq') {
        showFaq(faqList()[r.faq]);
      } else if (r.type === 'hossam') {
        bubble(T().toTeam[r.id], 'bot');
        askEmail('hossam', r.id, q);
      } else {
        if (isClinical(q)) {
          bubble(T().clinical, 'bot');
          bubble(T().askTeam, 'bot');
          mailLink(T().teamEmail);
          askEmail('team', '', q);
          return;
        }
        var probe = bubble(T().searching, 'bot');
        loadIndex().then(function () {
          if (probe.parentNode) probe.parentNode.removeChild(probe);
          var hits = searchIdx(q);
          if (hits.length) {
            showHits(hits);
            bubble(T().invite, 'bot');
          } else {
            bubble(IDX ? T().noHits : T().searchOff, 'bot');
            bubble(T().askTeam, 'bot');
            mailLink(T().teamEmail);
            askEmail('team', '', q);
          }
        });
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();

  return API;
})();
if (typeof module !== 'undefined' && module.exports) module.exports = TL;
