# New Scarab Jewellery — shop-owner guide

## English

### Before you begin

`[ADMIN URL]` means the complete administration address, ending in `/admin`. `[SITE ORIGIN]` means the website address without a page name. `[SUPPORT CONTACT]` will be supplied privately by the owner. These are placeholders, not working addresses or account details.

The website is not yet certified for publication. Domain, backup and published-site checks remain open. The first admin account has not been created. This guide describes future owner actions; it does not authorize setup, deletion or publication now.

Never share passwords, authenticator codes or a picture of the authenticator setup code. Screenshots listed here are placeholders only; no real screenshot or account details are included.

### 1. Open the administration page and sign in

Open `[ADMIN URL]` in your browser. Enter your own email and password received separately through a private handover, or the details you created yourself. Choose **Sign in**.

For the first owner only: configure a private owner setup key (at least 32 characters) through the secure secrets form first; without it setup is locked. When ready, open `[SITE ORIGIN]/admin/setup`, enter **Owner setup key**, your email and a password with at least 12 characters, then **Create admin account**. Never share the key in chat. This page closes permanently after the first account is created. Do not use it for additional accounts or recovery.

**[Screenshot placeholder: sign-in page, blank Email and Password fields and Sign in button.]**

### 2. Change your first password

At **Step 1 · Change your password**, follow the form, enter your current password and choose a different new password of at least 12 characters. Confirm it and choose **Update password**. The shop pages remain locked until this succeeds. Keep the password privately, not in this guide or a chat.

**[Screenshot placeholder: first password-change form with every password field empty.]**

### 3. Enable your authenticator

At **Step 2 · Enable your authenticator**, choose **Enable authenticator**. In an authenticator app on your phone, add an account and scan the code shown on your screen. Enter the six-digit code from the app and choose **Confirm**. Do not share or save the displayed setup code in a public place.

Sign out and sign back in to check you can use the authenticator. Future sign-ins require its current code. You are signed out after 30 minutes without activity; use **Sign out** when finished, especially on a shared device.

**[Screenshot placeholder: authenticator screen with QR/enrollment secret fully covered and code field empty.]**

### 4. Keep a second trusted administrator

In **Security → Admin accounts**, enter the other person's email in **New admin email**, enter **Your current password**, then **Send invitation**. They use their own email link, set their own password and enable their own authenticator.

A second administrator can keep managing the shop if you lose your phone; this does not reset your authenticator. **Remove access** needs your current password and cannot remove the last administrator. Contact `[SUPPORT CONTACT]` for lost-device recovery; never try to reopen setup.

**[Screenshot placeholder: Admin accounts invitation area with all fields and account identities blank.]**

### 5. Add, edit or hide an employee

1. Open **Staff** and select **Branch**.
2. To add a person, choose **+ Add** in the correct department and enter their full name.
3. Edit **Name**, **Title override**, **Email** or **Phone (01…)** and choose **Save**.
4. To hide a person without losing their record, choose **Deactivate**. Choose **Activate** to show them again.
5. Use **↑ / ↓** to change the order inside their department. There is no drag-and-drop control.

Copy approved names, emails and phone numbers exactly, even if a spelling looks unusual. To add a missing email, enter the real approved address and **Save**; the public email button becomes available. Do not invent an address. **Delete** is permanent and requires typing `DELETE`; hiding is usually safer.

After saving, allow about a minute and refresh the public page before assuming it did not change. During a connection problem, older details may appear.

**[Screenshot placeholder: Staff page with sample fields, department Add button, Save, Deactivate and order arrows; no private account details.]**

### 6. Change a branch address

Open **Branches**, find the branch, edit **address** and choose **Save**. Check the other fields before saving. **Set Coming Soon / Open branch** changes the opening status; **Deactivate / Activate** hides or restores the branch. A **New branch** begins as Coming Soon.

If the address should change in other languages, also open **Translations**, choose that branch and language, update the address and **Save [LANG]**.

**[Screenshot placeholder: Branches page showing the address field and Save button.]**

### 7. Update links and translated shop details

In **Links**, edit **Label** and **URL (https only)**, then **Save**. **Hide / Show** changes visibility. This page edits existing links; it has no button to add or reorder them.

In **Translations**, select **Item** and the language, edit the displayed text and **Save [LANG]**. A red dot means missing text; English will appear instead. **Languages shown to visitors** turns languages on or off; English stays on. This page changes selected shop details, not all screen wording. Ask `[SUPPORT CONTACT]` about adding a new language.

**[Screenshot placeholder: Translations item selector, a language tab, text fields and Save button.]**

### 8. Read and answer customer feedback

Open **Ratings**. Filter by **Branch**, **Rating**, **Status** or **Language**. Read the customer's message and move it between **new**, **read** and **resolved** when appropriate.

To reply, choose **Draft a reply**, check every word and edit it. Choose **Save draft** to keep working or **Approve** when ready. Then use **Copy**, **Open in email** or **Open in WhatsApp** if suitable contact details were left. You must finish sending in that other app: **Approve does not send a message**. If there is no contact, only copying is available. Suggested replies can be wrong; review them yourself.

**Export CSV** downloads all feedback matching the current filters, across pages. Clear the filters for a full ratings list. Save customer information privately; this file is not a complete website backup.

Automatic messages to the chosen employee are not enabled yet: a verified sending domain is still needed. Saving **Fallback recipient for ratings** does not turn delivery on.

**Purge data older than 12 months** permanently deletes all ratings older than 365 days after confirmation, not just filtered records. It is manual, not automatic. Do not use it without the owner's approval and a private export first.

**[Screenshot placeholder: Ratings filters and a sample message with no customer contact information.]**
**[Screenshot placeholder: reply draft with Approve and external-app buttons; no real message or address.]**

### 9. View QR statistics

Open **Visits** for **Today**, **7 days**, **30 days** and **From QR**, plus charts by day, branch, source and language. Daily totals use UTC, which may differ from your local midnight. These are recorded visits, not an exact count of unique people or every camera scan. A blocked connection can prevent a visit being counted.

**[Screenshot placeholder: Visits totals and daily chart, using clearly labelled sample numbers.]**

### 10. Download and print the QR code

Open **QR code**. Confirm **Site address** is the verified live website, not the preview address. Select **Page → Luxor branch** or **Home**. Check **Encodes:**, then choose **Download PNG** or **Download SVG**.

The code opens the shop or home page without fixing a language, so visitors get their own language. Only print final copies after the public address works. Use SVG for larger prints, keep the white border, and do not stretch or cover the code. Start around 3–4 cm square for a counter sign, enlarge for viewing farther away, and test the actual print on several phones before ordering copies. Keep the website address printed beside it as an alternative.

**[Screenshot placeholder: QR page with an obvious sample destination, Page selector and download buttons; no real code claimed to be final.]**

### 11. If something goes wrong

- **Password not accepted:** check the email and password privately. Choose **Forgot password?**, enter your email, then **Send reset email**. Check spam and use the latest link. Resetting a password does not remove the authenticator requirement.
- **Authenticator code rejected:** use the correct account in the app, turn on automatic phone time and try the next code. If the phone is lost, ask the second administrator to keep the shop running and contact `[SUPPORT CONTACT]`.
- **No reset or invitation email:** check the address and spam folder, then contact `[SUPPORT CONTACT]`. Real delivery remains an owner-only check.
- **Save fails or details look old:** check your connection, sign in again if needed, retry saving and wait about a minute before refreshing. Do not repeatedly delete/re-add records.
- **QR does not open:** check the live site address, white border, print size and glare; try another phone.
- **Need help:** send `[SUPPORT CONTACT]` the page name, time and error wording. Never send passwords, codes, enrollment pictures or customer exports.

For backups, ask the owner to check Cloud Backups and record the latest backup time privately. Restoring a backup can lose newer records and requires explicit approval. Do not use setup or a deletion button to solve a sign-in problem.

**[Screenshot placeholder: Forgot password? page with Email empty and Send reset email visible.]**

---

<div dir="rtl" lang="ar">

## دليل صاحب المتجر — العربية

### قبل البدء

الرمز <bdi dir="ltr">[ADMIN URL]</bdi> يعني العنوان الكامل لصفحة الإدارة، وينتهي بـ <bdi dir="ltr">/admin</bdi>. والرمز <bdi dir="ltr">[SITE ORIGIN]</bdi> يعني عنوان الموقع من دون اسم صفحة. أما <bdi dir="ltr">[SUPPORT CONTACT]</bdi> فهي جهة الدعم التي سيحددها صاحب المشروع بشكل خاص. هذه رموز توضيحية وليست عناوين فعلية أو بيانات دخول.

الموقع لم يحصل بعد على الاعتماد النهائي للنشر. ما زالت فحوص النطاق والنسخ الاحتياطي والموقع المنشور مفتوحة، ولم يُنشأ حساب المدير الأول. يشرح هذا الدليل ما سيقوم به صاحب المتجر لاحقًا؛ ولا يعني السماح بإنشاء الحساب أو حذف البيانات أو نشر الموقع الآن.

لا تشارك كلمة المرور أو رموز تطبيق المصادقة أو صورة رمز إعداد المصادقة. أماكن الصور المذكورة أدناه مخصصة لإضافة صور آمنة لاحقًا؛ لا توجد هنا صور فعلية أو بيانات حسابات.

### ١. فتح صفحة الإدارة وتسجيل الدخول

افتح <bdi dir="ltr">[ADMIN URL]</bdi> في المتصفح. أدخل بريدك وكلمة المرور اللذين تسلمتهما بشكل منفصل وآمن، أو بيانات الحساب التي أنشأتها بنفسك. اضغط **Sign in** «تسجيل الدخول».

لصاحب الحساب الأول فقط: احفظ مفتاح إعداد خاصًا لا يقل عن ٣٢ حرفًا عبر نموذج الأسرار الآمن أولًا؛ بدونه تبقى صفحة الإعداد مقفلة. عندما تكون مستعدًا، افتح <bdi dir="ltr">[SITE ORIGIN]/admin/setup</bdi>، وأدخل **Owner setup key** «مفتاح إعداد المالك»، وبريدك وكلمة مرور لا تقل عن ١٢ حرفًا أو رمزًا، ثم اضغط **Create admin account** «إنشاء حساب مدير». لا ترسل المفتاح في المحادثة. تُغلق صفحة الإعداد نهائيًا بعد إنشاء الحساب الأول. لا تستخدمها لإضافة مدير آخر أو لاستعادة الدخول.

**[مكان صورة: صفحة تسجيل الدخول، مع حقلي البريد وكلمة المرور فارغين وزر Sign in ظاهر.]**

### ٢. تغيير كلمة المرور الأولى

عند ظهور **Step 1 · Change your password** «الخطوة الأولى: تغيير كلمة المرور»، اتبع النموذج وأدخل كلمة المرور الحالية، ثم اختر كلمة مرور جديدة مختلفة لا تقل عن ١٢ حرفًا أو رمزًا. أكدها واضغط **Update password** «تحديث كلمة المرور». تظل بيانات الإدارة محمية حتى تنجح هذه الخطوة. احفظ كلمة المرور بشكل خاص، وليس في هذا الدليل أو المحادثة.

**[مكان صورة: نموذج تغيير كلمة المرور الأولى، وجميع حقول كلمات المرور فارغة.]**

### ٣. تفعيل تطبيق المصادقة

عند ظهور **Step 2 · Enable your authenticator** «الخطوة الثانية: تفعيل تطبيق المصادقة»، اضغط **Enable authenticator**. افتح تطبيق المصادقة على هاتفك، وأضف حسابًا، ثم امسح رمز الإعداد الظاهر على شاشتك. أدخل الرمز المكون من ستة أرقام من التطبيق واضغط **Confirm** «تأكيد». لا تشارك رمز الإعداد ولا تحفظ صورته في مكان عام.

سجّل الخروج ثم ادخل مرة أخرى للتأكد من قدرتك على استخدام التطبيق. ستحتاج إلى رمزه الحالي عند تسجيل الدخول لاحقًا. يُسجَّل خروجك تلقائيًا بعد ٣٠ دقيقة من عدم النشاط؛ استخدم **Sign out** عند الانتهاء، خصوصًا على جهاز مشترك.

**[مكان صورة: شاشة المصادقة، مع تغطية رمز الإعداد وأي مفتاح سري بالكامل وترك حقل الرمز فارغًا.]**

### ٤. الاحتفاظ بمدير ثانٍ موثوق

افتح **Security → Admin accounts** «الأمان ← حسابات المديرين». أدخل بريد الشخص الآخر في **New admin email**، وأدخل كلمة مرورك الحالية في **Your current password**، ثم اضغط **Send invitation** «إرسال دعوة». يستخدم الشخص رابط دعوته الخاص، ويختار كلمة مروره، ويفعّل تطبيق المصادقة على جهازه.

يساعد المدير الثاني في استمرار إدارة المتجر إذا فقدت هاتفك، لكنه لا يعيد ضبط مصادقة حسابك. يتطلب **Remove access** «إزالة صلاحية الإدارة» كلمة مرورك الحالية، ولا يمكن إزالة آخر مدير. لاستعادة حساب فقد جهاز المصادقة، تواصل مع <bdi dir="ltr">[SUPPORT CONTACT]</bdi>؛ لا تحاول إعادة فتح صفحة الإعداد.

**[مكان صورة: قسم دعوة المديرين، مع جميع الحقول وهويات الحسابات فارغة أو مخفية.]**

### ٥. إضافة موظف أو تعديل بياناته أو إخفاؤه

١. افتح **Staff** «الموظفون»، وحدد الفرع من **Branch**.

٢. لإضافة موظف، اضغط **+ Add** في القسم الصحيح وأدخل اسمه الكامل.

٣. عدّل **Name** «الاسم»، أو **Title override** «المسمى المخصص»، أو **Email** «البريد»، أو **Phone (01…)** «الهاتف»، ثم اضغط **Save** «حفظ».

٤. لإخفاء الموظف من دون حذف سجله، اضغط **Deactivate**. ولإظهاره مجددًا اضغط **Activate**.

٥. استخدم سهمي **↑ / ↓** لتغيير ترتيب الموظفين داخل القسم نفسه. لا توجد أداة سحب وإفلات.

انسخ الأسماء والبريد والأرقام المعتمدة كما هي، حتى لو بدت الكتابة غير مألوفة. لإضافة بريد مفقود، أدخل العنوان الحقيقي المعتمد ثم اضغط **Save**؛ يصبح زر البريد متاحًا في الصفحة العامة. لا تخترع عنوانًا. الحذف باستخدام **Delete** نهائي ويتطلب كتابة <bdi dir="ltr">DELETE</bdi>؛ الإخفاء عادةً أكثر أمانًا.

بعد الحفظ، انتظر نحو دقيقة وحدّث الصفحة العامة قبل افتراض أن التعديل لم يُحفظ. قد تظهر بيانات أقدم عند وجود مشكلة في الاتصال.

**[مكان صورة: صفحة الموظفين، مع حقول توضيحية وزر الإضافة والحفظ والإخفاء وسهمي الترتيب، من دون بيانات حسابات خاصة.]**

### ٦. تغيير عنوان فرع

افتح **Branches** «الفروع»، وابحث عن الفرع، وعدّل **address** «العنوان»، ثم اضغط **Save**. راجع الحقول الأخرى قبل الحفظ. يغيّر **Set Coming Soon / Open branch** حالة الافتتاح، بينما يخفي **Deactivate / Activate** الفرع أو يعيده للظهور. يبدأ الفرع المضاف عبر **New branch** بحالة «قريبًا».

إذا كان العنوان يحتاج إلى تعديل بلغات أخرى، افتح **Translations**، واختر الفرع واللغة، وعدّل العنوان، ثم اضغط **Save [LANG]**.

**[مكان صورة: صفحة الفروع، مع حقل العنوان وزر الحفظ ظاهرين.]**

### ٧. تعديل الروابط وترجمة بيانات المتجر

في **Links** «الروابط»، عدّل **Label** «اسم الرابط» و**URL (https only)** «العنوان الآمن»، ثم اضغط **Save**. استخدم **Hide / Show** للإخفاء أو الإظهار. تعدّل هذه الصفحة الروابط الموجودة؛ ولا تتضمن زرًا لإضافة الروابط أو إعادة ترتيبها.

في **Translations** «الترجمات»، اختر **Item** «العنصر» واللغة، وعدّل النص المعروض، ثم اضغط **Save [LANG]**. تعني النقطة الحمراء أن الترجمة مفقودة وسيظهر النص الإنجليزي بدلًا منها. يتيح **Languages shown to visitors** إظهار اللغات أو إخفاءها، وتبقى الإنجليزية مفعّلة. تعدّل هذه الصفحة بعض بيانات المتجر، وليست كل كلمات الواجهة. اطلب من <bdi dir="ltr">[SUPPORT CONTACT]</bdi> المساعدة لإضافة لغة جديدة.

**[مكان صورة: اختيار عنصر للترجمة وتبويب لغة وحقول النص وزر الحفظ.]**

### ٨. قراءة ملاحظات العملاء والرد عليها

افتح **Ratings** «التقييمات». يمكنك التصفية حسب **Branch** «الفرع»، و**Rating** «التقييم»، و**Status** «الحالة»، و**Language** «اللغة». اقرأ الرسالة وغيّر حالتها إلى **new** «جديدة»، أو **read** «مقروءة»، أو **resolved** «تمت المعالجة»، بحسب الموقف.

للرد، اضغط **Draft a reply** «إعداد مسودة رد»، وراجع كل كلمة وعدّل النص. اختر **Save draft** لحفظ المسودة أو **Approve** لاعتمادها. بعد ذلك استخدم **Copy** «نسخ»، أو **Open in email** «فتح في البريد»، أو **Open in WhatsApp**، إذا ترك العميل وسيلة اتصال مناسبة. يجب إكمال الإرسال في التطبيق الآخر: **الاعتماد لا يرسل الرسالة**. إذا لم يترك العميل وسيلة اتصال، يتاح النسخ فقط. قد يخطئ الرد المقترح؛ راجعه بنفسك قبل الاعتماد.

يُنزّل **Export CSV** جميع التقييمات المطابقة للفلاتر الحالية عبر الصفحات. امسح الفلاتر للحصول على قائمة التقييمات كاملة. احفظ بيانات العملاء بشكل خاص؛ هذا الملف ليس نسخة احتياطية كاملة للموقع.

الرسائل التلقائية إلى الموظف المختار غير مفعّلة حتى الآن، وتحتاج إلى توثيق نطاق إرسال البريد. حفظ **Fallback recipient for ratings** لا يفعّل إرسال الرسائل.

يحذف **Purge data older than 12 months** نهائيًا، بعد التأكيد، جميع التقييمات الأقدم من ٣٦٥ يومًا، وليس النتائج المصفّاة فقط. الحذف يدوي وليس تلقائيًا. لا تستخدمه قبل موافقة صاحب المتجر وحفظ نسخة خاصة من التقييمات.

**[مكان صورة: فلاتر التقييمات ورسالة توضيحية من دون معلومات اتصال عميل.]**

**[مكان صورة: مسودة رد وزر الاعتماد وأزرار التطبيقات الخارجية، من دون رسالة أو عنوان حقيقي.]**

### ٩. متابعة إحصاءات الزيارات ورمز QR

افتح **Visits** «الزيارات» لرؤية **Today** «اليوم»، و**7 days** «٧ أيام»، و**30 days** «٣٠ يومًا»، و**From QR** «من رمز QR»، بالإضافة إلى رسوم حسب اليوم والفرع والمصدر واللغة. تعتمد الأيام على التوقيت العالمي UTC، وقد يختلف بدء اليوم عن توقيتك المحلي. الأرقام تمثل زيارات مسجّلة، وليست عددًا دقيقًا للأشخاص المختلفين أو كل عملية مسح بالكاميرا. قد تمنع مشكلة الاتصال تسجيل بعض الزيارات.

**[مكان صورة: إجماليات الزيارات والرسم اليومي، بأرقام موضّح أنها أمثلة فقط.]**

### ١٠. تنزيل رمز QR وطباعته

افتح **QR code**. تأكد أن **Site address** هو عنوان الموقع المنشور والمعتمد، وليس عنوان المعاينة. اختر من **Page** إما **Luxor branch** «فرع الأقصر» أو **Home** «الرئيسية». راجع العنوان بجوار **Encodes:**، ثم اضغط **Download PNG** أو **Download SVG**.

يفتح الرمز صفحة الفرع أو الرئيسية من دون تثبيت لغة معينة، ليظهر الموقع بلغة الزائر. لا تطبع النسخ النهائية قبل التأكد من عمل العنوان العام. استخدم SVG للطباعة الكبيرة، واحتفظ بالإطار الأبيض، ولا تمدد الرمز أو تغطِّ أجزاءً منه. ابدأ بحجم نحو ٣–٤ سم مربعًا للعرض القريب على المنضدة، وكبّره إذا كان سيُقرأ من مسافة أبعد. جرّب النسخة المطبوعة بالحجم الفعلي على عدة هواتف قبل طلب الكمية. اطبع عنوان الموقع بجواره كخيار بديل.

**[مكان صورة: صفحة QR بعنوان تجريبي واضح واختيار الصفحة وزري التنزيل، من دون اعتبار الرمز نموذجًا نهائيًا للطباعة.]**

### ١١. ماذا تفعل عند حدوث مشكلة؟

- **كلمة المرور لا تعمل:** راجع البريد وكلمة المرور بشكل خاص. اضغط **Forgot password?**، وأدخل بريدك، ثم **Send reset email**. افحص البريد غير المرغوب فيه واستخدم أحدث رابط. إعادة ضبط كلمة المرور لا تلغي شرط تطبيق المصادقة.
- **رمز المصادقة مرفوض:** اختر الحساب الصحيح في التطبيق، وفعّل ضبط الوقت تلقائيًا على الهاتف، ثم جرّب الرمز التالي. إذا فقدت الهاتف، اطلب من المدير الثاني متابعة إدارة المتجر وتواصل مع <bdi dir="ltr">[SUPPORT CONTACT]</bdi>.
- **لم تصل رسالة الاستعادة أو الدعوة:** راجع العنوان ومجلد البريد غير المرغوب فيه، ثم تواصل مع <bdi dir="ltr">[SUPPORT CONTACT]</bdi>. يبقى التحقق من التسليم الفعلي مهمة لصاحب الحساب.
- **الحفظ يفشل أو البيانات تبدو قديمة:** افحص الاتصال، وسجّل الدخول مجددًا عند الحاجة، وأعد الحفظ، ثم انتظر نحو دقيقة وحدّث الصفحة. لا تحذف السجلات وتعيد إضافتها مرارًا.
- **رمز QR لا يفتح الموقع:** راجع العنوان المنشور والإطار الأبيض وحجم الطباعة والانعكاس، وجرّب هاتفًا آخر.
- **تحتاج إلى مساعدة:** أرسل إلى <bdi dir="ltr">[SUPPORT CONTACT]</bdi> اسم الصفحة ووقت المشكلة ونص الخطأ فقط. لا ترسل كلمات المرور أو الرموز أو صور إعداد المصادقة أو ملفات بيانات العملاء.

للنسخ الاحتياطي، اطلب من صاحب المشروع مراجعة النسخ في Lovable Cloud وتسجيل وقت أحدث نسخة بشكل خاص. قد تؤدي استعادة نسخة إلى فقدان سجلات أحدث، وتتطلب موافقة صريحة. لا تستخدم صفحة الإعداد أو زر الحذف لحل مشكلة تسجيل الدخول.

**[مكان صورة: صفحة استعادة كلمة المرور، مع حقل البريد فارغًا وزر Send reset email ظاهرًا.]**

</div>
