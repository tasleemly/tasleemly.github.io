/* Tasleemly Virtual Office — single-file app (vanilla JS + three.js r128) */
(function () {
  'use strict';

  var KEY = 'tasleemly-office-v1';

  /* ---------------- i18n ---------------- */
  var STR = {
    ar: {
      appTitle: 'مقر تسلملي الافتراضي', preview: 'معاينة', role: 'الدور',
      roleOwner: 'المالك (حسام)', roleTeam: 'عضو فريق', roleClient: 'عميل',
      view3d: 'المكتب 3D', view2d: 'لوحة 2D',
      storage: 'البيانات محفوظة على الجهاز ده فقط في المتصفح (localStorage). مفيش مزامنة بين الأجهزة ولا قاعدة بيانات سحابية في النسخة دي. تقدر تصدّر نسخة JSON من الإعدادات.',
      tabs: { office: 'المكتب', team: 'الفريق', tasks: 'المهام', today: 'اليوم', leads: 'عملاء محتملون', settings: 'الإعدادات' },
      hint: 'اسحب للدوران · عجلة الماوس للتقريب · اضغط على أي شخص أو قسم',
      legendAvailable: 'متاح', legendBusy: 'مشغول', legendAway: 'خارج المكتب',
      quickNav: 'تنقل سريع',
      pickSomeone: 'اضغط على شخص أو قسم في المكتب، أو اختار من التنقل السريع.',
      dept: 'القسم', people: 'الأشخاص', openTasks: 'مهام مفتوحة',
      entrance: 'المدخل', corridor: 'الممر', tasksTitle: 'لوحة المهام',
      responsibilities: 'المسؤوليات', deliverable: 'اللي بيسلّمه', lastUpdate: 'آخر تحديث',
      availability: 'التوفر', currentTasks: 'المهام الحالية',
      availAvailable: 'متاح', availBusy: 'مشغول', availAway: 'خارج المكتب',
      kindEmployee: 'موظف حقيقي له حساب', kindPersona: 'شخصية افتراضية (بيانات يدوية)', kindAi: 'مساعد AI غير مربوط',
      kindNote: 'مفيش أي حساب أو وكيل مربوط بالتطبيق في النسخة دي. كل البيانات هنا يدوية.',
      statusNew: 'جديدة', statusDoing: 'قيد التنفيذ', statusReview: 'بانتظار المراجعة', statusDone: 'مكتملة',
      addTask: 'مهمة جديدة', addPerson: 'إضافة شخص', addDept: 'إضافة قسم', addLead: 'عميل محتمل جديد',
      edit: 'تعديل', del: 'حذف', save: 'حفظ', cancel: 'إلغاء', close: 'إغلاق', next: 'الخطوة اللي بعدها',
      handoff: 'تسليم قسم', handoffTitle: 'تسليم المهمة لقسم تاني',
      fromDept: 'من قسم', toDept: 'إلى قسم', handedBy: 'مين سلّم', delivered: 'إيه اللي اتسلّم', nextOwner: 'مين عليه الخطوة الجاية',
      history: 'سجل التسليم', overdue: 'متأخر', dueToday: 'مطلوب النهاردة', ownerDecision: 'ينتظر قرار المالك',
      todayTitle: 'لوحة اليوم', emptyList: 'مفيش حاجة هنا.',
      taskTitle: 'عنوان المهمة', project: 'المشروع', owner: 'المسؤول عن التسليم', due: 'الموعد', status: 'الحالة', output: 'المخرج المطلوب',
      needsOwner: 'محتاج قرار المالك', allProjects: 'كل المشاريع', allPeople: 'كل الأشخاص',
      leadsTitle: 'عملاء محتملون', leadName: 'الاسم', facility: 'المنشأة', stage: 'المرحلة', lastContact: 'آخر تواصل', nextAction: 'الإجراء التالي', nextDate: 'ميعاد الإجراء',
      stageNew: 'جديد', stageContacted: 'تم التواصل', stageReplied: 'رد', stageQuoted: 'عرض سعر', stageWon: 'اتفقنا', stageLost: 'مرفوض',
      settings: 'الإعدادات', company: 'بيانات الشركة', companyName: 'اسم الشركة', tagline: 'الوصف المختصر',
      departments: 'الأقسام', teamMembers: 'الفريق', permissions: 'الصلاحيات', data: 'البيانات', integrations: 'التكاملات', about: 'عن النسخة',
      exportJson: 'تصدير JSON', importJson: 'استيراد JSON', clearDemo: 'امسح البيانات التجريبية', wipe: 'امسح كل البيانات',
      demoBadge: 'تجريبي', demoData: 'بيانات تجريبية', demoNote: 'البيانات المعلّمة «تجريبي» بتتزود مع النسخة الأولى، وبتتمسح بزر واحد من الإعدادات.',
      roleOwnerDesc: 'المالك: يعدّل الإعدادات والأقسام والأشخاص والصلاحيات وكل المهام.',
      roleTeamDesc: 'عضو فريق: يشوف المكتب والفريق والمهام، ويحدّث حالة مهامه هو بس.',
      roleClientDesc: 'عميل: يشوف مهام مشروعه هو بس، للقراءة فقط.',
      roleNote: 'الصلاحيات هنا عرض توضيحي من غير تسجيل دخول — النسخة الأولى مفيهاش حسابات ولا سيرفر.',
      disconnected: 'غير متصل', connect: 'ربط',
      integNote: 'مفيش أي إرسال أو نشر أو تغيير بيانات خارجية من التطبيق. أي ربط هيحتاج موافقة منفصلة، وكل التكاملات هنا معطّلة.',
      whatWorks: 'اللي شغال فعلًا', whatDemo: 'اللي لسه تجريبي', whatExternal: 'اللي محتاج ربط خارجي',
      saved: 'اتحفظ', deleted: 'اتحذف', confirmDel: 'متأكد إنك عايز تحذف؟',
      officeLook: 'شكل المكتب', floorColor: 'لون الأرضية', wallColor: 'لون الحوائط', labels: 'أسماء فوق الشخصيات',
      noWebGL: 'المتصفح ده مش قادر يعرض ٣D. استخدم لوحة 2D.',
      tasksInDept: 'مهام القسم', none: '—', open: 'فتح',
      on: 'مفتوح', off: 'مقفول', all: 'الكل',
      openInstr: 'تعليمات مفتوحة', planTitle: 'خريطة المكتب', tapHint: 'اضغط على أي غرفة أو شخصية',
      taskSheet: 'تفاصيل المهمة', notes: 'تعليمات', addNote: 'أضف تعليمة', notePh: 'اكتب التعليمة…',
      noNotes: 'مفيش تعليمات على المهمة دي.', localOnly: 'التعليمات دي محفوظة على الجهاز ده بس — مش متزامنة مع أي جهاز تاني.',
      talk: 'كلّم', copied: 'اتنسخت', board: 'لوحة المهام', you: 'المالك', talkHint: 'يفتح واتساب برسالة مجهزة'
    },
    en: {
      appTitle: 'Tasleemly Virtual Office', preview: 'Preview', role: 'Role',
      roleOwner: 'Owner (Hossam)', roleTeam: 'Team member', roleClient: 'Client',
      view3d: '3D office', view2d: '2D board',
      storage: 'Data is saved on this device only, in the browser (localStorage). No sync between devices and no cloud database in this version. You can export a JSON copy from Settings.',
      tabs: { office: 'Office', team: 'Team', tasks: 'Tasks', today: 'Today', leads: 'Leads', settings: 'Settings' },
      hint: 'Drag to rotate · scroll to zoom · click a person or a department',
      legendAvailable: 'Available', legendBusy: 'Busy', legendAway: 'Away',
      quickNav: 'Quick nav',
      pickSomeone: 'Click a person or a department in the office, or use quick nav.',
      dept: 'Department', people: 'People', openTasks: 'Open tasks',
      entrance: 'Entrance', corridor: 'Corridor', tasksTitle: 'Task board',
      responsibilities: 'Responsibilities', deliverable: 'Deliverable', lastUpdate: 'Last update',
      availability: 'Availability', currentTasks: 'Current tasks',
      availAvailable: 'Available', availBusy: 'Busy', availAway: 'Away',
      kindEmployee: 'Real employee with an account', kindPersona: 'Display persona (manual data)', kindAi: 'AI assistant, not connected',
      kindNote: 'No account or agent is connected to this app in this version. All data here is manual.',
      statusNew: 'New', statusDoing: 'In progress', statusReview: 'Awaiting review', statusDone: 'Done',
      addTask: 'New task', addPerson: 'Add person', addDept: 'Add department', addLead: 'New lead',
      edit: 'Edit', del: 'Delete', save: 'Save', cancel: 'Cancel', close: 'Close', next: 'Next step',
      handoff: 'Hand off', handoffTitle: 'Hand the task to another department',
      fromDept: 'From department', toDept: 'To department', handedBy: 'Handed by', delivered: 'What was delivered', nextOwner: 'Who owns the next step',
      history: 'Handoff log', overdue: 'Overdue', dueToday: 'Due today', ownerDecision: 'Waiting on the owner',
      todayTitle: 'Today board', emptyList: 'Nothing here.',
      taskTitle: 'Task title', project: 'Project', owner: 'Delivery owner', due: 'Due date', status: 'Status', output: 'Required output',
      needsOwner: 'Needs an owner decision', allProjects: 'All projects', allPeople: 'Everyone',
      leadsTitle: 'Leads', leadName: 'Name', facility: 'Facility', stage: 'Stage', lastContact: 'Last contact', nextAction: 'Next action', nextDate: 'Next action date',
      stageNew: 'New', stageContacted: 'Contacted', stageReplied: 'Replied', stageQuoted: 'Quoted', stageWon: 'Won', stageLost: 'Lost',
      settings: 'Settings', company: 'Company', companyName: 'Company name', tagline: 'Tagline',
      departments: 'Departments', teamMembers: 'Team', permissions: 'Permissions', data: 'Data', integrations: 'Integrations', about: 'About this version',
      exportJson: 'Export JSON', importJson: 'Import JSON', clearDemo: 'Clear demo data', wipe: 'Erase all data',
      demoBadge: 'Demo', demoData: 'Demo data', demoNote: 'Records marked Demo ship with the first version and can be cleared with one button in Settings.',
      roleOwnerDesc: 'Owner: edits settings, departments, people, permissions and every task.',
      roleTeamDesc: 'Team member: sees the office, the team and the board, and updates status on their own tasks only.',
      roleClientDesc: 'Client: sees only their own project tasks, read-only.',
      roleNote: 'Permissions here are a demonstration without sign-in. This first version has no accounts and no server.',
      disconnected: 'Not connected', connect: 'Connect',
      integNote: 'Nothing is sent, published or changed outside this app. Any connection needs a separate approval, and every integration here is disabled.',
      whatWorks: 'What actually works', whatDemo: 'What is still demo', whatExternal: 'What needs an external connection',
      saved: 'Saved', deleted: 'Deleted', confirmDel: 'Delete this for sure?',
      officeLook: 'Office look', floorColor: 'Floor colour', wallColor: 'Wall colour', labels: 'Name labels',
      noWebGL: 'This browser cannot render 3D. Use the 2D board.',
      tasksInDept: 'Department tasks', none: '—', open: 'Open',
      on: 'on', off: 'off', all: 'All',
      openInstr: 'Open instructions', planTitle: 'Office map', tapHint: 'Tap a room or a person',
      taskSheet: 'Task detail', notes: 'Instructions', addNote: 'Add instruction', notePh: 'Write the instruction…',
      noNotes: 'No instructions on this task yet.', localOnly: 'These instructions are saved on this device only, not synced anywhere.',
      talk: 'Message', copied: 'Copied', board: 'Task board', you: 'Owner', talkHint: 'Opens WhatsApp with a prepared message'
    }
  };
  var LANG = 'ar';
  function t(k) {
    var d = STR[LANG] || STR.ar;
    if (d[k] != null) return d[k];
    if (STR.ar[k] != null) return STR.ar[k];
    return k;
  }

  /* ---------------- utils ---------------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function uid(p) { return p + '-' + Math.random().toString(36).slice(2, 8); }
  function iso(d) { return d.toISOString().slice(0, 10); }
  function todayISO() { return iso(new Date()); }
  function addDays(n) { var d = new Date(); d.setDate(d.getDate() + n); return iso(d); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmtDate(s) {
    if (!s) return t('none');
    var p = String(s).split('-');
    if (p.length !== 3) return s;
    return p[2] + '/' + p[1] + '/' + p[0];
  }
  function initials(name) {
    var parts = String(name || '').trim().split(/\s+/);
    if (!parts[0]) return '؟';
    return parts[0].slice(0, 1) + (parts[1] ? parts[1].slice(0, 1) : '');
  }
  function toast(msg) {
    var el = $('#toast');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.hidden = true; }, 2200);
  }

  /* ---------------- state ---------------- */
  var S = null;

  function seed() {
    var t0 = todayISO();
    return {
      v: 1,
      lang: 'ar',
      role: 'owner',
      teamMemberId: 'p-sam',
      clientProject: '',
      view: '2d',
      company: { name: 'تسلملي', tagline: 'تهيئة المنشآت الصحية لاعتماد GAHAR' },
      office: { floor: '#F3ECE0', wall: '#FBF7F0', labels: true },
      departments: [
        { id: 'd-reception', name: 'الاستقبال', color: '#E9A13B', x: 19, z: 14 },
        { id: 'd-meeting', name: 'غرفة الاجتماعات', color: '#8E7CC3', x: -19, z: 14 },
        { id: 'd-coord', name: 'التنسيق والتنفيذ', color: '#0D6B94', x: -18, z: 5 },
        { id: 'd-qa', name: 'مراجعة الجودة', color: '#127C8E', x: -6, z: 5 },
        { id: 'd-form', name: 'الفورم والاستفسارات', color: '#2F6F6B', x: 6, z: 5 },
        { id: 'd-channels', name: 'القنوات والنشر', color: '#B4690E', x: 18, z: 5 },
        { id: 'd-research', name: 'البحث والاستهداف', color: '#4B6E9C', x: -18, z: -6 },
        { id: 'd-follow', name: 'المتابعات', color: '#8A5A0B', x: -6, z: -6 },
        { id: 'd-content', name: 'المحتوى والفيديو', color: '#6C5B9E', x: 6, z: -6 },
        { id: 'd-project', name: 'المشروع والجرد', color: '#3F6B4A', x: 18, z: -6 }
      ],
      people: [
        { id: 'p-sam', name: 'سام', title: 'التنسيق والتنفيذ', deptId: 'd-coord', kind: 'persona', availability: 'available', responsibilities: ['واجهة حسام', 'توزيع الشغل ومتابعته', 'متابعة كل الأدوار والتقارير'], deliverable: 'تقرير يومي ٦:٣٠ص + لوحة تحديث', lastUpdate: 'تقرير يومي — ' + fmtDate(addDays(-1)), demo: true },
        { id: 'p-qa', name: 'مروان', title: 'مراجعة كل محتوى أو صفحة قبل النشر', deptId: 'd-qa', kind: 'persona', availability: 'busy', responsibilities: ['مراجعة الصفحات والسكربتات قبل النشر', 'تدقيق المصطلحات والمعايير'], deliverable: '«معتمد» أو قائمة ملاحظات', lastUpdate: 'راجعت صفحة الأسعار: ' + fmtDate(addDays(-1)), demo: true },
        { id: 'p-form', name: 'نور', title: 'صيانة فورم الطلب والردود', deptId: 'd-form', kind: 'persona', availability: 'available', responsibilities: ['صيانة فورم الطلب', 'ردود الاستفسارات', 'تاب الاستفسارات في الشيت'], deliverable: 'فورم شغال + رد على كل استفسار', lastUpdate: 'آخر رد: ' + fmtDate(addDays(-1)), demo: true },
        { id: 'p-channels', name: 'ريم', title: 'يوتيوب ولينكدإن وفيسبوك', deptId: 'd-channels', kind: 'persona', availability: 'available', responsibilities: ['جدول النشر اليومي', 'الإعلان المتبادل بين القنوات'], deliverable: 'منشور/فيديو منشور + جدول محدّث', lastUpdate: 'نشر حلقة ١١: ' + fmtDate(addDays(-1)), demo: true },
        { id: 'p-research', name: 'طارق', title: 'قوائم المنشآت وبيانات التواصل', deptId: 'd-research', kind: 'persona', availability: 'available', responsibilities: ['قائمة المنشآت الطبية', 'التحقق من الإيميلات'], deliverable: 'قائمة محدّثة بإيميلات مؤكدة', lastUpdate: '٢٤ منشأة مؤكدة', demo: true },
        { id: 'p-follow', name: 'سارة', title: 'دفعات الإيميل المعتمدة', deptId: 'd-follow', kind: 'persona', availability: 'busy', responsibilities: ['دفعات متابعة بحد أقصى ٣ يوميًا', 'تسجيل الردود في سجل العملاء'], deliverable: 'سجل ردود + دفعة معتمدة', lastUpdate: '٣ متابعات يوم ' + fmtDate(addDays(-1)), demo: true },
        { id: 'p-content', name: 'كريم', title: 'سلسلة «جودة في دقيقة»', deptId: 'd-content', kind: 'persona', availability: 'busy', responsibilities: ['سكربت وصوت ورندر الحلقات', 'بوسترات وأغلفة'], deliverable: 'حلقة جاهزة للنشر', lastUpdate: 'حلقة ١٢ في الرندر', demo: true },
        { id: 'p-project', name: 'ياسمين', title: 'جرد المهام والنسخ الاحتياطي', deptId: 'd-project', kind: 'persona', availability: 'available', responsibilities: ['جرد المهام الخمسين', 'النسخ الاحتياطي ودليل التشغيل'], deliverable: 'نسخة احتياطية + جرد محدّث', lastUpdate: 'آخر نسخة: ' + fmtDate(addDays(-2)), demo: true }
      ],
      tasks: [
        { id: 't1', title: 'تسليم تقرير الجاهزية — مستشفى النور', project: 'اعتماد مستشفى النور', ownerId: 'p-sam', deptId: 'd-coord', due: t0, status: 'doing', output: 'تقرير ١٠ صفحات + ملخص تنفيذي', needsOwner: false, demo: true, history: [], updatedAt: t0 },
        { id: 't2', title: 'مراجعة صفحة الأسعار الإنجليزية', project: 'الموقع', ownerId: 'p-qa', deptId: 'd-qa', due: t0, status: 'review', output: 'معتمد أو قائمة ملاحظات', needsOwner: false, demo: true, history: [], updatedAt: t0 },
        { id: 't3', title: 'حل مشكلة فورم الطلب على الموبايل', project: 'الموقع', ownerId: 'p-form', deptId: 'd-form', due: addDays(-2), status: 'doing', output: 'فورم بيتبعت من الموبايل', needsOwner: false, demo: true, history: [], updatedAt: addDays(-2) },
        { id: 't4', title: 'جدول نشر الأسبوع الجاي', project: 'القنوات', ownerId: 'p-channels', deptId: 'd-channels', due: addDays(2), status: 'new', output: 'جدول ٧ أيام على ٣ قنوات', needsOwner: false, demo: true, history: [], updatedAt: t0 },
        { id: 't5', title: 'قائمة ٣٠ منشأة في الإسكندرية بإيميلات مؤكدة', project: 'المبيعات', ownerId: 'p-research', deptId: 'd-research', due: addDays(-1), status: 'doing', output: 'شيت ٣٠ صف بإيميلات مؤكدة', needsOwner: false, demo: true, history: [], updatedAt: addDays(-1) },
        { id: 't6', title: 'دفعة متابعات (٣ إيميلات)', project: 'المبيعات', ownerId: 'p-follow', deptId: 'd-follow', due: t0, status: 'new', output: '٣ إيميلات متابعة معتمدة', needsOwner: true, demo: true, history: [], updatedAt: t0 },
        { id: 't7', title: 'رندر حلقة ١٢ — جودة في دقيقة', project: 'المحتوى', ownerId: 'p-content', deptId: 'd-content', due: addDays(3), status: 'doing', output: 'فيديو نهائي ٦٠ ثانية', needsOwner: false, demo: true, history: [], updatedAt: t0 },
        { id: 't8', title: 'نسخة احتياطية أسبوعية + فحص استرجاع', project: 'التشغيل', ownerId: 'p-project', deptId: 'd-project', due: addDays(1), status: 'new', output: 'أرشيف + تقرير فحص', needsOwner: false, demo: true, history: [], updatedAt: t0 },
        { id: 't9', title: 'اعتماد صفحة الخصوصية', project: 'الموقع', ownerId: 'p-qa', deptId: 'd-qa', due: addDays(-3), status: 'done', output: 'معتمد', needsOwner: false, demo: true, history: [{ at: addDays(-3), from: 'd-content', to: 'd-qa', by: 'المحتوى والفيديو', delivered: 'مسودة الصفحة عربي وإنجليزي', nextOwner: 'مراجعة الجودة' }], updatedAt: addDays(-3) },
        { id: 't10', title: 'مراجعة سكربت الحلقة ١٣', project: 'المحتوى', ownerId: 'p-qa', deptId: 'd-qa', due: t0, status: 'new', output: 'ملاحظات مكتوبة', needsOwner: false, demo: true, history: [], updatedAt: t0 }
      ],
      leads: [
        { id: 'l1', name: 'د. سارة', facility: 'مستشفى النور', stage: 'replied', lastContact: addDays(-2), nextAction: 'إرسال تقرير الجاهزية', nextDate: addDays(1), demo: true },
        { id: 'l2', name: 'أ. أحمد', facility: 'معمل المختبر', stage: 'contacted', lastContact: addDays(-5), nextAction: 'متابعة تانية', nextDate: addDays(2), demo: true },
        { id: 'l3', name: 'أ. منى', facility: 'مركز الشفاء', stage: 'quoted', lastContact: addDays(-1), nextAction: 'رد على استفسار السعر', nextDate: t0, demo: true },
        { id: 'l4', name: 'د. كريم', facility: 'عيادة د. كريم', stage: 'new', lastContact: addDays(-7), nextAction: 'مكالمة تعريفية', nextDate: addDays(3), demo: true }
      ],
      integrations: [
        { id: 'i-sheet', name: 'Google Sheets — طلبات الموقع', status: 'off' },
        { id: 'i-gmail', name: 'Gmail — tasleemly.team@gmail.com', status: 'off' },
        { id: 'i-yt', name: 'YouTube — @Tasleemly', status: 'off' },
        { id: 'i-li', name: 'LinkedIn — صفحة الشركة', status: 'off' },
        { id: 'i-fb', name: 'Facebook — Tasleemly', status: 'off' }
      ]
    };
  }

  function normalize(s) {
    var base = seed();
    ['departments', 'people', 'tasks', 'leads', 'integrations'].forEach(function (k) {
      if (!Array.isArray(s[k])) s[k] = base[k];
    });
    if (!s.company) s.company = base.company;
    if (!s.office) s.office = base.office;
    if (!s.role) s.role = 'owner';
    if (!s.view) s.view = '3d';
    if (!s.lang) s.lang = 'ar';
    s.tasks.forEach(function (x) {
      if (!Array.isArray(x.history)) x.history = [];
      if (!Array.isArray(x.notes)) x.notes = [];
      if (typeof x.needsOwner !== 'boolean') x.needsOwner = false;
    });
    return s;
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      S = raw ? normalize(JSON.parse(raw)) : seed();
    } catch (e) { S = seed(); }
    var NAME_FIX = { 'مراجعة الجودة': 'مروان', 'الفورم والاستفسارات': 'نور', 'القنوات والنشر': 'ريم', 'البحث والاستهداف': 'طارق', 'المتابعات': 'سارة', 'المحتوى والفيديو': 'كريم', 'المشروع والجرد': 'ياسمين' };
    var fixed = false;
    (S.people || []).forEach(function (p) {
      if (NAME_FIX[p.name]) { p.name = NAME_FIX[p.name]; fixed = true; }
    });
    if (fixed) save();
    if (!localStorage.getItem(KEY)) save();
    LANG = S.lang || 'ar';
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); }
    catch (e) { toast('تعذر الحفظ في المتصفح'); }
  }

  /* ---------------- lookups & permissions ---------------- */
  function dept(id) { return S.departments.filter(function (d) { return d.id === id; })[0] || null; }
  function person(id) { return S.people.filter(function (p) { return p.id === id; })[0] || null; }
  function task(id) { return S.tasks.filter(function (x) { return x.id === id; })[0] || null; }
  function deptName(id) { var d = dept(id); return d ? d.name : t('none'); }
  function personName(id) { var p = person(id); return p ? p.name : t('none'); }
  function isOwner() { return S.role === 'owner'; }
  function isTeam() { return S.role === 'team'; }
  function isClient() { return S.role === 'client'; }
  function canManage() { return isOwner(); }
  function canEditTask(x) {
    if (isOwner()) return true;
    if (isTeam()) return x.ownerId === S.teamMemberId;
    return false;
  }
  function visibleTasks() {
    if (isClient()) return S.tasks.filter(function (x) { return x.project === S.clientProject; });
    if (isTeam()) return S.tasks.filter(function (x) { return x.ownerId === S.teamMemberId || true; });
    return S.tasks.slice();
  }
  function visiblePeople() {
    if (isClient()) return [];
    return S.people.slice();
  }
  function projects() {
    var out = {};
    S.tasks.forEach(function (x) { if (x.project) out[x.project] = 1; });
    return Object.keys(out);
  }
  function statusLabel(s) {
    return { new: t('statusNew'), doing: t('statusDoing'), review: t('statusReview'), done: t('statusDone') }[s] || s;
  }
  function availLabel(a) {
    return { available: t('availAvailable'), busy: t('availBusy'), away: t('availAway') }[a] || a;
  }
  function kindLabel(k) {
    return { employee: t('kindEmployee'), persona: t('kindPersona'), ai: t('kindAi') }[k] || k;
  }
  function stageLabel(s) {
    return { new: t('stageNew'), contacted: t('stageContacted'), replied: t('stageReplied'), quoted: t('stageQuoted'), won: t('stageWon'), lost: t('stageLost') }[s] || s;
  }
  var STAGES = ['new', 'contacted', 'replied', 'quoted', 'won', 'lost'];

  /* ---- shell ---- */

  var UI = { tab: 'office' };

  function initShell() {
    document.documentElement.lang = LANG;
    document.documentElement.dir = LANG === 'ar' ? 'rtl' : 'ltr';
    document.title = t('appTitle') + ' — ' + t('preview');
    $('#appTitle').textContent = t('appTitle');
    $('#previewBadge').textContent = t('preview');
    $('#lblRole').textContent = t('role');
    $('#btnView3d').textContent = t('view3d');
    $('#btnView2d').textContent = t('view2d');
    $('#langBtn').textContent = LANG === 'ar' ? 'EN' : 'ع';
    $('#stageHint').textContent = t('hint');
    var rs = $('#roleSel');
    rs.innerHTML = '';
    [['owner', t('roleOwner')], ['team', t('roleTeam')], ['client', t('roleClient')]].forEach(function (o) {
      var op = document.createElement('option');
      op.value = o[0];
      op.textContent = o[1];
      if (S.role === o[0]) op.selected = true;
      rs.appendChild(op);
    });
    rs.onchange = function () {
      S.role = rs.value;
      if (S.role === 'team' && !person(S.teamMemberId)) S.teamMemberId = S.people.length ? S.people[0].id : '';
      if (S.role === 'client' && !S.clientProject) S.clientProject = projects()[0] || '';
      save(); renderAll();
    };
    $('#langBtn').onclick = function () {
      LANG = LANG === 'ar' ? 'en' : 'ar';
      S.lang = LANG; save(); renderAll();
    };
    $('#btnView3d').onclick = function () { setView('3d'); };
    $('#btnView2d').onclick = function () { setView('2d'); };
    var tabs = $('#tabs');
    tabs.innerHTML = '';
    tabList().forEach(function (k) {
      var b = document.createElement('button');
      b.type = 'button';
      b.dataset.tab = k;
      b.textContent = t('tabs')[k];
      b.onclick = function () { setTab(k); };
      tabs.appendChild(b);
    });
    $('#drawer').addEventListener('click', function (e) {
      if (e.target.id === 'drawer' || e.target.dataset.close) closeDrawer();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeDrawer(); closeModal(); }
    });
  }

  function tabList() {
    if (isClient()) return ['tasks', 'today'];
    if (isTeam()) return ['office', 'team', 'tasks', 'today'];
    return ['office', 'team', 'tasks', 'today', 'leads', 'settings'];
  }

  function renderStoreBar() {
    var extra = '';
    if (isTeam()) {
      extra = '<label class="field inline" style="margin-inline-start:14px"><span>' + esc(t('roleTeam')) + '</span><select id="teamPick">' +
        S.people.map(function (p) {
          return '<option value="' + p.id + '"' + (p.id === S.teamMemberId ? ' selected' : '') + '>' + esc(p.name) + '</option>';
        }).join('') + '</select></label>';
    } else if (isClient()) {
      extra = '<label class="field inline" style="margin-inline-start:14px"><span>' + esc(t('project')) + '</span><select id="clientPick">' +
        projects().map(function (p) {
          return '<option value="' + esc(p) + '"' + (p === S.clientProject ? ' selected' : '') + '>' + esc(p) + '</option>';
        }).join('') + '</select></label>';
    }
    $('#storeBar').innerHTML = '<span>' + esc(t('storage')) + '</span>' + extra;
    if ($('#teamPick')) $('#teamPick').onchange = function () { S.teamMemberId = this.value; save(); renderAll(); };
    if ($('#clientPick')) $('#clientPick').onchange = function () { S.clientProject = this.value; save(); renderAll(); };
  }

  function setTab(k) {
    if (tabList().indexOf(k) < 0) k = tabList()[0];
    UI.tab = k;
    $$('#tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.tab === k); });
    ['office', 'team', 'tasks', 'today', 'leads', 'settings'].forEach(function (n) {
      var pane = $('#pane-' + n);
      if (pane) pane.hidden = n !== k;
    });
    renderActive();
  }

  function setView(v) {
    S.view = v; save();
    try { localStorage.setItem(KEY + ':viewChosen', '1'); } catch (e) {}
    $('#btnView3d').classList.toggle('on', v === '3d');
    $('#btnView2d').classList.toggle('on', v === '2d');
    renderActive();
  }

  function renderAll() {
    initShell();
    renderStoreBar();
    setTab(tabList().indexOf(UI.tab) < 0 ? tabList()[0] : UI.tab);
  }

  function renderActive() {
    if (UI.tab === 'office') renderOffice();
    if (UI.tab === 'team') renderTeam();
    if (UI.tab === 'tasks') renderTasks();
    if (UI.tab === 'today') renderToday();
    if (UI.tab === 'leads') renderLeads();
    if (UI.tab === 'settings') renderSettings();
  }

  /* ---------------- drawer & modal ---------------- */
  function openDrawer(html) {
    var d = $('#drawer');
    d.innerHTML = '<button class="ghost tiny close" data-close="1">✕</button>' + html;
    d.hidden = false;
    wireCards(d);
  }
  function closeDrawer() { $('#drawer').hidden = true; }
  function openModal(html) {
    var m = $('#modal');
    m.innerHTML = '<div class="box">' + html + '</div>';
    m.hidden = false;
  }
  function closeModal() { $('#modal').hidden = true; }
  $('#modal').addEventListener('click', function (e) { if (e.target.id === 'modal') closeModal(); });

  /* ---------------- office pane ---------------- */
  function renderOffice() {
    var is3d = S.view === '3d';
    $('.office-shell').hidden = !is3d;
    $('#board2d').hidden = is3d;
    $('#btnView3d').classList.toggle('on', is3d);
    $('#btnView2d').classList.toggle('on', !is3d);
    renderLegend();
    renderOpenBar();
    if (is3d) { Office3D.ensure(); refresh3D(); renderQuickNav(); renderStageSide(); }
    else renderBoard2D();
  }

  function renderLegend() {
    $('#legend').innerHTML =
      '<span><i style="background:#1B7F5A"></i>' + esc(t('legendAvailable')) + '</span>' +
      '<span><i style="background:#E9A13B"></i>' + esc(t('legendBusy')) + '</span>' +
      '<span><i style="background:#9AA0A6"></i>' + esc(t('legendAway')) + '</span>';
  }

  function renderQuickNav() {
    var q = $('#quickNav');
    q.innerHTML = '';
    S.departments.forEach(function (d) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = d.name;
      b.onclick = function () { Office3D.focus(d.id); openDeptCard(d.id); };
      q.appendChild(b);
    });
  }

  function renderStageSide() {
    var side = $('#stageSide');
    if (UI.selection && UI.selection.type === 'person' && person(UI.selection.id)) {
      side.innerHTML = personCardHTML(person(UI.selection.id));
    } else if (UI.selection && UI.selection.type === 'dept' && dept(UI.selection.id)) {
      side.innerHTML = deptCardHTML(dept(UI.selection.id));
    } else {
      side.innerHTML = '<div class="card"><h3>' + esc(t('officeLook')) + '</h3><p class="small muted">' + esc(t('pickSomeone')) + '</p>' +
        '<p class="small">' + esc(S.company.name) + ' — ' + esc(S.company.tagline) + '</p></div>' +
        '<div class="card"><h3>' + esc(t('todayTitle')) + '</h3>' + todayMiniHTML() + '</div>';
    }
    wireCards(side);
  }

  function todayMiniHTML() {
    var od = S.tasks.filter(function (x) { return x.status !== 'done' && x.due && x.due < todayISO(); }).length;
    var td = S.tasks.filter(function (x) { return x.status !== 'done' && x.due === todayISO(); }).length;
    var ow = S.tasks.filter(function (x) { return x.needsOwner; }).length;
    return '<div class="row" style="gap:14px">' +
      '<div><b style="color:#B3261E;font-size:18px">' + od + '</b><div class="small muted">' + esc(t('overdue')) + '</div></div>' +
      '<div><b style="color:#B4690E;font-size:18px">' + td + '</b><div class="small muted">' + esc(t('dueToday')) + '</div></div>' +
      '<div><b style="color:#4B3A86;font-size:18px">' + ow + '</b><div class="small muted">' + esc(t('ownerDecision')) + '</div></div>' +
      '</div>';
  }

  function personCardHTML(p) {
    var d = dept(p.deptId);
    var tasks = S.tasks.filter(function (x) { return x.ownerId === p.id && x.status !== 'done'; });
    var color = d ? d.color : '#0D6B94';
    var html = '<div class="row" style="align-items:center;gap:10px">' +
      '<div class="avatar" style="background:' + color + '">' + esc(initials(p.name)) + '</div>' +
      '<div><b style="font-size:16px">' + esc(p.name) + '</b><div class="small muted">' + esc(p.title) + '</div></div></div>' +
      '<div class="chips" style="margin-top:8px">' +
      '<span class="chip k-' + p.kind + '">' + esc(kindLabel(p.kind)) + '</span>' +
      '<span class="chip av-' + p.availability + '">' + esc(availLabel(p.availability)) + '</span>' +
      '<span class="chip">' + esc(d ? d.name : t('none')) + '</span>' +
      (p.demo ? '<span class="chip">' + esc(t('demoBadge')) + '</span>' : '') + '</div>' +
      '<div style="margin-top:10px"><b class="small">' + esc(t('responsibilities')) + '</b><ul style="margin:4px 0 0;padding-inline-start:18px;font-size:13.5px">' +
      (p.responsibilities || []).map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul></div>' +
      '<div style="margin-top:8px" class="small"><b>' + esc(t('deliverable')) + ':</b> ' + esc(p.deliverable || t('none')) + '</div>' +
      '<div class="small"><b>' + esc(t('lastUpdate')) + ':</b> ' + esc(p.lastUpdate || t('none')) + '</div>' +
      '<div style="margin-top:10px"><b class="small">' + esc(t('currentTasks')) + ' (' + tasks.length + ')</b>' +
      (tasks.length ? tasks.map(function (x) {
        return '<button class="oi" data-open-task="' + x.id + '" style="margin-bottom:4px"><span><b>' + esc(x.title) + '</b><br><span>' + esc(statusLabel(x.status)) + ' · ' + esc(fmtDate(x.due)) + (x.demo ? ' · ' + esc(t('demoBadge')) : '') + '</span></span></button>';
      }).join('') : '<div class="empty">' + esc(t('emptyList')) + '</div>') + '</div>';
    if (canManage() || (isTeam() && S.teamMemberId === p.id)) {
      html += '<div class="row" style="margin-top:10px">' +
        '<label class="field"><span>' + esc(t('availability')) + '</span><select data-avail="' + p.id + '">' +
        ['available', 'busy', 'away'].map(function (a) {
          return '<option value="' + a + '"' + (p.availability === a ? ' selected' : '') + '>' + esc(availLabel(a)) + '</option>';
        }).join('') + '</select></label></div>';
    }
    html += '<div class="row" style="margin-top:10px"><button class="ghost tiny" data-talk-person="' + p.id + '" title="' + esc(t('talkHint')) + '">' + esc(t('talk')) + '</button>';
    if (canManage()) {
      html += '<button class="ghost tiny" data-edit-person="' + p.id + '">' + esc(t('edit')) + '</button>';
    }
    html += '</div>';
    html += '<p class="tiny-txt muted" style="margin-top:10px">' + esc(t('kindNote')) + '</p>';
    return html;
  }

  function deptCardHTML(d) {
    var ppl = S.people.filter(function (p) { return p.deptId === d.id; });
    var tasks = S.tasks.filter(function (x) { return x.deptId === d.id && x.status !== 'done'; });
    return '<div class="card" style="border-top:4px solid ' + d.color + '">' +
      '<h3>' + esc(d.name) + '</h3>' +
      '<div class="small muted">' + esc(t('openTasks')) + ': ' + tasks.length + '</div>' +
      '<div style="margin-top:8px"><b class="small">' + esc(t('people')) + '</b>' +
      (ppl.length ? ppl.map(function (p) {
        return '<div class="person-row"><div class="avatar" style="background:' + d.color + ';width:32px;height:32px;font-size:13px">' + esc(initials(p.name)) + '</div>' +
          '<div class="who"><b>' + esc(p.name) + '</b><span>' + esc(p.title) + '</span></div>' +
          '<button class="ghost tiny" data-open-person="' + p.id + '">' + esc(t('open') || 'فتح') + '</button></div>';
      }).join('') : '<div class="empty">' + esc(t('emptyList')) + '</div>') + '</div>' +
      (tasks.length ? '<div style="margin-top:8px"><b class="small">' + esc(t('tasksInDept')) + '</b>' + tasks.map(function (x) {
        return '<button class="oi" data-open-task="' + x.id + '" style="margin-top:4px"><span><b>' + esc(x.title) + '</b><br><span>' + esc(personName(x.ownerId)) + ' · ' + esc(statusLabel(x.status)) + '</span></span></button>';
      }).join('') + '</div>' : '') +
      '</div>';
  }

  function wireCards(root) {
    $$('[data-open-person]', root).forEach(function (b) {
      b.onclick = function () { openPersonCard(b.dataset.openPerson); };
    });
    $$('[data-avail]', root).forEach(function (sel) {
      sel.onchange = function () {
        var p = person(sel.dataset.avail);
        if (!p) return;
        p.availability = sel.value;
        save(); toast(t('saved'));
        Office3D.rebuild(); renderStageSide();
      };
    });
    $$('[data-edit-person]', root).forEach(function (b) {
      b.onclick = function () { editPersonModal(b.dataset.editPerson); };
    });
    $$('[data-open-task]', root).forEach(function (b) {
      b.onclick = function () { openTaskSheet(b.dataset.openTask); };
    });
    $$('[data-talk-person]', root).forEach(function (b) {
      b.onclick = function () { openWhatsApp(personMessage(person(b.dataset.talkPerson))); };
    });
    $$('[data-talk-task]', root).forEach(function (b) {
      b.onclick = function () { openWhatsApp(taskMessage(task(b.dataset.talkTask))); };
    });
  }

  function openPersonCard(id) {
    UI.selection = { type: 'person', id: id };
    if (S.view === '3d') { Office3D.focusPerson(id); renderStageSide(); }
    else openDrawer(personCardHTML(person(id)));
  }
  function openDeptCard(id) {
    UI.selection = { type: 'dept', id: id };
    if (S.view === '3d') { renderStageSide(); }
    else openDrawer(deptCardHTML(dept(id)));
  }

  /* ---------------- 3D office ---------------- */
  var Office3D = (function () {
    var renderer, scene, camera, canvas, built = false, failed = false;
    var pickables = [], dyn = [];
    var cam = { theta: 0.5, phi: 0.84, r: 48, tx: 0, ty: 1, tz: 1 };
    var goal = null, lastW = 0, lastH = 0;
    var FLOOR = { w: 54, d: 38 };

    function labelSprite(text, color) {
      var c = document.createElement('canvas');
      c.width = 512; c.height = 128;
      var x = c.getContext('2d');
      x.fillStyle = 'rgba(255,255,255,0.94)';
      x.strokeStyle = 'rgba(9,72,107,0.18)';
      x.lineWidth = 4;
      var r = 26, w = 512, h = 128;
      x.beginPath();
      x.moveTo(r, 2); x.lineTo(w - r, 2); x.quadraticCurveTo(w - 2, 2, w - 2, r);
      x.lineTo(w - 2, h - r); x.quadraticCurveTo(w - 2, h - 2, w - r, h - 2);
      x.lineTo(r, h - 2); x.quadraticCurveTo(2, h - 2, 2, h - r);
      x.lineTo(2, r); x.quadraticCurveTo(2, 2, r, 2); x.closePath();
      x.fill(); x.stroke();
      x.font = '700 46px "Segoe UI",Tahoma,sans-serif';
      x.fillStyle = color || '#0B2B33';
      x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText(text, 256, 66, 470);
      var tex = new THREE.CanvasTexture(c);
      tex.anisotropy = 4;
      var spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
      spr.scale.set(4.6, 1.15, 1);
      return spr;
    }

    function box(w, h, d, color, x, y, z, opts) {
      var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d),
        new THREE.MeshStandardMaterial(Object.assign({ color: new THREE.Color(color), roughness: 0.85, metalness: 0.02 }, opts || {})));
      m.position.set(x, y, z);
      m.castShadow = true; m.receiveShadow = true;
      return m;
    }

    function buildStatic() {
      var floorMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(S.office.floor || '#F3ECE0'), roughness: 0.95 });
      var floor = new THREE.Mesh(new THREE.PlaneGeometry(FLOOR.w, FLOOR.d), floorMat);
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      scene.add(floor);

      var wallMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(S.office.wall || '#FBF7F0'), roughness: 1 });
      var back = new THREE.Mesh(new THREE.BoxGeometry(FLOOR.w, 4.6, 0.5), wallMat);
      back.position.set(0, 2.3, -FLOOR.d / 2);
      back.receiveShadow = true; scene.add(back);
      var left = new THREE.Mesh(new THREE.BoxGeometry(0.5, 4.6, FLOOR.d), wallMat);
      left.position.set(-FLOOR.w / 2, 2.3, 0); left.receiveShadow = true; scene.add(left);
      var right = left.clone();
      right.position.set(FLOOR.w / 2, 2.3, 0); scene.add(right);
      var front = new THREE.Mesh(new THREE.BoxGeometry(14, 4.6, 0.5), wallMat);
      front.position.set(-FLOOR.w / 2 + 7, 2.3, FLOOR.d / 2); scene.add(front);
      var front2 = front.clone();
      front2.position.set(FLOOR.w / 2 - 9, 2.3, FLOOR.d / 2); scene.add(front2);

      // entrance mat
      var mat = new THREE.Mesh(new THREE.PlaneGeometry(9, 4),
        new THREE.MeshStandardMaterial({ color: new THREE.Color('#E4DCCF'), roughness: 1 }));
      mat.rotation.x = -Math.PI / 2; mat.position.set(2, 0.015, 17.6); scene.add(mat);
    }

    function buildBoard() {
      var c = document.createElement('canvas');
      c.width = 1024; c.height = 512;
      var x = c.getContext('2d');
      x.fillStyle = '#0B2B33'; x.fillRect(0, 0, 1024, 512);
      x.fillStyle = '#FFFFFF';
      x.font = '700 40px "Segoe UI",Tahoma,sans-serif';
      x.textAlign = 'right';
      x.fillText('لوحة المهام', 960, 62);
      var cols = [['جديدة', 'new', '#8FB8CC'], ['قيد التنفيذ', 'doing', '#E9A13B'], ['بانتظار المراجعة', 'review', '#A79BD4'], ['مكتملة', 'done', '#7FBFA0']];
      cols.forEach(function (col, i) {
        var bx = 960 - (i + 1) * 226 + 8;
        x.fillStyle = 'rgba(255,255,255,0.08)';
        x.fillRect(bx, 96, 210, 380);
        x.fillStyle = col[2];
        x.font = '700 26px "Segoe UI",Tahoma,sans-serif';
        x.textAlign = 'center';
        x.fillText(col[0], bx + 105, 136);
        var list = S.tasks.filter(function (k) { return k.status === col[1]; }).slice(0, 4);
        x.font = '400 20px "Segoe UI",Tahoma,sans-serif';
        x.fillStyle = '#EAF2F5';
        list.forEach(function (k, j) {
          var line = k.title.length > 22 ? k.title.slice(0, 22) + '…' : k.title;
          x.fillText(line, bx + 105, 190 + j * 60);
        });
        x.fillStyle = '#FFFFFF';
        x.font = '700 34px "Segoe UI",Tahoma,sans-serif';
        x.fillText(String(S.tasks.filter(function (k) { return k.status === col[1]; }).length), bx + 105, 452);
      });
      var tex = new THREE.CanvasTexture(c);
      tex.anisotropy = 4;
      var panel = new THREE.Mesh(new THREE.PlaneGeometry(15, 7.5),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
      panel.position.set(0, 3.6, -13.6);
      scene.add(panel);
      var frame = box(15.6, 8.1, 0.3, '#0D6B94', 0, 3.6, -13.85);
      var post1 = box(0.35, 7.6, 0.35, '#0D6B94', -7.2, 1.4, -13.7);
      var post2 = box(0.35, 7.6, 0.35, '#0D6B94', 7.2, 1.4, -13.7);
      scene.add(frame, post1, post2);
      dyn.push(panel, frame, post1, post2);
    }

    function clearDyn() {
      dyn.forEach(function (o) {
        scene.remove(o);
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          if (o.material.map) o.material.map.dispose();
          o.material.dispose();
        }
      });
      dyn = [];
      pickables = [];
    }

    function addPerson(p, d) {
      var g = new THREE.Group();
      var bodyMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(d.color), roughness: 0.8 });
      var body = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.46, 1.2, 18), bodyMat);
      body.position.y = 0.68; body.castShadow = true;
      var head = new THREE.Mesh(new THREE.SphereGeometry(0.31, 18, 18),
        new THREE.MeshStandardMaterial({ color: new THREE.Color('#E8C9A6'), roughness: 0.9 }));
      head.position.y = 1.52; head.castShadow = true;
      var ringColor = p.availability === 'busy' ? '#E9A13B' : (p.availability === 'away' ? '#9AA0A6' : '#1B7F5A');
      var ring = new THREE.Mesh(new THREE.RingGeometry(0.52, 0.72, 28),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(ringColor), side: THREE.DoubleSide }));
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03;
      g.add(body, head, ring);
      body.userData.personId = p.id;
      head.userData.personId = p.id;
      ring.userData.personId = p.id;
      pickables.push(body, head, ring);
      if (S.office.labels) {
        var spr = labelSprite(p.name, '#0B2B33');
        spr.position.set(0, 2.25, 0);
        g.add(spr);
      }
      g.position.set(d.x, 0, d.z + 2.5);
      scene.add(g);
      dyn.push(g);
    }

    function rebuild() {
      if (!built || failed) return;
      clearDyn();
      S.departments.forEach(function (d) {
        var patch = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 8.6),
          new THREE.MeshStandardMaterial({ color: new THREE.Color(d.color), transparent: true, opacity: 0.13, roughness: 1 }));
        patch.rotation.x = -Math.PI / 2;
        patch.position.set(d.x, 0.02, d.z);
        patch.userData.deptId = d.id;
        scene.add(patch); dyn.push(patch); pickables.push(patch);

        if (d.id !== 'd-meeting' && d.id !== 'd-reception') {
          var desk = box(4.2, 0.12, 1.9, '#E3D6BF', d.x, 0.76, d.z);
          scene.add(desk); dyn.push(desk);
          var leg1 = box(0.14, 0.74, 0.14, '#C9BBA2', d.x - 1.9, 0.37, d.z - 0.8);
          var leg2 = box(0.14, 0.74, 0.14, '#C9BBA2', d.x + 1.9, 0.37, d.z - 0.8);
          scene.add(leg1, leg2); dyn.push(leg1, leg2);
          var screen = box(1.1, 0.62, 0.06, '#2C3A40', d.x, 1.16, d.z - 0.2);
          scene.add(screen); dyn.push(screen);
        }
        if (d.id === 'd-meeting') {
          var table = box(7, 0.16, 3, '#D8C9AE', d.x, 0.78, d.z);
          scene.add(table); dyn.push(table);
          for (var i = 0; i < 6; i++) {
            var ch = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.5, 14),
              new THREE.MeshStandardMaterial({ color: new THREE.Color('#B9C7CC'), roughness: 0.9 }));
            ch.position.set(d.x - 2.6 + (i % 3) * 2.6, 0.25, d.z + (i < 3 ? 2.1 : -2.1));
            ch.castShadow = true;
            scene.add(ch); dyn.push(ch);
          }
        }
        if (d.id === 'd-reception') {
          var rec = box(5, 1.1, 1.5, '#E3D6BF', d.x, 0.55, d.z);
          scene.add(rec); dyn.push(rec);
        }
        var lab = labelSprite(d.name, '#09486B');
        lab.position.set(d.x, 0.45, d.z + 3.6);
        lab.scale.set(6.6, 1.65, 1);
        scene.add(lab); dyn.push(lab);
      });
      S.people.forEach(function (p) {
        var d = dept(p.deptId);
        if (d) addPerson(p, d);
      });
      buildBoard();
      renderBoardCounts();
    }

    function renderBoardCounts() { /* board texture rebuilt in buildBoard */ }

    function ensure() {
      if (built || failed) return;
      canvas = document.getElementById('c3d');
      if (!window.THREE) { failed = true; $('#stageHint').textContent = t('noWebGL'); return; }
      try {
        renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
      } catch (e) {
        failed = true;
        $('#stageHint').textContent = t('noWebGL');
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      scene = new THREE.Scene();
      scene.background = new THREE.Color(0xF7F2E9);
      camera = new THREE.PerspectiveCamera(45, 1, 0.1, 400);
      scene.add(new THREE.HemisphereLight(0xffffff, 0xE3D9C9, 0.9));
      var dir = new THREE.DirectionalLight(0xffffff, 0.7);
      dir.position.set(-26, 46, 30);
      dir.castShadow = true;
      dir.shadow.mapSize.width = 1024;
      dir.shadow.mapSize.height = 1024;
      dir.shadow.camera.left = -40; dir.shadow.camera.right = 40;
      dir.shadow.camera.top = 40; dir.shadow.camera.bottom = -40;
      dir.shadow.camera.far = 160;
      scene.add(dir);
      scene.add(new THREE.AmbientLight(0xffffff, 0.22));
      buildStatic();
      built = true;
      bindPointer();
      window.addEventListener('resize', function () { lastW = 0; });
      loop();
    }

    var fitRv = 48;

    function computeFitR() {
      if (!camera) return 48;
      var sp = Math.sin(cam.phi), cp = Math.cos(cam.phi);
      var pts = [], xs = [-27, 27], zs = [-19, 19], ys = [0, 5];
      for (var i = 0; i < 2; i++) for (var j = 0; j < 2; j++) for (var k = 0; k < 2; k++) {
        pts.push(new THREE.Vector3(xs[i], ys[k], zs[j]));
      }
      for (var r = 44; r <= 120; r += 2) {
        camera.position.set(cam.tx + r * sp * Math.sin(cam.theta), cam.ty + r * cp, cam.tz + r * sp * Math.cos(cam.theta));
        camera.lookAt(cam.tx, cam.ty, cam.tz);
        camera.updateMatrixWorld();
        var ok = true;
        for (var p = 0; p < pts.length; p++) {
          var v = pts[p].clone().project(camera);
          if (Math.abs(v.x) > 0.93 || Math.abs(v.y) > 0.93) { ok = false; break; }
        }
        if (ok) return r;
      }
      return 120;
    }

    function applyCam() {
      var sp = Math.sin(cam.phi), cp = Math.cos(cam.phi);
      var rr = cam.r;
      if (!goal && cam.r >= 44) rr = Math.max(cam.r, fitRv);
      camera.position.set(
        cam.tx + rr * sp * Math.sin(cam.theta),
        cam.ty + rr * cp,
        cam.tz + rr * sp * Math.cos(cam.theta)
      );
      camera.lookAt(cam.tx, cam.ty, cam.tz);
    }

    function loop() {
      requestAnimationFrame(loop);
      if (!built) return;
      if (canvas.clientWidth && (canvas.clientWidth !== lastW || canvas.clientHeight !== lastH)) {
        var first = lastW === 0;
        lastW = canvas.clientWidth; lastH = canvas.clientHeight;
        renderer.setSize(lastW, lastH, false);
        camera.aspect = lastW / Math.max(1, lastH);
        camera.updateProjectionMatrix();
        if (first && camera.aspect < 1.75) { cam.phi = 0.62; }
        fitRv = computeFitR();
      }
      if (goal) {
        ['theta', 'phi', 'r', 'tx', 'ty', 'tz'].forEach(function (k) {
          cam[k] += (goal[k] - cam[k]) * 0.12;
        });
        if (Math.abs(goal.r - cam.r) < 0.4 && Math.abs(goal.tx - cam.tx) < 0.2) { cam.r = goal.r; goal = null; }
      }
      applyCam();
      if (canvas.offsetParent !== null) renderer.render(scene, camera);
    }

    function bindPointer() {
      var down = null;
      canvas.addEventListener('pointerdown', function (e) {
        down = { x: e.clientX, y: e.clientY, t: Date.now() };
        canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
      });
      canvas.addEventListener('pointerup', function (e) {
        if (!down) return;
        var dx = Math.abs(e.clientX - down.x), dy = Math.abs(e.clientY - down.y);
        var dt = Date.now() - down.t;
        down = null;
        if (dx < 6 && dy < 6 && dt < 600) pick(e);
      });
      canvas.addEventListener('pointermove', function (e) {
        if (!e.buttons) {
          var now = Date.now();
          if (!bindPointer._t || now - bindPointer._t > 120) {
            bindPointer._t = now;
            canvas.style.cursor = hoverHit(e) ? 'pointer' : 'grab';
          }
        }
        if (e.buttons === 1 && !down) return;
        if (e.buttons === 1 && down) {
          cam.theta -= (e.movementX || 0) * 0.005;
          cam.phi = Math.max(0.28, Math.min(1.32, cam.phi - (e.movementY || 0) * 0.004));
          goal = null;
        }
      });
      canvas.addEventListener('wheel', function (e) {
        e.preventDefault();
        cam.r = Math.max(16, Math.min(105, cam.r + (e.deltaY > 0 ? 5 : -5)));
        goal = null;
      }, { passive: false });
      var touchStart = null;
      canvas.addEventListener('touchstart', function (e) {
        if (e.touches.length === 2) {
          touchStart = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        }
      }, { passive: true });
      canvas.addEventListener('touchmove', function (e) {
        if (e.touches.length === 2 && touchStart) {
          var d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
          cam.r = Math.max(16, Math.min(105, cam.r - (d - touchStart) * 0.25));
          touchStart = d; goal = null;
        }
      }, { passive: true });
    }

    function hoverHit(e) {
      var rect = canvas.getBoundingClientRect();
      var ndc = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      var ray = new THREE.Raycaster();
      ray.setFromCamera(ndc, camera);
      return ray.intersectObjects(pickables, false).length > 0;
    }

    function pick(e) {
      var rect = canvas.getBoundingClientRect();
      var ndc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      var ray = new THREE.Raycaster();
      ray.setFromCamera(ndc, camera);
      var hits = ray.intersectObjects(pickables, false);
      if (!hits.length) return;
      var o = hits[0].object;
      if (o.userData.personId) openPersonCard(o.userData.personId);
      else if (o.userData.deptId) openDeptCard(o.userData.deptId);
    }

    function focus(deptId) {
      var d = dept(deptId);
      if (!d) return;
      goal = { theta: cam.theta, phi: 0.95, r: 30, tx: d.x, ty: 1, tz: d.z };
    }
    function focusPerson(id) {
      var p = person(id);
      if (p) focus(p.deptId);
    }

    return { ensure: ensure, rebuild: rebuild, focus: focus, focusPerson: focusPerson, failed: function () { return failed; } };
  })();

  /* ---------------- 2D floor plan (SVG) ---------------- */
  var FLOOR = {
    wide: {
      vb: '0 0 1180 700',
      wall: { x: 14, y: 14, w: 1152, h: 652 },
      corr: { x: 252, y: 272, w: 908, h: 96 },
      corrLabel: { x: 902, y: 332, rot: 0 },
      entrance: { x: 96, y: 666, w: 92 },
      board: { x: 424, y: 278, w: 200, h: 58 },
      fs: { name: 15, count: 11.5, ini: 10, pname: 9.5 },
      rooms: [
        { id: 'd-reception', x: 28, y: 28, w: 208, h: 624, door: { side: 'right', at: 0.55 }, furn: 'reception' },
        { id: 'd-meeting', x: 268, y: 28, w: 244, h: 228, door: { side: 'bottom', at: 0.5 }, furn: 'meeting' },
        { id: 'd-qa', x: 528, y: 28, w: 264, h: 228, door: { side: 'bottom', at: 0.5 } },
        { id: 'd-channels', x: 808, y: 28, w: 168, h: 228, door: { side: 'bottom', at: 0.5 } },
        { id: 'd-content', x: 984, y: 28, w: 168, h: 228, door: { side: 'bottom', at: 0.5 } },
        { id: 'd-coord', x: 268, y: 384, w: 236, h: 260, door: { side: 'top', at: 0.5 } },
        { id: 'd-form', x: 520, y: 384, w: 236, h: 260, door: { side: 'top', at: 0.5 } },
        { id: 'd-research', x: 772, y: 384, w: 190, h: 120, door: { side: 'top', at: 0.7 }, door2: { side: 'bottom', at: 0.3 } },
        { id: 'd-follow', x: 772, y: 520, w: 190, h: 124, door: { side: 'top', at: 0.3 } },
        { id: 'd-project', x: 978, y: 384, w: 174, h: 260, door: { side: 'top', at: 0.5 } }
      ]
    },
    narrow: {
      vb: '0 0 440 932',
      wall: { x: 10, y: 10, w: 420, h: 880 },
      corr: { x: 196, y: 22, w: 48, h: 854 },
      corrLabel: { x: 220, y: 470, rot: -90 },
      entrance: { x: 60, y: 890, w: 88 },
      board: { x: 32, y: 736, w: 148, h: 54 },
      fs: { name: 15, count: 11, ini: 10, pname: 0 },
      rooms: [
        { id: 'd-meeting', x: 22, y: 22, w: 162, h: 148, door: { side: 'right', at: 0.5 }, furn: 'meeting' },
        { id: 'd-qa', x: 22, y: 186, w: 162, h: 148, door: { side: 'right', at: 0.5 } },
        { id: 'd-coord', x: 22, y: 350, w: 162, h: 148, door: { side: 'right', at: 0.5 } },
        { id: 'd-form', x: 22, y: 514, w: 162, h: 148, door: { side: 'right', at: 0.5 } },
        { id: 'd-reception', x: 22, y: 678, w: 162, h: 198, door: { side: 'right', at: 0.42 }, furn: 'reception' },
        { id: 'd-channels', x: 248, y: 22, w: 170, h: 158, door: { side: 'left', at: 0.5 } },
        { id: 'd-content', x: 248, y: 196, w: 170, h: 158, door: { side: 'left', at: 0.5 } },
        { id: 'd-research', x: 248, y: 370, w: 170, h: 158, door: { side: 'left', at: 0.5 } },
        { id: 'd-follow', x: 248, y: 544, w: 170, h: 158, door: { side: 'left', at: 0.5 } },
        { id: 'd-project', x: 248, y: 718, w: 170, h: 158, door: { side: 'left', at: 0.5 } }
      ]
    }
  };

  function floorLayout() {
    if (window.innerWidth < 760) return FLOOR.narrow;
    if (window.innerWidth < 1020) {
      var f = {};
      for (var k in FLOOR.wide) f[k] = FLOOR.wide[k];
      f.fs = { name: 19, count: 14, ini: 13, pname: 0 };
      return f;
    }
    return FLOOR.wide;
  }

  function wrapLines(str, maxUnits, fs) {
    var words = String(str || '').split(/\s+/), lines = [], cur = '';
    var cw = fs * 0.54;
    for (var i = 0; i < words.length; i++) {
      var test = cur ? cur + ' ' + words[i] : words[i];
      if (test.length * cw > maxUnits && cur) { lines.push(cur); cur = words[i]; }
      else cur = test;
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function openCountLabel(n) {
    if (LANG === 'ar') {
      if (n === 0) return 'لا مهام مفتوحة';
      if (n === 1) return 'مهمة واحدة مفتوحة';
      if (n === 2) return 'مهمتان مفتوحتان';
      if (n <= 10) return n + ' مهام مفتوحة';
      return n + ' مهمة مفتوحة';
    }
    return n + ' ' + t('openTasks');
  }

  function doorGap(room, d, F) {
    var g = 30, cx, cy, r = '';
    if (d.side === 'top' || d.side === 'bottom') {
      var y = d.side === 'top' ? room.y : room.y + room.h;
      cx = room.x + room.w * d.at;
      r = '<rect class="gap" x="' + (cx - g / 2) + '" y="' + (y - 4) + '" width="' + g + '" height="8"/>' +
        '<path class="door" d="M' + (cx - g / 2) + ',' + y + ' L' + (cx - g / 2) + ',' + (y + (d.side === 'top' ? -g : g)) +
        ' A' + g + ',' + g + ' 0 0 ' + (d.side === 'top' ? 0 : 1) + ' ' + (cx + g / 2) + ',' + y + '"/>';
    } else {
      var x = d.side === 'left' ? room.x : room.x + room.w;
      cy = room.y + room.h * d.at;
      r = '<rect class="gap" x="' + (x - 4) + '" y="' + (cy - g / 2) + '" width="8" height="' + g + '"/>' +
        '<path class="door" d="M' + x + ',' + (cy - g / 2) + ' L' + (x + (d.side === 'left' ? g : -g)) + ',' + (cy - g / 2) +
        ' A' + g + ',' + g + ' 0 0 ' + (d.side === 'left' ? 1 : 0) + ' ' + x + ',' + (cy + g / 2) + '"/>';
    }
    return r;
  }

  function roomSVG(d, F) {
    var room = null;
    for (var i = 0; i < F.rooms.length; i++) if (F.rooms[i].id === d.id) room = F.rooms[i];
    if (!room) return '';
    var ppl = S.people.filter(function (x) { return x.deptId === d.id; });
    var open = S.tasks.filter(function (x) { return x.deptId === d.id && x.status !== 'done'; }).length;
    var fs = F.fs;
    var nameLines = wrapLines(d.name, room.w - 22, fs.name);
    if (nameLines.length > 2) nameLines = [nameLines[0], nameLines.slice(1).join(' ')];
    var y = room.y + 24;
    var out = '<g class="rm" data-dept="' + d.id + '" role="button" tabindex="0" aria-label="' + esc(d.name) + '">' +
      '<rect class="body" x="' + room.x + '" y="' + room.y + '" width="' + room.w + '" height="' + room.h + '" rx="5"/>' +
      '<rect class="accent" x="' + (room.x + 1) + '" y="' + (room.y + 1) + '" width="' + (room.w - 2) + '" height="5" fill="' + d.color + '"/>' +
      '<rect class="tint" x="' + (room.x + 3) + '" y="' + (room.y + 3) + '" width="' + (room.w - 6) + '" height="' + (room.h - 6) + '" rx="4" fill="' + d.color + '" opacity="0.05"/>';
    nameLines.forEach(function (ln) {
      out += '<text class="rn" x="' + (room.x + room.w / 2) + '" y="' + y + '" font-size="' + fs.name + '">' + esc(ln) + '</text>';
      y += fs.name * 1.18;
    });
    out += '<text class="rc" x="' + (room.x + room.w / 2) + '" y="' + y + '" font-size="' + fs.count + '">' +
      esc(openCountLabel(open)) + '</text>';

    if (room.furn === 'meeting') {
      var tw = Math.min(room.w - 56, 150), th = room.h < 190 ? 40 : 46;
      var tx = room.x + (room.w - tw) / 2, ty = room.y + room.h - th - 32;
      out += '<rect class="furn" x="' + tx + '" y="' + ty + '" width="' + tw + '" height="' + th + '" rx="10"/>';
      for (var c = 0; c < 3; c++) {
        out += '<rect class="chair" x="' + (tx + 16 + c * ((tw - 32) / 2) - 11) + '" y="' + (ty - 15) + '" width="22" height="11" rx="3"/>';
        if (ty + th + 15 < room.y + room.h - 2) {
          out += '<rect class="chair" x="' + (tx + 16 + c * ((tw - 32) / 2) - 11) + '" y="' + (ty + th + 4) + '" width="22" height="11" rx="3"/>';
        }
      }
      if (room.h >= 190) {
        out += '<rect class="furn" x="' + (room.x + 14) + '" y="' + (room.y + 14) + '" width="12" height="56" rx="3"/>';
      }
    } else if (room.furn === 'reception') {
      var tallL = room.h > 300;
      var cw2 = room.w - 56, cx2 = room.x + 28;
      var cyc = room.y + room.h - (tallL ? 150 : 60);
      out += '<rect class="furn" x="' + cx2 + '" y="' + cyc + '" width="' + cw2 + '" height="16" rx="6"/>';
      for (var k = 0; k < 3; k++) {
        out += '<rect class="chair" x="' + (cx2 + 12 + k * 34) + '" y="' + (cyc + 24) + '" width="22" height="22" rx="5"/>';
      }
      if (tallL) {
        var ly = room.y + room.h * 0.34;
        out += '<rect class="furn" x="' + (room.x + 20) + '" y="' + ly + '" width="' + (room.w - 40) + '" height="26" rx="8"/>';
        out += '<rect class="chair" x="' + (room.x + 26) + '" y="' + (ly - 24) + '" width="34" height="20" rx="6"/>';
        out += '<rect class="chair" x="' + (room.x + room.w - 60) + '" y="' + (ly - 24) + '" width="34" height="20" rx="6"/>';
        out += '<circle class="furn" cx="' + (room.x + room.w / 2) + '" cy="' + (ly + 13) + '" r="9"/>';
      }
      out += '<rect class="furn" x="' + (room.x + 16) + '" y="' + (room.y + 16) + '" width="12" height="' + (tallL ? 70 : 34) + '" rx="3"/>';
      out += '<rect class="furn" x="' + (room.x + room.w - 28) + '" y="' + (room.y + 16) + '" width="12" height="' + (tallL ? 70 : 34) + '" rx="3"/>';
    } else {
      if (room.h >= 180 && room.w >= 180) {
        var tw2 = Math.min(room.w - 90, 96), th2 = 34;
        var tx2 = room.x + (room.w - tw2) / 2, ty2 = room.y + room.h * 0.44;
        out += '<rect class="furn" x="' + tx2 + '" y="' + ty2 + '" width="' + tw2 + '" height="' + th2 + '" rx="8"/>';
        out += '<rect class="chair" x="' + (tx2 + tw2 / 2 - 11) + '" y="' + (ty2 - 14) + '" width="22" height="11" rx="3"/>';
        out += '<rect class="chair" x="' + (tx2 + tw2 / 2 - 11) + '" y="' + (ty2 + th2 + 3) + '" width="22" height="11" rx="3"/>';
      }
      var sh = Math.min(46, room.h * 0.24);
      out += '<rect class="furn" x="' + (room.x + 9) + '" y="' + (room.y + room.h * 0.44) + '" width="12" height="' + sh + '" rx="3"/>';
      out += '<rect class="furn" x="' + (room.x + room.w - 21) + '" y="' + (room.y + room.h * 0.44) + '" width="12" height="' + sh + '" rx="3"/>';
      out += '<circle class="plant" cx="' + (room.x + 18) + '" cy="' + (room.y + room.h - 16) + '" r="7"/>';
    }

    if (ppl.length) {
      var n = ppl.length, span = Math.min(room.w - 40, 92 * n), step = span / n;
      var tall = room.h >= 180 && F.fs.pname;
      var py = room.y + room.h - (tall ? 62 : 46);
      ppl.forEach(function (x, idx) {
        var px = room.x + (room.w - span) / 2 + step * (idx + 0.5);
        out += '<g class="pp" data-person="' + x.id + '" role="button" tabindex="0" aria-label="' + esc(x.name) + '">' +
          '<rect class="desk" x="' + (px - 26) + '" y="' + (py + 6) + '" width="52" height="18" rx="4"/>' +
          '<circle class="av av-' + x.availability + '" cx="' + px + '" cy="' + py + '" r="14" fill="' + d.color + '"/>' +
          '<text class="ini" x="' + px + '" y="' + (py + 4) + '" font-size="' + fs.ini + '">' + esc(initials(x.name)) + '</text>' +
          (tall ? '<text class="pname" x="' + px + '" y="' + (py + 32) + '" font-size="' + fs.pname + '">' + esc(x.name) + '</text>' : '') +
          '<title>' + esc(x.name) + '</title></g>';
      });
    }
    out += doorGap(room, room.door, F) + (room.door2 ? doorGap(room, room.door2, F) : '') + '</g>';
    return out;
  }

  function boardPanelSVG(F) {
    var b = F.board, cols = [['new', '#8FB8CC'], ['doing', '#E9A13B'], ['review', '#A79BD4'], ['done', '#7FBFA0']];
    var f1 = Math.round(b.h * 0.2), f2 = Math.round(b.h * 0.29), f3 = Math.round(b.h * 0.15);
    var shortLbl = LANG === 'ar' ? ['جديدة', 'تنفيذ', 'مراجعة', 'منجزة'] : ['New', 'Doing', 'Review', 'Done'];
    var out = '<g class="bd" data-goto-tasks="1" role="button" tabindex="0" aria-label="' + esc(t('tasksTitle') || 'board') + '">' +
      '<rect class="body" x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '" rx="6"/>' +
      '<text class="rbl" x="' + (b.x + b.w / 2) + '" y="' + (b.y + b.h * 0.27) + '" font-size="' + f1 + '">' + esc(t('tasksTitle') || '') + '</text>';
    var cw = b.w / 4;
    cols.forEach(function (c, i) {
      var n = S.tasks.filter(function (x) { return x.status === c[0]; }).length;
      var cx = b.x + cw * (i + 0.5);
      out += '<text class="rbn" x="' + cx + '" y="' + (b.y + b.h * 0.64) + '" font-size="' + f2 + '" fill="' + c[1] + '">' + n + '</text>' +
        '<text class="rbs" x="' + cx + '" y="' + (b.y + b.h * 0.88) + '" font-size="' + f3 + '">' + esc(shortLbl[i]) + '</text>';
    });
    return out + '</g>';
  }

  function floorSVG(F) {
    var w = F.wall, e = F.entrance, c = F.corr;
    var out = '<svg class="floor" viewBox="' + F.vb + '" role="img" aria-label="' + esc(t('planTitle')) + '">' +
      '<rect class="ground" x="0" y="0" width="100%" height="100%"/>' +
      '<rect class="corr" x="' + c.x + '" y="' + c.y + '" width="' + c.w + '" height="' + c.h + '"/>' +
      S.departments.map(function (d) { return roomSVG(d, F); }).join('') +
      boardPanelSVG(F) +
      '<rect class="wall" x="' + w.x + '" y="' + w.y + '" width="' + w.w + '" height="' + w.h + '" rx="6"/>' +
      '<rect class="gap" x="' + e.x + '" y="' + (e.y - 8) + '" width="' + e.w + '" height="16"/>' +
      '<path class="entrline" d="M' + (e.x + e.w / 2) + ',' + e.y + ' L' + (e.x + e.w / 2) + ',' + (e.y + 10) + '"/>' +
      '<text class="entr" x="' + (e.x + e.w / 2) + '" y="' + (e.y + 24) + '" font-size="11">' + esc(t('entrance') || '') + '</text>' +
      '<text class="corrlbl" x="' + F.corrLabel.x + '" y="' + F.corrLabel.y + '" font-size="11"' +
      (F.corrLabel.rot ? ' transform="rotate(' + F.corrLabel.rot + ' ' + F.corrLabel.x + ' ' + F.corrLabel.y + ')"' : '') + '>' +
      esc(t('corridor') || '') + '</text>' +
      '</svg>';
    return out;
  }

  function renderBoard2D() {
    var el = $('#board2d');
    var F = floorLayout();
    var anyDemo = S.tasks.some(function (x) { return x.demo; }) || S.people.some(function (x) { return x.demo; });
    el.innerHTML = '<div class="section-head"><h2>' + esc(t('planTitle')) + '</h2>' +
      '<span class="row" style="gap:6px;align-items:center">' +
      (anyDemo ? '<button class="chip demo" id="demoJump" title="' + esc(t('demoNote')) + '">' + esc(t('demoBadge')) + ' · ' + esc(t('clearDemo')) + '</button>' : '') +
      '<span class="small muted">' + esc(t('tapHint')) + '</span></span></div>' +
      '<div class="plan-wrap">' + floorSVG(F) + '</div>';
    $$('[data-dept]', el).forEach(function (g) {
      g.onclick = function () { openDeptCard(g.dataset.dept); };
      g.onkeydown = function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); openDeptCard(g.dataset.dept); } };
    });
    $$('[data-person]', el).forEach(function (g) {
      g.onclick = function (ev) { ev.stopPropagation(); openPersonCard(g.dataset.person); };
      g.onkeydown = function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); ev.stopPropagation(); openPersonCard(g.dataset.person); } };
    });
    $$('[data-goto-tasks]', el).forEach(function (g) {
      g.onclick = function (ev) { ev.stopPropagation(); setTab('tasks'); };
    });
    if ($('#demoJump', el)) $('#demoJump', el).onclick = function () { setTab('settings'); };
  }

  /* ---------------- open instructions bar ---------------- */
  var OPEN_FILTER = '';
  function openBuckets() {
    var list = visibleTasks(), t0 = todayISO();
    return {
      late: list.filter(function (x) { return x.status !== 'done' && x.due && x.due < t0; }),
      due: list.filter(function (x) { return x.status !== 'done' && x.due === t0; }),
      owner: list.filter(function (x) { return x.needsOwner; })
    };
  }
  function renderOpenBar() {
    var el = $('#openBar');
    if (!el) return;
    var b = openBuckets(), items;
    if (OPEN_FILTER === 'late') items = b.late;
    else if (OPEN_FILTER === 'due') items = b.due;
    else if (OPEN_FILTER === 'owner') items = b.owner;
    else items = b.late.concat(b.due, b.owner);
    var seen = {}, uniq = [];
    items.forEach(function (x) { if (!seen[x.id]) { seen[x.id] = 1; uniq.push(x); } });
    var html = '<span class="lbl">' + esc(t('openInstr')) + '</span>' +
      '<button class="bad' + (OPEN_FILTER === 'late' ? ' on' : '') + '" data-open-filter="late">' + esc(t('overdue')) + ' ' + b.late.length + '</button>' +
      '<button class="warn' + (OPEN_FILTER === 'due' ? ' on' : '') + '" data-open-filter="due">' + esc(t('dueToday')) + ' ' + b.due.length + '</button>' +
      '<button class="owner' + (OPEN_FILTER === 'owner' ? ' on' : '') + '" data-open-filter="owner">' + esc(t('ownerDecision')) + ' ' + b.owner.length + '</button>' +
      (OPEN_FILTER ? '<button data-open-filter="">' + esc(t('all')) + '</button>' : '') +
      '<div class="openlist" style="flex-basis:100%">' +
      (uniq.length ? uniq.slice(0, 6).map(function (x) {
        return '<button class="oi" data-open-task="' + x.id + '"><span><b>' + esc(x.title) + '</b><br><span>' +
          esc(personName(x.ownerId)) + ' · ' + esc(statusLabel(x.status)) + ' · ' + esc(fmtDate(x.due)) + '</span></span>' +
          '<span>' + (x.demo ? '<span class="chip demo">' + esc(t('demoBadge')) + '</span>' : '') +
          (x.needsOwner ? '<span class="chip owner-flag">' + esc(t('ownerDecision')) + '</span>' : '') + '</span></button>';
      }).join('') : '<div class="empty-line">' + esc(t('emptyList')) + '</div>') + '</div>';
    el.innerHTML = html;
    $$('[data-open-filter]', el).forEach(function (b2) {
      b2.onclick = function () { OPEN_FILTER = b2.dataset.openFilter; renderOpenBar(); };
    });
    $$('[data-open-task]', el).forEach(function (b2) {
      b2.onclick = function () { openTaskSheet(b2.dataset.openTask); };
    });
  }

  /* ---------------- team ---------------- */
  function renderTeam() {
    var el = $('#pane-team');
    var ppl = visiblePeople();
    var html = '<div class="section-head"><h2>' + esc(t('teamMembers')) + '</h2>' +
      '<div class="row">' + (canManage() ? '<button class="primary" id="addPersonBtn">+ ' + esc(t('addPerson')) + '</button>' : '') + '</div></div>' +
      '<p class="small muted">' + esc(t('kindNote')) + '</p><div class="grid-cards">';
    ppl.forEach(function (p) {
      var d = dept(p.deptId);
      var open = S.tasks.filter(function (x) { return x.ownerId === p.id && x.status !== 'done'; });
      html += '<div class="member-card">' +
        '<div class="top-line"><div class="avatar" style="background:' + (d ? d.color : '#0D6B94') + '">' + esc(initials(p.name)) + '</div>' +
        '<div><b>' + esc(p.name) + '</b><div class="small muted">' + esc(p.title) + '</div></div></div>' +
        '<div class="chips"><span class="chip k-' + p.kind + '">' + esc(kindLabel(p.kind)) + '</span>' +
        '<span class="chip av-' + p.availability + '">' + esc(availLabel(p.availability)) + '</span>' +
        '<span class="chip">' + esc(d ? d.name : t('none')) + '</span>' +
        (p.demo ? '<span class="chip">' + esc(t('demoBadge')) + '</span>' : '') + '</div>' +
        '<ul>' + (p.responsibilities || []).map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul>' +
        '<div class="small"><b>' + esc(t('deliverable')) + ':</b> ' + esc(p.deliverable || t('none')) + '</div>' +
        '<div class="small"><b>' + esc(t('lastUpdate')) + ':</b> ' + esc(p.lastUpdate || t('none')) + '</div>' +
        '<div class="small"><b>' + esc(t('currentTasks')) + ':</b> ' + open.length + '</div>' +
        '<div class="foot">' +
        (canManage() || (isTeam() && S.teamMemberId === p.id) ?
          '<select data-avail="' + p.id + '">' + ['available', 'busy', 'away'].map(function (a) {
            return '<option value="' + a + '"' + (p.availability === a ? ' selected' : '') + '>' + esc(availLabel(a)) + '</option>';
          }).join('') + '</select>' : '') +
        (canManage() ? '<button class="ghost tiny" data-edit-person="' + p.id + '">' + esc(t('edit')) + '</button>' +
          '<button class="danger tiny" data-del-person="' + p.id + '">' + esc(t('del')) + '</button>' : '') +
        '</div></div>';
    });
    html += '</div>';
    el.innerHTML = html;
    wireCards(el);
    if ($('#addPersonBtn')) $('#addPersonBtn').onclick = function () { editPersonModal(null); };
    $$('[data-del-person]', el).forEach(function (b) {
      b.onclick = function () {
        if (!confirm(t('confirmDel'))) return;
        S.people = S.people.filter(function (p) { return p.id !== b.dataset.delPerson; });
        save(); toast(t('deleted')); renderAll();
      };
    });
  }

  function editPersonModal(id) {
    if (!canManage()) return;
    var p = id ? person(id) : null;
    var isNew = !p;
    if (isNew) p = { id: uid('p'), name: '', title: '', deptId: S.departments[0] ? S.departments[0].id : '', kind: 'persona', availability: 'available', responsibilities: [], deliverable: '', lastUpdate: '' };
    var html = '<h3>' + (isNew ? esc(t('addPerson')) : esc(t('edit')) + ' — ' + esc(p.name)) + '</h3>' +
      '<div class="form-grid">' +
      '<label class="full">' + esc(t('leadName')) + '<input type="text" id="pName" value="' + esc(p.name) + '"></label>' +
      '<label class="full">المسمى / الدور<input type="text" id="pTitle" value="' + esc(p.title) + '"></label>' +
      '<label>' + esc(t('dept')) + '<select id="pDept">' + S.departments.map(function (d) {
        return '<option value="' + d.id + '"' + (d.id === p.deptId ? ' selected' : '') + '>' + esc(d.name) + '</option>';
      }).join('') + '</select></label>' +
      '<label>النوع<select id="pKind">' + [['persona', t('kindPersona')], ['employee', t('kindEmployee')], ['ai', t('kindAi')]].map(function (k) {
        return '<option value="' + k[0] + '"' + (p.kind === k[0] ? ' selected' : '') + '>' + esc(k[1]) + '</option>';
      }).join('') + '</select></label>' +
      '<label>' + esc(t('availability')) + '<select id="pAvail">' + ['available', 'busy', 'away'].map(function (a) {
        return '<option value="' + a + '"' + (p.availability === a ? ' selected' : '') + '>' + esc(availLabel(a)) + '</option>';
      }).join('') + '</select></label>' +
      '<label>' + esc(t('deliverable')) + '<input type="text" id="pDel" value="' + esc(p.deliverable) + '"></label>' +
      '<label class="full">' + esc(t('responsibilities')) + ' (سطر لكل مسؤولية)<textarea id="pResp">' + esc((p.responsibilities || []).join('\n')) + '</textarea></label>' +
      '<label class="full">' + esc(t('lastUpdate')) + '<input type="text" id="pUpd" value="' + esc(p.lastUpdate) + '"></label>' +
      '</div>' +
      '<div class="row" style="margin-top:12px"><button class="primary" id="pSave">' + esc(t('save')) + '</button>' +
      '<button class="ghost" data-close-modal="1">' + esc(t('cancel')) + '</button></div>';
    openModal(html);
    $('#pSave').onclick = function () {
      var name = $('#pName').value.trim();
      if (!name) { toast('اكتب الاسم'); return; }
      p.name = name;
      p.title = $('#pTitle').value.trim();
      p.deptId = $('#pDept').value;
      p.kind = $('#pKind').value;
      p.availability = $('#pAvail').value;
      p.deliverable = $('#pDel').value.trim();
      p.responsibilities = $('#pResp').value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
      p.lastUpdate = $('#pUpd').value.trim();
      if (isNew) { S.people.push(p); if (!S.teamMemberId) S.teamMemberId = p.id; }
      save(); closeModal(); toast(t('saved')); renderAll();
      if (S.view === '3d') Office3D.rebuild();
    };
    $$('[data-close-modal]').forEach(function (b) { b.onclick = closeModal; });
  }

  /* ---------------- tasks ---------------- */
  var FILTER = { person: '', project: '' };

  function renderTasks() {
    var el = $('#pane-tasks');
    var list = visibleTasks();
    if (FILTER.person) list = list.filter(function (x) { return x.ownerId === FILTER.person; });
    if (FILTER.project) list = list.filter(function (x) { return x.project === FILTER.project; });

    var head = '<div class="section-head"><h2>' + esc(t('tabs').tasks) + '</h2><div class="row">' +
      '<select id="fPerson"><option value="">' + esc(t('allPeople')) + '</option>' +
      S.people.map(function (p) { return '<option value="' + p.id + '"' + (FILTER.person === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select>' +
      '<select id="fProject"><option value="">' + esc(t('allProjects')) + '</option>' +
      projects().map(function (p) { return '<option value="' + esc(p) + '"' + (FILTER.project === p ? ' selected' : '') + '>' + esc(p) + '</option>'; }).join('') + '</select>' +
      (canManage() || isTeam() ? '<button class="primary" id="addTaskBtn">+ ' + esc(t('addTask')) + '</button>' : '') +
      '</div></div>';

    var cols = ['new', 'doing', 'review', 'done'];
    var board = '<div class="board">';
    cols.forEach(function (st) {
      var items = list.filter(function (x) { return x.status === st; });
      board += '<div class="col"><h4><span class="chip s-' + st + '">' + esc(statusLabel(st)) + '</span><span class="n">' + items.length + '</span></h4>' +
        (items.length ? items.map(taskCardHTML).join('') : '<div class="empty">' + esc(t('emptyList')) + '</div>') + '</div>';
    });
    board += '</div>';
    el.innerHTML = head + (isClient() ? '<p class="small muted">' + esc(t('roleClientDesc')) + '</p>' : '') + board;
    $('#fPerson').onchange = function () { FILTER.person = this.value; renderTasks(); };
    $('#fProject').onchange = function () { FILTER.project = this.value; renderTasks(); };
    if ($('#addTaskBtn')) $('#addTaskBtn').onclick = function () { openTaskModal(null); };
    wireTasks(el);
  }

  function taskCardHTML(x) {
    var late = x.status !== 'done' && x.due && x.due < todayISO();
    var canEdit = canEditTask(x);
    var actions = '';
    if (canEdit) {
      actions += '<button class="ghost tiny" data-advance="' + x.id + '">' + esc(t('next')) + '</button>';
      actions += '<button class="ghost tiny" data-handoff="' + x.id + '">' + esc(t('handoff')) + '</button>';
      actions += '<button class="ghost tiny" data-edit-task="' + x.id + '">' + esc(t('edit')) + '</button>';
    }
    actions += '<button class="ghost tiny" data-talk-task="' + x.id + '">' + esc(t('talk')) + '</button>';
    if (canManage()) actions += '<button class="danger tiny" data-del-task="' + x.id + '">' + esc(t('del')) + '</button>';
    return '<div class="task' + (late ? ' overdue' : '') + '">' +
      '<div class="t-title">' + esc(x.title) + '</div>' +
      '<div class="t-meta"><span>' + esc(x.project || t('none')) + '</span><span>·</span><span>' + esc(personName(x.ownerId)) + '</span>' +
      '<span>·</span><span class="' + (late ? 'due-bad' : '') + '">' + esc(fmtDate(x.due)) + '</span></div>' +
      '<div class="chips" style="margin-bottom:6px"><span class="chip">' + esc(deptName(x.deptId)) + '</span>' +
      (x.needsOwner ? '<span class="chip owner-flag">' + esc(t('ownerDecision')) + '</span>' : '') +
      (x.demo ? '<span class="chip">' + esc(t('demoBadge')) + '</span>' : '') + '</div>' +
      (x.output ? '<div class="t-out"><b class="small">' + esc(t('output')) + ':</b> ' + esc(x.output) + '</div>' : '') +
      (x.history && x.history.length ? '<div class="tiny-txt muted" style="margin-bottom:4px">' + esc(t('history')) + ': ' + x.history.map(function (h) { return esc(fmtDate(h.at)) + ' ' + esc(deptName(h.from)) + '←' + esc(deptName(h.to)); }).join(' · ') + '</div>' : '') +
      '<div class="t-actions">' + actions + '</div></div>';
  }

  function wireTasks(root) {
    $$('[data-advance]', root).forEach(function (b) {
      b.onclick = function () { advanceTask(b.dataset.advance); };
    });
    $$('[data-handoff]', root).forEach(function (b) {
      b.onclick = function () { openHandoff(b.dataset.handoff); };
    });
    $$('[data-edit-task]', root).forEach(function (b) {
      b.onclick = function () { openTaskModal(b.dataset.editTask); };
    });
    $$('[data-del-task]', root).forEach(function (b) {
      b.onclick = function () {
        if (!confirm(t('confirmDel'))) return;
        S.tasks = S.tasks.filter(function (x) { return x.id !== b.dataset.delTask; });
        save(); toast(t('deleted')); renderAll();
      };
    });
  }

  function advanceTask(id) {
    var x = task(id);
    if (!x || !canEditTask(x)) return;
    var order = ['new', 'doing', 'review', 'done'];
    var i = order.indexOf(x.status);
    x.status = order[Math.min(order.length - 1, i + 1)];
    if (x.status === 'done') x.needsOwner = false;
    x.updatedAt = todayISO();
    save(); toast(t('saved')); renderAll();
    if (S.view === '3d') { Office3D.rebuild(); renderStageSide(); }
  }

  function openTaskModal(id) {
    var x = id ? task(id) : null;
    var isNew = !x;
    if (isNew) x = { id: uid('t'), title: '', project: '', ownerId: (isTeam() && S.teamMemberId) ? S.teamMemberId : (S.people[0] ? S.people[0].id : ''), deptId: S.departments[2] ? S.departments[2].id : '', due: todayISO(), status: 'new', output: '', needsOwner: false, history: [], updatedAt: todayISO() };
    var html = '<h3>' + (isNew ? esc(t('addTask')) : esc(t('edit')) + ' — ' + esc(x.title)) + '</h3>' +
      '<div class="form-grid">' +
      '<label class="full">' + esc(t('taskTitle')) + '<input type="text" id="tTitle" value="' + esc(x.title) + '"></label>' +
      '<label>' + esc(t('project')) + '<input type="text" id="tProject" list="projList" value="' + esc(x.project) + '"></label>' +
      '<datalist id="projList">' + projects().map(function (p) { return '<option value="' + esc(p) + '">'; }).join('') + '</datalist>' +
      '<label>' + esc(t('owner')) + '<select id="tOwner">' + S.people.map(function (p) {
        return '<option value="' + p.id + '"' + (p.id === x.ownerId ? ' selected' : '') + '>' + esc(p.name) + '</option>';
      }).join('') + '</select></label>' +
      '<label>' + esc(t('dept')) + '<select id="tDept">' + S.departments.map(function (d) {
        return '<option value="' + d.id + '"' + (d.id === x.deptId ? ' selected' : '') + '>' + esc(d.name) + '</option>';
      }).join('') + '</select></label>' +
      '<label>' + esc(t('due')) + '<input type="date" id="tDue" value="' + esc(x.due) + '"></label>' +
      '<label>' + esc(t('status')) + '<select id="tStatus">' + ['new', 'doing', 'review', 'done'].map(function (s) {
        return '<option value="' + s + '"' + (x.status === s ? ' selected' : '') + '>' + esc(statusLabel(s)) + '</option>';
      }).join('') + '</select></label>' +
      '<label class="full">' + esc(t('output')) + '<textarea id="tOutput">' + esc(x.output) + '</textarea></label>' +
      '<label class="full" style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="tOwnerFlag" ' + (x.needsOwner ? 'checked' : '') + '> ' + esc(t('needsOwner')) + '</label>' +
      '</div>' + historyHTML(x) +
      '<div class="row" style="margin-top:12px"><button class="primary" id="tSave">' + esc(t('save')) + '</button>' +
      '<button class="ghost" data-close-modal="1">' + esc(t('cancel')) + '</button></div>';
    openModal(html);
    $('#tSave').onclick = function () {
      var title = $('#tTitle').value.trim();
      if (!title) { toast('اكتب عنوان المهمة'); return; }
      x.title = title;
      x.project = $('#tProject').value.trim();
      x.ownerId = $('#tOwner').value;
      x.deptId = $('#tDept').value;
      x.due = $('#tDue').value;
      x.status = $('#tStatus').value;
      x.output = $('#tOutput').value.trim();
      x.needsOwner = $('#tOwnerFlag').checked;
      x.updatedAt = todayISO();
      if (isNew) S.tasks.push(x);
      save(); closeModal(); toast(t('saved')); renderAll();
      if (S.view === '3d') Office3D.rebuild();
    };
    $$('[data-close-modal]').forEach(function (b) { b.onclick = closeModal; });
  }

  function historyHTML(x) {
    if (!x.history || !x.history.length) return '';
    return '<div style="margin-top:12px"><b class="small">' + esc(t('history')) + '</b>' +
      x.history.map(function (h) {
        return '<div class="item"><b>' + esc(fmtDate(h.at)) + ' — ' + esc(deptName(h.from)) + ' ← ' + esc(deptName(h.to)) + '</b>' +
          '<span>' + esc(t('handedBy')) + ': ' + esc(h.by) + ' · ' + esc(t('delivered')) + ': ' + esc(h.delivered) + ' · ' + esc(t('nextOwner')) + ': ' + esc(h.nextOwner) + '</span></div>';
      }).join('') + '</div>';
  }

  function openHandoff(id) {
    var x = task(id);
    if (!x || !canEditTask(x)) return;
    var html = '<h3>' + esc(t('handoffTitle')) + '</h3>' +
      '<p class="small muted">' + esc(x.title) + '</p>' +
      '<div class="form-grid">' +
      '<label>' + esc(t('fromDept')) + '<input type="text" value="' + esc(deptName(x.deptId)) + '" disabled></label>' +
      '<label>' + esc(t('toDept')) + '<select id="hDept">' + S.departments.filter(function (d) { return d.id !== x.deptId; }).map(function (d) {
        return '<option value="' + d.id + '">' + esc(d.name) + '</option>';
      }).join('') + '</select></label>' +
      '<label>' + esc(t('handedBy')) + '<input type="text" id="hBy" value="' + esc(personName(x.ownerId)) + '"></label>' +
      '<label>' + esc(t('nextOwner')) + '<select id="hNext">' + S.people.map(function (p) {
        return '<option value="' + p.id + '"' + (p.id === x.ownerId ? ' selected' : '') + '>' + esc(p.name) + '</option>';
      }).join('') + '</select></label>' +
      '<label class="full">' + esc(t('delivered')) + '<textarea id="hDelivered" placeholder="مثال: مسودة التقرير + ملف الأدلة"></textarea></label>' +
      '</div>' +
      '<div class="row" style="margin-top:12px"><button class="primary" id="hSave">' + esc(t('save')) + '</button>' +
      '<button class="ghost" data-close-modal="1">' + esc(t('cancel')) + '</button></div>';
    openModal(html);
    $('#hSave').onclick = function () {
      var delivered = $('#hDelivered').value.trim();
      if (!delivered) { toast('اكتب إيه اللي اتسلّم'); return; }
      var toId = $('#hDept').value;
      x.history = x.history || [];
      x.history.push({
        at: todayISO(), from: x.deptId, to: toId,
        by: $('#hBy').value.trim() || personName(x.ownerId),
        delivered: delivered, nextOwner: personName($('#hNext').value)
      });
      x.deptId = toId;
      x.ownerId = $('#hNext').value;
      x.status = 'new';
      x.updatedAt = todayISO();
      save(); closeModal(); toast(t('saved')); renderAll();
      if (S.view === '3d') Office3D.rebuild();
    };
    $$('[data-close-modal]').forEach(function (b) { b.onclick = closeModal; });
  }

  /* ---------------- today ---------------- */
  function renderToday() {
    var el = $('#pane-today');
    var list = visibleTasks();
    var t0 = todayISO();
    var late = list.filter(function (x) { return x.status !== 'done' && x.due && x.due < t0; });
    var due = list.filter(function (x) { return x.status !== 'done' && x.due === t0; });
    var owner = list.filter(function (x) { return x.needsOwner; });
    function block(title, items, cls) {
      return '<div class="today-col ' + cls + '"><h3><span>' + esc(title) + '</span><span class="chip">' + items.length + '</span></h3>' +
        (items.length ? items.map(function (x) {
          return '<div class="item"><b>' + esc(x.title) + '</b><span>' + esc(personName(x.ownerId)) + ' · ' + esc(deptName(x.deptId)) + ' · ' + esc(fmtDate(x.due)) + '</span>' +
            '<div class="row" style="margin-top:4px">' + (canEditTask(x) ? '<button class="ghost tiny" data-advance="' + x.id + '">' + esc(t('next')) + '</button>' : '') +
            '<button class="ghost tiny" data-edit-task="' + x.id + '">' + esc(t('edit')) + '</button></div></div>';
        }).join('') : '<div class="empty">' + esc(t('emptyList')) + '</div>') + '</div>';
    }
    el.innerHTML = '<div class="section-head"><h2>' + esc(t('todayTitle')) + '</h2><span class="small muted">' + esc(fmtDate(t0)) + '</span></div>' +
      '<div class="today-grid">' + block(t('overdue'), late, 'bad') + block(t('dueToday'), due, 'warn') + block(t('ownerDecision'), owner, '') + '</div>';
    wireTasks(el);
  }

  /* ---------------- leads ---------------- */
  function renderLeads() {
    var el = $('#pane-leads');
    var html = '<div class="section-head"><h2>' + esc(t('leadsTitle')) + '</h2>' +
      '<button class="primary" id="addLeadBtn">+ ' + esc(t('addLead')) + '</button></div>' +
      '<table class="tbl"><thead><tr><th>' + esc(t('leadName')) + '</th><th>' + esc(t('facility')) + '</th><th>' + esc(t('stage')) + '</th>' +
      '<th>' + esc(t('lastContact')) + '</th><th>' + esc(t('nextAction')) + '</th><th>' + esc(t('nextDate')) + '</th><th></th></tr></thead><tbody>';
    S.leads.forEach(function (l) {
      html += '<tr data-lead="' + l.id + '">' +
        '<td><input type="text" data-f="name" value="' + esc(l.name) + '"></td>' +
        '<td><input type="text" data-f="facility" value="' + esc(l.facility) + '"></td>' +
        '<td><select data-f="stage">' + STAGES.map(function (s) {
          return '<option value="' + s + '"' + (l.stage === s ? ' selected' : '') + '>' + esc(stageLabel(s)) + '</option>';
        }).join('') + '</select></td>' +
        '<td><input type="date" data-f="lastContact" value="' + esc(l.lastContact) + '"></td>' +
        '<td><input type="text" data-f="nextAction" value="' + esc(l.nextAction) + '"></td>' +
        '<td><input type="date" data-f="nextDate" value="' + esc(l.nextDate) + '"></td>' +
        '<td><button class="danger tiny" data-del-lead="' + l.id + '">' + esc(t('del')) + '</button></td></tr>';
    });
    html += '</tbody></table>';
    el.innerHTML = html;
    $$('#pane-leads [data-lead] input, #pane-leads [data-lead] select').forEach(function (inp) {
      inp.onchange = function () {
        var tr = inp.closest('[data-lead]');
        var l = S.leads.filter(function (x) { return x.id === tr.dataset.lead; })[0];
        if (!l) return;
        l[inp.dataset.f] = inp.value;
        save(); toast(t('saved'));
      };
    });
    $$('[data-del-lead]').forEach(function (b) {
      b.onclick = function () {
        if (!confirm(t('confirmDel'))) return;
        S.leads = S.leads.filter(function (x) { return x.id !== b.dataset.delLead; });
        save(); toast(t('deleted')); renderLeads();
      };
    });
    $('#addLeadBtn').onclick = function () {
      S.leads.push({ id: uid('l'), name: '', facility: '', stage: 'new', lastContact: todayISO(), nextAction: '', nextDate: addDays(3) });
      save(); renderLeads();
    };
  }

  /* ---------------- settings ---------------- */
  function renderSettings() {
    var el = $('#pane-settings');
    var floors = ['#F3ECE0', '#EFE7DA', '#E9E4D8', '#F6F1E7'];
    var walls = ['#FBF7F0', '#FFFFFF', '#EAF2F5', '#F1EDE4'];
    var html = '<div class="section-head"><h2>' + esc(t('settings')) + '</h2><span class="pill preview">' + esc(t('preview')) + '</span></div>' +
      '<div class="settings-grid">';

    html += '<div class="set-block"><h3>' + esc(t('company')) + '</h3><div class="form-grid">' +
      '<label class="full">' + esc(t('companyName')) + '<input type="text" id="cName" value="' + esc(S.company.name) + '"></label>' +
      '<label class="full">' + esc(t('tagline')) + '<input type="text" id="cTag" value="' + esc(S.company.tagline) + '"></label></div>' +
      '<div class="row" style="margin-top:8px"><button class="primary tiny" id="cSave">' + esc(t('save')) + '</button></div></div>';

    html += '<div class="set-block"><h3>' + esc(t('officeLook')) + '</h3>' +
      '<div class="list-line"><span>' + esc(t('floorColor')) + '</span><div class="swatches">' + floors.map(function (c) {
        return '<span class="swatch' + (S.office.floor === c ? ' on' : '') + '" data-floor="' + c + '" style="background:' + c + '"></span>';
      }).join('') + '</div></div>' +
      '<div class="list-line"><span>' + esc(t('wallColor')) + '</span><div class="swatches">' + walls.map(function (c) {
        return '<span class="swatch' + (S.office.wall === c ? ' on' : '') + '" data-wall="' + c + '" style="background:' + c + '"></span>';
      }).join('') + '</div></div>' +
      '<div class="list-line"><span>' + esc(t('labels')) + '</span><input type="checkbox" id="cLabels" ' + (S.office.labels ? 'checked' : '') + '></div></div>';

    html += '<div class="set-block"><h3>' + esc(t('departments')) + '</h3>' +
      S.departments.map(function (d) {
        return '<div class="list-line"><span class="row" style="gap:6px"><span class="swatch" style="background:' + d.color + '"></span>' + esc(d.name) + '</span>' +
          '<button class="danger tiny" data-del-dept="' + d.id + '">' + esc(t('del')) + '</button></div>';
      }).join('') +
      '<div class="row" style="margin-top:8px"><input type="text" id="newDeptName" placeholder="اسم القسم"><button class="ghost tiny" id="addDeptBtn">+ ' + esc(t('addDept')) + '</button></div></div>';

    html += '<div class="set-block"><h3>' + esc(t('teamMembers')) + '</h3>' +
      S.people.map(function (p) {
        return '<div class="list-line"><span>' + esc(p.name) + ' <span class="small muted">— ' + esc(deptName(p.deptId)) + '</span></span>' +
          '<span class="row" style="gap:4px"><button class="ghost tiny" data-edit-person="' + p.id + '">' + esc(t('edit')) + '</button>' +
          '<button class="danger tiny" data-del-person="' + p.id + '">' + esc(t('del')) + '</button></span></div>';
      }).join('') +
      '<div class="row" style="margin-top:8px"><button class="primary tiny" id="addPersonBtn2">+ ' + esc(t('addPerson')) + '</button></div></div>';

    html += '<div class="set-block"><h3>' + esc(t('permissions')) + '</h3>' +
      '<div class="list-line"><span><b>' + esc(t('roleOwner')) + '</b><br><span class="small muted">' + esc(t('roleOwnerDesc')) + '</span></span></div>' +
      '<div class="list-line"><span><b>' + esc(t('roleTeam')) + '</b><br><span class="small muted">' + esc(t('roleTeamDesc')) + '</span></span></div>' +
      '<div class="list-line"><span><b>' + esc(t('roleClient')) + '</b><br><span class="small muted">' + esc(t('roleClientDesc')) + '</span></span></div>' +
      '<p class="tiny-txt muted" style="margin-top:8px">' + esc(t('roleNote')) + '</p></div>';

    html += '<div class="set-block"><h3>' + esc(t('data')) + '</h3>' +
      '<div class="row"><button class="ghost tiny" id="expBtn">' + esc(t('exportJson')) + '</button>' +
      '<button class="ghost tiny" id="impBtn">' + esc(t('importJson')) + '</button>' +
      '<input type="file" id="impFile" accept="application/json" hidden></div>' +
      '<div class="row" style="margin-top:8px"><button class="ghost tiny" id="demoBtn">' + esc(t('clearDemo')) + '</button>' +
      '<button class="danger tiny" id="wipeBtn">' + esc(t('wipe')) + '</button></div>' +
      '<p class="tiny-txt muted" style="margin-top:8px">' + esc(t('demoNote')) + '</p></div>';

    html += '<div class="set-block"><h3>' + esc(t('integrations')) + '</h3>' +
      S.integrations.map(function (i) {
        return '<div class="list-line"><span>' + esc(i.name) + '</span><span class="row" style="gap:6px"><span class="pill off">' + esc(t('disconnected')) + '</span>' +
          '<button class="ghost tiny" disabled>' + esc(t('connect')) + '</button></span></div>';
      }).join('') +
      '<p class="tiny-txt muted" style="margin-top:8px">' + esc(t('integNote')) + '</p></div>';

    html += '<div class="set-block"><h3>' + esc(t('about')) + '</h3>' +
      '<p class="small"><b>' + esc(t('whatWorks')) + '</b></p><ul class="small" style="margin:0 0 8px;padding-inline-start:18px">' +
      '<li>مكتب ٣D بالتنقل والبطاقات، ولوحة 2D بديلة</li><li>إضافة/تعديل الأشخاص والأقسام من الإعدادات</li>' +
      '<li>مهام بحالات وتسليم بين الأقسام وسجل تسليم</li><li>لوحة اليوم: المتأخر، المطلوب اليوم، وقرار المالك</li>' +
      '<li>حفظ فعلي في المتصفح + تصدير/استيراد JSON</li></ul>' +
      '<p class="small"><b>' + esc(t('whatDemo')) + '</b></p><ul class="small" style="margin:0 0 8px;padding-inline-start:18px">' +
      '<li>بيانات الفريق والمهام والعملاء المحتملين كلها يدوية ومعلّمة «تجريبي»</li><li>الصلاحيات عرض توضيحي من غير حسابات</li></ul>' +
      '<p class="small"><b>' + esc(t('whatExternal')) + '</b></p><ul class="small" style="margin:0;padding-inline-start:18px">' +
      '<li>مزامنة بين الأجهزة أو قاعدة بيانات سحابية</li><li>ربط Google Sheets / Gmail / القنوات</li><li>أي إرسال أو نشر من داخل التطبيق</li></ul></div>';

    html += '</div>';
    el.innerHTML = html;

    $('#cSave').onclick = function () {
      S.company.name = $('#cName').value.trim() || S.company.name;
      S.company.tagline = $('#cTag').value.trim();
      save(); toast(t('saved')); renderAll();
    };
    $$('[data-floor]').forEach(function (s) {
      s.onclick = function () { S.office.floor = s.dataset.floor; save(); renderAll(); };
    });
    $$('[data-wall]').forEach(function (s) {
      s.onclick = function () { S.office.wall = s.dataset.wall; save(); renderAll(); };
    });
    $('#cLabels').onchange = function () { S.office.labels = this.checked; save(); renderAll(); };
    $$('[data-del-dept]').forEach(function (b) {
      b.onclick = function () {
        if (!confirm(t('confirmDel'))) return;
        var id = b.dataset.delDept;
        S.departments = S.departments.filter(function (d) { return d.id !== id; });
        S.people.forEach(function (p) { if (p.deptId === id) p.deptId = S.departments[0] ? S.departments[0].id : ''; });
        save(); toast(t('deleted')); renderAll();
      };
    });
    $('#addDeptBtn').onclick = function () {
      var name = $('#newDeptName').value.trim();
      if (!name) { toast('اكتب اسم القسم'); return; }
      var i = S.departments.length;
      var palette = ['#0D6B94', '#127C8E', '#2F6F6B', '#B4690E', '#4B6E9C', '#6C5B9E', '#3F6B4A', '#8A5A0B'];
      S.departments.push({
        id: uid('d'), name: name, color: palette[i % palette.length],
        x: -18 + (i % 4) * 12, z: 2 - Math.floor((i % 8) / 4) * 10
      });
      save(); toast(t('saved')); renderAll();
    };
    $$('[data-edit-person]').forEach(function (b) { b.onclick = function () { editPersonModal(b.dataset.editPerson); }; });
    $$('[data-del-person]').forEach(function (b) {
      b.onclick = function () {
        if (!confirm(t('confirmDel'))) return;
        S.people = S.people.filter(function (p) { return p.id !== b.dataset.delPerson; });
        S.tasks.forEach(function (x) { if (x.ownerId === b.dataset.delPerson) x.ownerId = S.people[0] ? S.people[0].id : ''; });
        save(); toast(t('deleted')); renderAll();
      };
    });
    $('#addPersonBtn2').onclick = function () { editPersonModal(null); };
    $('#expBtn').onclick = exportJSON;
    $('#impBtn').onclick = function () { $('#impFile').click(); };
    $('#impFile').onchange = importJSON;
    $('#demoBtn').onclick = function () {
      if (!confirm('هتمسح كل السجلات المعلّمة «تجريبي». باقي؟')) return;
      ['people', 'tasks', 'leads'].forEach(function (k) {
        S[k] = S[k].filter(function (x) { return !x.demo; });
      });
      save(); toast(t('deleted')); renderAll();
    };
    $('#wipeBtn').onclick = function () {
      if (!confirm('هتمسح كل البيانات وترجع للنسخة الأولى؟')) return;
      localStorage.removeItem(KEY);
      S = seed(); save(); toast(t('deleted')); renderAll();
    };
  }

  function exportJSON() {
    var blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'tasleemly-office-' + todayISO() + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }
  function importJSON(e) {
    var f = e.target.files && e.target.files[0];
    if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      try {
        var obj = JSON.parse(String(r.result));
        S = normalize(obj);
        save(); toast(t('saved')); renderAll();
      } catch (err) { toast('ملف JSON غير صالح'); }
    };
    r.readAsText(f);
  }

  /* ---------------- task sheet, instructions, messaging ---------------- */
  function noteAuthor() {
    if (isOwner()) return t('you');
    var p = person(S.teamMemberId);
    return p ? p.name : t('roleTeam');
  }

  function openTaskSheet(id) {
    var x = task(id);
    if (!x) return;
    var late = x.status !== 'done' && x.due && x.due < todayISO();
    var canEdit = canEditTask(x);
    var notes = x.notes || [];
    var html = '<div class="sheet-head"><h3>' + esc(x.title) + '</h3>' +
      '<div class="chips">' +
      '<span class="chip s-' + x.status + '">' + esc(statusLabel(x.status)) + '</span>' +
      (x.demo ? '<span class="chip">' + esc(t('demoBadge')) + '</span>' : '') +
      (x.project ? '<span class="chip">' + esc(x.project) + '</span>' : '') +
      '<span class="chip">' + esc(deptName(x.deptId)) + '</span>' +
      '<span class="chip' + (late ? ' owner-flag' : '') + '">' + esc(fmtDate(x.due)) + '</span>' +
      (x.needsOwner ? '<span class="chip owner-flag">' + esc(t('ownerDecision')) + '</span>' : '') +
      '</div>' +
      '<div class="small"><b>' + esc(t('owner')) + ':</b> ' + esc(personName(x.ownerId)) + '</div>' +
      (x.output ? '<div class="small"><b>' + esc(t('output')) + ':</b> ' + esc(x.output) + '</div>' : '') +
      '</div>' +
      '<div class="row">' +
      (canEdit ? '<button class="primary tiny" id="sheetNext">' + esc(t('next')) + '</button>' +
        '<button class="ghost tiny" id="sheetHandoff">' + esc(t('handoff')) + '</button>' +
        '<button class="ghost tiny" id="sheetEdit">' + esc(t('edit')) + '</button>' : '') +
      '<button class="ghost tiny" id="sheetTalk" title="' + esc(t('talkHint')) + '">' + esc(t('talk')) + '</button>' +
      '</div>' +
      '<div style="margin-top:12px"><b class="small">' + esc(t('notes')) + '</b>' +
      (notes.length ? notes.map(function (n) {
        return '<div class="note"><b>' + esc(n.by) + '</b> <span>' + esc(fmtDate(n.at)) + '</span><p>' + esc(n.text) + '</p></div>';
      }).join('') : '<div class="empty">' + esc(t('noNotes')) + '</div>') +
      (canEdit ? '<div style="margin-top:6px"><textarea id="noteText" placeholder="' + esc(t('notePh')) + '"></textarea>' +
        '<div class="row" style="margin-top:6px"><button class="ghost tiny" id="noteAdd">' + esc(t('addNote')) + '</button></div>' +
        '<div class="localnote">' + esc(t('localOnly')) + '</div></div>' : '') +
      '</div>' + historyHTML(x);
    openDrawer(html);
    if ($('#sheetNext')) $('#sheetNext').onclick = function () { advanceTask(id); openTaskSheet(id); };
    if ($('#sheetHandoff')) $('#sheetHandoff').onclick = function () { openHandoff(id); };
    if ($('#sheetEdit')) $('#sheetEdit').onclick = function () { openTaskModal(id); };
    $('#sheetTalk').onclick = function () { openWhatsApp(taskMessage(x)); };
    if ($('#noteAdd')) $('#noteAdd').onclick = function () {
      var v = $('#noteText').value.trim();
      if (!v) { toast(t('notePh')); return; }
      x.notes = x.notes || [];
      x.notes.push({ at: todayISO(), by: noteAuthor(), text: v });
      save(); toast(t('saved')); openTaskSheet(id); renderOpenBar();
    };
  }

  function taskMessage(x) {
    if (!x) return '';
    var lines = ['بخصوص المهمة: ' + x.title];
    lines.push('القسم: ' + deptName(x.deptId) + ' — المسؤول: ' + personName(x.ownerId));
    lines.push('الحالة: ' + statusLabel(x.status) + ' — الموعد: ' + fmtDate(x.due));
    if (x.output) lines.push('المخرج المطلوب: ' + x.output);
    var last = (x.notes || []).slice(-1)[0];
    if (last) lines.push('آخر تعليمة: ' + last.text);
    lines.push('عايز أتابعها.');
    return lines.join('\n');
  }

  function personMessage(p) {
    if (!p) return '';
    var open = S.tasks.filter(function (x) { return x.ownerId === p.id && x.status !== 'done'; });
    var lines = ['بخصوص ' + p.name + (p.title ? ' (' + p.title + ')' : '') + ':'];
    if (open.length) {
      lines.push('المهام المفتوحة:');
      open.slice(0, 5).forEach(function (x) { lines.push('- ' + x.title + ' — ' + statusLabel(x.status) + ' — ' + fmtDate(x.due)); });
    } else {
      lines.push('مفيش مهام مفتوحة عليه دلوقتي.');
    }
    lines.push('عايز أتابع معاه.');
    return lines.join('\n');
  }

  function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text); return true; }
    } catch (e) {}
    try {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      document.execCommand('copy'); ta.remove();
      return true;
    } catch (e2) { return false; }
  }

  function openWhatsApp(text) {
    if (!text) return;
    var url = 'https://wa.me/201220173916?text=' + encodeURIComponent(text);
    var win = null;
    try { win = window.open(url, '_blank'); } catch (e) { win = null; }
    if (!win) { copyText(text); toast(t('copied')); }
  }

  var _sig = '';
  function officeSig() {
    return JSON.stringify({
      d: S.departments,
      p: S.people.map(function (p) { return [p.id, p.name, p.deptId, p.availability, p.title]; }),
      l: S.office.labels, f: S.office.floor, w: S.office.wall, n: S.tasks.length
    });
  }
  function refresh3D() {
    var sig = officeSig();
    if (sig !== _sig) { _sig = sig; Office3D.rebuild(); }
  }

  /* ---------------- boot ---------------- */
  function boot() {
    load();
    var forcedView = (/[?&]view=(2d|3d)/.exec(location.search) || [])[1];
    if (forcedView) S.view = forcedView;
    else if (!localStorage.getItem(KEY + ':view2dDefault')) {
      try { localStorage.setItem(KEY + ':view2dDefault', '1'); } catch (e) {}
      S.view = '2d';
    }
    if (S.role === 'client' && !S.clientProject) S.clientProject = projects()[0] || '';
    initShell();
    renderStoreBar();
    setTab(tabList()[0]);
    if (forcedView) setView(S.view);
    var rs = $('#roleSel');
    if (rs) rs.addEventListener('change', function () { localStorage.setItem(KEY + ':viewChosen', '1'); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
