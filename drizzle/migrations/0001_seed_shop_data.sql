insert into public.branches(slug,name,address,email,coming_soon,sort_order) values
('luxor','Luxor Branch','Karnak Street - In front of Four Seasons Hall','newscarab@newscarab-luxor.com',false,1),
('giza','Giza Branch',null,null,true,2),('aswan','Aswan Branch',null,null,true,3) on conflict (slug) do nothing;
insert into public.links(label,url,icon,sort_order) select * from (values ('Instagram','https://www.instagram.com/newscarab','instagram',1),('TikTok','https://vt.tiktok.com/ZSgt3kkrL/','tiktok',2),('Website','https://www.newscarab.com','website',3)) v(l,u,i,s) where not exists (select 1 from public.links x where x.icon=v.i);
insert into public.site_settings(key,value) values ('brand_title','"NEW SCARAB"'),('subtitle','"Luxury Egyptian Jewellery"'),('company_email','"Newscarabjewelery@newscarab.com"'),('company_email_label','"Company Email"'),('enabled_locales','["en","fr","pl","de","pt","es","it","ru","tr","nl","zh","ja","ar"]') on conflict (key) do nothing;
create temp table _t(locale text,luxor text,addr text,giza text,aswan text,website text,subtitle text,cemail text) on commit drop;
insert into _t values
('en','Luxor Branch','Karnak Street - In front of Four Seasons Hall','Giza Branch','Aswan Branch','Website','Luxury Egyptian Jewellery','Company Email'),
('fr','Boutique de Louxor','Rue de Karnak - Face à la salle Four Seasons','Boutique de Gizeh','Boutique d’Assouan','Site officiel','Joaillerie égyptienne de luxe','E-mail de la maison'),
('pl','Salon w Luksorze','Ulica Karnak - Naprzeciwko sali Four Seasons','Salon w Gizie','Salon w Asuanie','Strona internetowa','Luksusowa biżuteria egipska','E-mail firmowy'),
('de','Filiale Luxor','Karnak-Straße - Gegenüber der Four Seasons Hall','Filiale Gizeh','Filiale Assuan','Webseite','Luxuriöser ägyptischer Schmuck','Firmen-E-Mail'),
('pt','Loja de Luxor','Rua Karnak - Em frente ao salão Four Seasons','Loja de Gizé','Loja de Assuão','Site oficial','Joalharia egípcia de luxo','E-mail da empresa'),
('es','Tienda de Luxor','Calle Karnak - Frente al salón Four Seasons','Tienda de Guiza','Tienda de Asuán','Sitio web','Joyería egipcia de lujo','Correo de la empresa'),
('it','Boutique di Luxor','Via Karnak - Di fronte alla sala Four Seasons','Boutique di Giza','Boutique di Assuan','Sito web','Gioielleria egiziana di lusso','E-mail aziendale'),
('ru','Бутик в Луксоре','Улица Карнак - Напротив зала Four Seasons','Бутик в Гизе','Бутик в Асуане','Сайт','Роскошные египетские украшения','Почта компании'),
('tr','Luksor Mağazası','Karnak Caddesi - Four Seasons Salonu karşısı','Giza Mağazası','Asvan Mağazası','Web sitesi','Lüks Mısır Mücevherleri','Kurumsal e-posta'),
('nl','Winkel Luxor','Karnakstraat - Tegenover de Four Seasons-zaal','Winkel Gizeh','Winkel Aswan','Website','Luxe Egyptische sieraden','Bedrijfs-e-mail'),
('zh','卢克索门店','卡纳克街 - Four Seasons 大厅对面','吉萨门店','阿斯旺门店','官方网站','奢华埃及珠宝','公司邮箱'),
('ja','ルクソール店','カルナック通り - Four Seasons ホール向かい','ギザ店','アスワン店','公式サイト','ラグジュアリー・エジプシャン・ジュエリー','会社メール'),
('ar','فرع الأقصر','شارع الكرنك - أمام قاعة فور سيزونز','فرع الجيزة','فرع أسوان','الموقع الإلكتروني','مجوهرات مصرية فاخرة','البريد الإلكتروني للشركة');
insert into public.branch_translations(branch_id,locale,name,address) select b.id,t.locale,case b.slug when 'luxor' then t.luxor when 'giza' then t.giza else t.aswan end,case when b.slug='luxor' then t.addr end from _t t cross join public.branches b on conflict (branch_id,locale) do nothing;
insert into public.link_translations(link_id,locale,label) select l.id,t.locale,t.website from _t t join public.links l on l.icon='website' on conflict (link_id,locale) do nothing;
insert into public.site_settings_translations(key,locale,value) select 'subtitle',locale,subtitle from _t union all select 'company_email_label',locale,cemail from _t on conflict do nothing;
insert into public.staff(branch_id,department,name,title,email,phone,sort_order) select b.id,v.d::public.department,v.n,v.t,v.e,v.p,v.s from public.branches b cross join (values
('management','Mr. Medhat Basry',NULL::text,'medhat.manager@newscarab-luxor.com','01003546917',1),
('management','Mr. Ahmed Habashy',NULL,'ahmed.manager@newscarab-luxor.com','01201303801',2),
('management','Mr. Elia Ayad',NULL,'elia.manager@newscarab-luxor.com','01204298803',3),
('accounting','Malek Medhat','Accountant','malek.accountant@newscarab-luxor.com',NULL,1),
('accounting','Mostafa Kamal','Accountant','mostafa.accountant@newscarab-luxor.com',NULL,2),
('accounting','Hesham Sharara','Accountant',NULL,NULL,3),
('cashier','Ahmed Elsayem','Cashier','ahmed.cashair@newscarab-luxor.com',NULL,1),
('cashier','Nada Ahmed','Cashier','nada.cashair@newscarab-luxor.com',NULL,2),
('sales','Mohamed Turk','Sales','mohamedturk.salesman@newscarab-luxor.com',NULL,1),
('sales','Abdallah Atia','Sales','abdallah.salesman@newscarab-luxor.com',NULL,2),
('sales','Ibrahim Ahmed','Sales','ibrahim.salesman@newscarab-luxor.com',NULL,3),
('sales','Ramadan Abdelsalam','Sales','ramadan.salesman@newscarab-luxor.com',NULL,4),
('sales','Taib Farid','Sales','taib.salesman@newscarab-luxor.com',NULL,5),
('sales','Karam Ibrahim','Sales','karm.salesman@newscarab-luxor.com',NULL,6),
('sales','Mohamed Selem','Sales','selem.salesman@newscarab-luxor.com',NULL,7),
('sales','Mahmoud Mansour','Sales','mahmoud.salesman@newscarab-luxor.com',NULL,8),
('sales','Ashraf Ahmed','Sales','ashraf.salesman@newscarab-luxor.com',NULL,9),
('sales','Mona Ahmed','Sales','mona.sales@newscarab-luxor.com',NULL,10),
('sales','Azhar Reda','Sales','azhar.sales@newscarab-luxor.com',NULL,11),
('sales','Zenab Ahmed','Sales','zenab.sales@newscarab-luxor.com',NULL,12),
('sales','Aya Mahmoud','Sales','aya.sales@newscarab-luxor.com',NULL,13),
('delivery','Arafa Abdellatef','Delivery',NULL,NULL,1)
) v(d,n,t,e,p,s) where b.slug='luxor' and not exists (select 1 from public.staff x where x.name=v.n and x.department=v.d::public.department);
alter table public.staff add constraint staff_order_unique unique (branch_id, department, sort_order) deferrable initially deferred;