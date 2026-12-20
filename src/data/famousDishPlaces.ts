import type { FamousFoodPlace } from '../types/app';
import type { SiteLocaleKey } from './siteLocaleTypes';

export const FAMOUS_DISH_PLACES: Record<
  'eg' | 'sa' | 'en' | 'zh' | 'fr',
  Record<string, FamousFoodPlace[]>
> = {
  eg: {
    koshary: [
      {
        name: 'كشري أبو طارق',
        city: 'وسط البلد · القاهرة',
        note: 'أشهر مطعم كشري في مصر من أكتر من ٧٠ سنة وطعمه أصلي بالصلصة والدقة.',
      },
      {
        name: 'كشري التحرير',
        city: 'فروع القاهرة والجيزة والإسكندرية',
        note: 'سريع ومنظم ومحبوب عند كل العيلات بخلطة البصل المقرمش المميزة.',
      },
      {
        name: 'كشري سيد حنفي',
        city: 'مصر الجديدة · القاهرة',
        note: 'مشهور بطبقات الكشري المتوازنة والحمص الطري والدقة الخفيفة.',
      },
    ],
    molokhia: [
      {
        name: 'صبحي كابر',
        city: 'روض الفرج · القاهرة',
        note: 'مشهور جداً بطشة الملوخية البلدي اللي بتتعمل قدّام الضيوف بريحة تجنن.',
      },
      {
        name: 'البرنس',
        city: 'إمبابة · الجيزة',
        note: 'طاجن الملوخية الخضراء مع الأرز بالشعرية من أشهر أطباق المكان.',
      },
      {
        name: 'أبو شقرة',
        city: 'المهندسين ووسط البلد',
        note: 'ملوخية مصرية بيتي متظبطة مع المشويات والأكل الشرقي الحلال.',
      },
    ],
    foul: [
      {
        name: 'مطعم جاد',
        city: 'وسط البلد وفروع المحافظات',
        note: 'وجبة فول مدمس بالليمون والطحينة ساخنة من بدري الصبح.',
      },
      {
        name: 'فلفلة',
        city: 'وسط البلد · القاهرة',
        note: 'مكان مصري عريق بيقدم الفول بالزيت والكمون والسلطات الشعبية.',
      },
      {
        name: 'مطعم التابعي الدمياطي',
        city: 'وسط البلد والدقي',
        note: 'من أقدم مطاعم الفول في القاهرة بطعمه الكلاسيكي الأصيل.',
      },
    ],
    feteer: [
      {
        name: 'فطير الحسين',
        city: 'حي الحسين · القاهرة التاريخية',
        note: 'فطير مشلتت سخن من الفرن الحجري بالعسل الأسود والطحينة والقشطة.',
      },
      {
        name: 'فطاطري الفلاح',
        city: 'الإسكندرية والساحل',
        note: 'طبقات مورقة بالسمنة البلدي محبوبة في رحلات العيلة.',
      },
      {
        name: 'أم حسن / فطير قرية المنوفية',
        city: 'القاهرة والجيزة',
        note: 'أجواء ريفية دافية مع فطير مشلتت وجبنة قديمة وعسل نحل.',
      },
    ],
    taameya: [
      {
        name: 'فلفلة',
        city: 'وسط البلد · القاهرة',
        note: 'أقراص طعمية خضراء مقرمشة بالسمسم والكزبرة من أشهر علامات القاهرة.',
      },
      {
        name: 'زوبة (Zooba)',
        city: 'الزمالك والمعادي والقاهرة الجديدة',
        note: 'طعمية مصرية طازة بنكهات مبتكرة وعيش بلدي مخبوز يومياً.',
      },
      {
        name: 'الرفاعي',
        city: 'وسط البلد · القاهرة',
        note: 'ساندوتشات طعمية سخنة مع السلطة والطحينة على الفطار الصبح.',
      },
    ],
    omali: [
      {
        name: 'المالكي',
        city: 'الحسين وفروع القاهرة',
        note: 'من أقدم محلات الحلويات المصرية؛ طاجن أم علي بالمكسرات والقشطة يجنن.',
      },
      {
        name: 'العبد',
        city: 'وسط البلد ومدينة نصر',
        note: 'أم علي كريمية دافية بجودة عالية محبوبة في ليالي الشتاء.',
      },
      {
        name: 'تسيباس / إيتوال',
        city: 'فروع القاهرة والإسكندرية',
        note: 'طاجن أم علي بالباف باستري المقرمش والمكسرات المحمصة.',
      },
    ],
    hamam: [
      {
        name: 'فرحات للحمام المشوي والمحشي',
        city: 'الحسين والأزهر · القاهرة',
        note: 'أشهر وجهة للحمام المحشي بالفريك الذهبي والأرز المتبل في القاهرة القديمة.',
      },
      {
        name: 'صبحي كابر',
        city: 'روض الفرج · القاهرة',
        note: 'حمام محشي محمّر في السمنة البلدي بقرمشة وريحة فاخرة.',
      },
      {
        name: 'الحاتي (وسط البلد)',
        city: 'وسط البلد · القاهرة',
        note: 'مطعم تراثي عريق معروف بطبق الحمام المحشي بالفريك للعزومات.',
      },
    ],
    mahshi: [
      {
        name: 'صبحي كابر',
        city: 'روض الفرج · القاهرة',
        note: 'تشكيلة محشي ورق عنب وكوسة وفلفل وباذنجان بطعم البيت المصري الأصيل.',
      },
      {
        name: 'أبو شقرة',
        city: 'القاهرة والجيزة',
        note: 'ورق عنب ومحاشي سخنة متظبطة بالخضرة والنعناع والبهارات.',
      },
      {
        name: 'مطعم دهب / بيت الأكل المصري',
        city: 'القاهرة الجديدة والزمالك',
        note: 'صواني محشي عائلية متقنة ومناسبة لجمعات الجمعة والعزومات.',
      },
    ],
    tarb: [
      {
        name: 'قصر الكبابجي',
        city: 'التجمع الخامس والقاهرة',
        note: 'طرب حلال مشوي على الفحم بنكهة متوازنة وقرمشة لذيذة.',
      },
      {
        name: 'الدهان',
        city: 'الحسين والرحاب ومصر الجديدة',
        note: 'خبرة عقود في المشويات الحلال والطرب السخن مع الطحينة.',
      },
      {
        name: 'المنوفي الكبابجي',
        city: 'فروع الجيزة والقاهرة',
        note: 'أشهر أسياخ الطرب والكفتة المشوية على الفحم مع العيش البلدي.',
      },
    ],
  },
  sa: {
    koshary: [
      {
        name: 'كشري أبو طارق',
        city: 'وسط البلد · القاهرة',
        note: 'أشهر مطعم كشري في مصر من أكثر من ٧٠ سنة وطعمه أصلي بالصلصة والدقة.',
      },
      {
        name: 'كشري التحرير',
        city: 'فروع القاهرة والجيزة والإسكندرية',
        note: 'سريع ومرتب ومحبوب عند العوائل بخلطة البصل المقرمش المميزة.',
      },
      {
        name: 'كشري سيد حنفي',
        city: 'مصر الجديدة · القاهرة',
        note: 'مشهور بطبقات الكشري المتوازنة والحمص الطري والدقة الخفيفة.',
      },
    ],
    molokhia: [
      {
        name: 'صبحي كابر',
        city: 'روض الفرج · القاهرة',
        note: 'مشهور مرّة بطشة الملوخية اللي تنعمل قدّام الضيوف وريحتها تجنن.',
      },
      {
        name: 'البرنس',
        city: 'إمبابة · الجيزة',
        note: 'طاجن الملوخية الخضراء مع الأرز بالشعرية من أشهر أطباق المكان.',
      },
      {
        name: 'أبو شقرة',
        city: 'المهندسين ووسط البلد',
        note: 'ملوخية مصرية بيتي متقنة مع المشويات والأكل الشرقي الحلال.',
      },
    ],
    foul: [
      {
        name: 'مطعم جاد',
        city: 'وسط البلد وفروع المحافظات',
        note: 'وجبة فول مدمس بالليمون والطحينة ساخنة من بدري الصباح.',
      },
      {
        name: 'فلفلة',
        city: 'وسط البلد · القاهرة',
        note: 'مكان مصري عريق يقدم الفول بالزيت والكمون والسلطات الشعبية.',
      },
      {
        name: 'مطعم التابعي الدمياطي',
        city: 'وسط البلد والدقي',
        note: 'من أقدم مطاعم الفول في القاهرة بطعمه الكلاسيكي الأصيل.',
      },
    ],
    feteer: [
      {
        name: 'فطير الحسين',
        city: 'حي الحسين · القاهرة التاريخية',
        note: 'فطير مشلتت حار من الفرن الحجري بالعسل الأسود والطحينة والقشطة.',
      },
      {
        name: 'فطاطري الفلاح',
        city: 'الإسكندرية والساحل',
        note: 'طبقات مورّقة بالسمنة البلدي محبوبة برحلات العائلة.',
      },
      {
        name: 'فطير قرية المنوفية',
        city: 'القاهرة والجيزة',
        note: 'أجواء ريفية دافئة مع فطير مشلتت وجبنة قديمة وعسل نحل.',
      },
    ],
    taameya: [
      {
        name: 'فلفلة',
        city: 'وسط البلد · القاهرة',
        note: 'أقراص طعمية خضراء مقرمشة بالسمسم والكزبرة من أشهر علامات القاهرة.',
      },
      {
        name: 'زوبة (Zooba)',
        city: 'الزمالك والمعادي والقاهرة الجديدة',
        note: 'طعمية مصرية طازجة بنكهات مبتكرة وخبز بلدي مخبوز يومياً.',
      },
      {
        name: 'الرفاعي',
        city: 'وسط البلد · القاهرة',
        note: 'ساندوتشات طعمية ساخنة مع السلطة والطحينة على الفطور.',
      },
    ],
    omali: [
      {
        name: 'المالكي',
        city: 'الحسين وفروع القاهرة',
        note: 'من أقدم محلات الحلويات المصرية؛ طاجن أم علي بالمكسرات والقشطة يجنن.',
      },
      {
        name: 'العبد',
        city: 'وسط البلد ومدينة نصر',
        note: 'أم علي كريمية دافئة بجودة عالية محبوبة بليالي الشتاء.',
      },
      {
        name: 'إيتوال',
        city: 'فروع القاهرة والإسكندرية',
        note: 'طاجن أم علي بالباف باستري المقرمش والمكسرات المحمّصة.',
      },
    ],
    hamam: [
      {
        name: 'فرحات للحمام المحشي',
        city: 'الحسين والأزهر · القاهرة',
        note: 'أشهر وجهة للحمام المحشي بالفريك الذهبي والأرز المتبّل بالقاهرة القديمة.',
      },
      {
        name: 'صبحي كابر',
        city: 'روض الفرج · القاهرة',
        note: 'حمام محشي محمّر بالسمنة البلدي بقرمشة وريحة فاخرة.',
      },
      {
        name: 'الحاتي (وسط البلد)',
        city: 'وسط البلد · القاهرة',
        note: 'مطعم تراثي عريق معروف بطبق الحمام المحشي بالفريك للعزائم.',
      },
    ],
    mahshi: [
      {
        name: 'صبحي كابر',
        city: 'روض الفرج · القاهرة',
        note: 'تشكيلة محشي ورق عنب وكوسة وفلفل وباذنجان بطعم البيت المصري الأصيل.',
      },
      {
        name: 'أبو شقرة',
        city: 'القاهرة والجيزة',
        note: 'ورق عنب ومحاشي ساخنة متقنة بالخضرة والنعناع والبهارات.',
      },
      {
        name: 'بيت الأكل المصري',
        city: 'القاهرة الجديدة والزمالك',
        note: 'صواني محشي عائلية متقنة ومناسبة لجمعات الجمعة والعزائم.',
      },
    ],
    tarb: [
      {
        name: 'قصر الكبابجي',
        city: 'التجمع الخامس والقاهرة',
        note: 'طرب حلال مشوي على الفحم بنكهة متوازنة وقرمشة لذيذة.',
      },
      {
        name: 'الدهان',
        city: 'الحسين والرحاب ومصر الجديدة',
        note: 'خبرة عقود بالمشويات الحلال والطرب الساخن مع الطحينة.',
      },
      {
        name: 'المنوفي الكبابجي',
        city: 'فروع الجيزة والقاهرة',
        note: 'أشهر أسياخ الطرب والكفتة المشوية على الفحم مع الخبز الطازج.',
      },
    ],
  },
  en: {
    koshary: [
      { name: 'Koshary Abou Tarek', city: 'Downtown Cairo', note: 'Cairo’s legendary 70-year-old landmark serving classic layered Koshary with tangy dakkah.' },
      { name: 'Koshary El Tahrir', city: 'Cairo, Giza & Alexandria', note: 'Fast, family-friendly favorite known for crisp golden onions and balanced spice.' },
      { name: 'Sayed Hanafy', city: 'Heliopolis, Cairo', note: 'Beloved for generous chickpeas, fluffy vermicelli rice, and bright tomato sauce.' },
    ],
    molokhia: [
      { name: 'Sobhy Kaber', city: 'Rod El-Farag, Cairo', note: 'Famous for its dramatic tableside sizzling garlic-coriander tasha over emerald molokhia.' },
      { name: 'El Prince', city: 'Imbaba, Giza', note: 'Traditional bubbling green molokhia paired with aromatic Egyptian rice.' },
      { name: 'Abou Shakra', city: 'Mohandessin & Downtown', note: 'Classic home-style molokhia served alongside halal grilled specialties.' },
    ],
    foul: [
      { name: 'Gad Restaurant', city: 'Downtown & Nationwide', note: 'Steaming morning foul medames dressed with lemon, cumin, and creamy tahini.' },
      { name: 'Felfela', city: 'Downtown Cairo', note: 'Historic Egyptian spot serving comforting breakfast fava bean plates and fresh salads.' },
      { name: 'El Tabei El Domiaty', city: 'Downtown & Dokki', note: 'One of Cairo’s oldest beloved foul kitchens with timeless flavor.' },
    ],
    feteer: [
      { name: 'Feteer El Hussein', city: 'El-Hussein, Historic Cairo', note: 'Wood-oven flaky layered feteer served hot with dark molasses, tahini, and cream.' },
      { name: 'Fetatry El Fallah', city: 'Alexandria & North Coast', note: 'Crispy golden buttered pastry layers cherished on family seaside trips.' },
      { name: 'Monoufeya Countryside Kitchen', city: 'Cairo & Giza', note: 'Rustic village-style feteer paired with white cheese and raw honey.' },
    ],
    taameya: [
      { name: 'Felfela', city: 'Downtown Cairo', note: 'Herb-green sesame-crusted taameya patties that define classic Cairo mornings.' },
      { name: 'Zooba', city: 'Zamalek, Maadi & New Cairo', note: 'Modern Egyptian kitchen frying crisp fava-bean taameya with fresh flatbread.' },
      { name: 'El Refaey', city: 'Downtown Cairo', note: 'Beloved neighborhood stop for piping-hot taameya wraps with tahini salad.' },
    ],
    omali: [
      { name: 'El Malky', city: 'El-Hussein & Cairo', note: 'Iconic historic dessert shop famous for nutty, cream-topped baked Om Ali.' },
      { name: 'El Abd', city: 'Downtown & Nasr City', note: 'Rich, comforting baked bread pudding topped with toasted nuts.' },
      { name: 'Etoile', city: 'Cairo & Alexandria', note: 'Golden flaky puff-pastry Om Ali ideal for cozy winter evenings.' },
    ],
    hamam: [
      { name: 'Farahat', city: 'El-Hussein & Al-Azhar, Cairo', note: 'Old Cairo’s most celebrated spot for golden roasted pigeon stuffed with smoky freekeh.' },
      { name: 'Sobhy Kaber', city: 'Rod El-Farag, Cairo', note: 'Festive hamam mahshi crisped in clarified butter with rich spices.' },
      { name: 'El Hati', city: 'Downtown Cairo', note: 'Heritage restaurant known for ceremonial freekeh-stuffed pigeon platters.' },
    ],
    mahshi: [
      { name: 'Sobhy Kaber', city: 'Rod El-Farag, Cairo', note: 'Home-style platters of grape leaves, zucchini, eggplant, and peppers simmered in herb broth.' },
      { name: 'Abou Shakra', city: 'Cairo & Giza', note: 'Fragrant rice-stuffed vegetables seasoned with fresh dill, mint, and tomato.' },
      { name: 'Beit El Akl El Masry', city: 'New Cairo & Zamalek', note: 'Family-sized traditional mahshi trays perfect for weekend gatherings.' },
    ],
    tarb: [
      { name: 'Kasr El Kababgy', city: 'New Cairo', note: 'Charcoal-grilled halal tarb skewers crisp on the outside and juicy inside.' },
      { name: 'El Dahan', city: 'El-Hussein, Rehab & Heliopolis', note: 'Decades of halal grill heritage serving sizzling tarb with lemon tahini.' },
      { name: 'El Menofy El Kababgy', city: 'Giza & Cairo', note: 'Classic Egyptian street-grill skewers served hot with warm pita and grilled tomatoes.' },
    ],
  },
  zh: {
    koshary: [
      { name: '阿布塔里克库沙里 (Abou Tarek)', city: '开罗市中心', note: '拥有70多年历史的开罗老字号，番茄蒜汁和脆洋葱最地道。' },
      { name: '解放广场库沙里 (El Tahrir)', city: '开罗、吉萨与亚历山大', note: '出餐快且干净卫生，深受埃及家庭喜爱的连锁名店。' },
      { name: '赛义德哈纳菲 (Sayed Hanafy)', city: '开罗赫利奥波利斯', note: '层次丰富，鹰嘴豆软糯，调味清爽平衡。' },
    ],
    molokhia: [
      { name: '索布希卡贝尔 (Sobhy Kaber)', city: '开罗罗德法拉格', note: '以现场浇滚烫蒜香热油“滋啦”表演的绿菜汤闻名全城。' },
      { name: '王子餐厅 (El Prince)', city: '吉萨因巴巴', note: '浓稠翠绿的传统热汤配埃及香米，人气常年爆满。' },
      { name: '阿布沙克拉 (Abou Shakra)', city: '开罗穆汉迪辛与市中心', note: '经典家常风味莫洛希亚，搭配清真炭烤拼盘绝佳。' },
    ],
    foul: [
      { name: '加德餐厅 (Gad)', city: '开罗市中心及全国分店', note: '清晨现煮柠檬孜然芝麻酱焖蚕豆，香气扑鼻。' },
      { name: '费尔费拉 (Felfela)', city: '开罗市中心', note: '极具复古氛围的埃及经典早餐名店。' },
      { name: '塔贝餐厅 (El Tabei El Domiaty)', city: '开罗市中心与多基区', note: '开罗最古老的传统蚕豆早餐老店之一。' },
    ],
    feteer: [
      { name: '侯赛因千层酥饼 (Feteer El Hussein)', city: '开罗历史老城区', note: '石炉现烤金黄千层酥饼，配黑蜂蜜、芝麻酱与奶油。' },
      { name: '法拉赫酥饼 (El Fallah)', city: '亚历山大与北海岸', note: '黄油香气十足的手工多层酥饼，家庭出游必尝。' },
      { name: '乡野厨房千层饼', city: '开罗与吉萨', note: '体验地道乡村风格，搭配白奶酪和天然蜂蜜享用。' },
    ],
    taameya: [
      { name: '费尔费拉 (Felfela)', city: '开罗市中心', note: '外皮沾满白芝麻、内芯翠绿鲜嫩的招牌埃及豆饼。' },
      { name: '祖巴 (Zooba)', city: '开罗扎马雷克与马阿迪', note: '融合现代创意与传统工艺的精品埃及早餐小馆。' },
      { name: '雷法伊 (El Refaey)', city: '开罗市中心', note: '街角现炸热乎豆饼卷饼，清爽沙拉加芝麻酱。' },
    ],
    omali: [
      { name: '马利基甜品 (El Malky)', city: '侯赛因区及开罗分店', note: '百年甜品老字号，坚果奶盖焗乌姆阿里香浓顺滑。' },
      { name: '阿卜德 (El Abd)', city: '开罗市中心与纳斯尔城', note: '奶香浓郁、甜度适中，是冬季最受欢迎的暖心甜点。' },
      { name: '星光烘焙 (Etoile)', city: '开罗与亚历山大', note: '酥皮层层起脆，撒满烤坚果与葡萄干。' },
    ],
    hamam: [
      { name: '法拉哈特烤鸽 (Farahat)', city: '开罗老城区爱资哈尔', note: '老城最著名的青麦仁与香料米饭酿鸽专营店。' },
      { name: '索布希卡贝尔 (Sobhy Kaber)', city: '开罗罗德法拉格', note: '澄清黄油煎烤至外皮金黄酥脆的宴客硬菜。' },
      { name: '哈提餐厅 (El Hati)', city: '开罗市中心', note: '传统老牌清真餐厅，擅长经典节庆酿鸽拼盘。' },
    ],
    mahshi: [
      { name: '索布希卡贝尔 (Sobhy Kaber)', city: '开罗罗德法拉格', note: '葡萄叶、西葫芦、彩椒与小茄子拼盘满溢草本清香。' },
      { name: '阿布沙克拉 (Abou Shakra)', city: '开罗与吉萨', note: '番茄香草米粒软糯入味，口感层次丰富。' },
      { name: '埃及家常菜馆', city: '新开罗与扎马雷克', note: '适合周末亲友聚会的传统家庭份量包饭拼盘。' },
    ],
    tarb: [
      { name: '烤肉宫殿 (Kasr El Kababgy)', city: '新开罗', note: '木炭现烤清真塔布肉卷，外脆里嫩、汁水丰沛。' },
      { name: '达汉烤肉 (El Dahan)', city: '侯赛因与赫利奥波利斯', note: '数十年炭火烧烤老店，搭柠檬芝麻酱解腻飘香。' },
      { name: '梅诺菲烤肉 (El Menofy)', city: '吉萨与开罗', note: '地道街头炭烤肉卷配现烤暖饼与烤番茄。' },
    ],
  },
  fr: {
    koshary: [
      { name: 'Koshary Abou Tarek', city: 'Centre-ville du Caire', note: 'L’adresse culte depuis plus de 70 ans pour déguster le vrai Koshary sauce dakkah.' },
      { name: 'Koshary El Tahrir', city: 'Le Caire, Gizeh & Alexandrie', note: 'Institution familiale rapide réputée pour ses oignons dorés ultra croustillants.' },
      { name: 'Sayed Hanafy', city: 'Héliopolis, Le Caire', note: 'Apprécié pour ses couches bien équilibrées, pois chiches fondants et sauce fraîche.' },
    ],
    molokhia: [
      { name: 'Sobhy Kaber', city: 'Rod El-Farag, Le Caire', note: 'Célèbre pour le crépitement spectaculaire de la tasha à l’ail servie à table.' },
      { name: 'El Prince', city: 'Imbaba, Gizeh', note: 'Marmite traditionnelle de molokhia verte servie avec du riz égyptien parfumé.' },
      { name: 'Abou Shakra', city: 'Mohandessin & Centre-ville', note: 'Recette familiale authentique accompagnée de grillades halal.' },
    ],
    foul: [
      { name: 'Restaurant Gad', city: 'Centre-ville & tout le pays', note: 'Fèves chaudes dès le matin assaisonnées au citron, cumin et tahini.' },
      { name: 'Felfela', city: 'Centre-ville du Caire', note: 'Adresse historique emblématique pour savourer le petit-déjeuner cairote traditionnel.' },
      { name: 'El Tabei El Domiaty', city: 'Centre-ville & Dokki', note: 'L’une des plus anciennes maisons du foul au Caire.' },
    ],
    feteer: [
      { name: 'Feteer El Hussein', city: 'Quartier El-Hussein, Caire historique', note: 'Galette feuilletée sortie du four en pierre avec mélasse, tahini et crème.' },
      { name: 'Fetatry El Fallah', city: 'Alexandrie & côte nord', note: 'Pâte feuilletée dorée au beurre clarifié prisée lors des sorties familiales.' },
      { name: 'Cuisine rurale de Monoufeya', city: 'Le Caire & Gizeh', note: 'Ambiance champêtre chaleureuse avec miel pur et fromage frais.' },
    ],
    taameya: [
      { name: 'Felfela', city: 'Centre-ville du Caire', note: 'Galettes vertes aux herbes et sésame doré, signature du matin cairote.' },
      { name: 'Zooba', city: 'Zamalek, Maadi & Nouveau Caire', note: 'Version moderne et soignée de la taameya égyptienne dans un pain chaud maison.' },
      { name: 'El Refaey', city: 'Centre-ville du Caire', note: 'Sandwiches croustillants tout chauds garnis de salade et sauce tahini.' },
    ],
    omali: [
      { name: 'El Malky', city: 'El-Hussein & Le Caire', note: 'Pâtisserie historique réputée pour son gratin Om Ali fondant aux noix et crème.' },
      { name: 'El Abd', city: 'Centre-ville & Nasr City', note: 'Dessert lacté chaud généreux et gourmand pour les soirées d’hiver.' },
      { name: 'Etoile', city: 'Le Caire & Alexandrie', note: 'Pâte feuilletée dorée nappée de lait vanillé et noisettes grillées.' },
    ],
    hamam: [
      { name: 'Farahat', city: 'El-Hussein & Al-Azhar, Le Caire', note: 'La grande référence du Vieux Caire pour le pigeon farci au frikeh doré.' },
      { name: 'Sobhy Kaber', city: 'Rod El-Farag, Le Caire', note: 'Pigeon rôti croustillant au beurre clarifié et épices douces.' },
      { name: 'El Hati', city: 'Centre-ville du Caire', note: 'Table traditionnelle réputée pour ses grands plats de réception.' },
    ],
    mahshi: [
      { name: 'Sobhy Kaber', city: 'Rod El-Farag, Le Caire', note: 'Assortiment parfumé de feuilles de vigne, courgettes et poivrons farcis.' },
      { name: 'Abou Shakra', city: 'Le Caire & Gizeh', note: 'Légumes farcis au riz aux herbes fraîches, menthe et tomate.' },
      { name: 'Beit El Akl El Masry', city: 'Nouveau Caire & Zamalek', note: 'Plateaux familiaux conviviaux parfaits pour les repas du vendredi.' },
    ],
    tarb: [
      { name: 'Kasr El Kababgy', city: 'Nouveau Caire', note: 'Brochettes de tarb halal grillées au charbon, croustillantes dehors et fondantes dedans.' },
      { name: 'El Dahan', city: 'El-Hussein, Rehab & Héliopolis', note: 'Savoir-faire grillade halal transmis depuis des décennies avec sauce tahini.' },
      { name: 'El Menofy El Kababgy', city: 'Gizeh & Le Caire', note: 'Grand classique du barbecue cairote servi avec pain tiède et tomates grillées.' },
    ],
  },
};

const PLACE_GPS_QUERIES: Record<string, string[]> = {
  koshary: [
    'Koshary Abou Tarek Downtown Cairo Egypt',
    'Koshary El Tahrir Downtown Cairo Egypt',
    'Sayed Hanafy Heliopolis Cairo Egypt',
  ],
  molokhia: [
    'Sobhy Kaber Rod El Farag Cairo Egypt',
    'El Prince Imbaba Giza Egypt',
    'Abou Shakra Mohandessin Giza Egypt',
  ],
  foul: [
    'Gad Restaurant Downtown Cairo Egypt',
    'Felfela Restaurant Downtown Cairo Egypt',
    'El Tabei El Domiaty Downtown Cairo Egypt',
  ],
  feteer: [
    'Feteer El Hussein Cairo Egypt',
    'Fetatry El Fallah Alexandria Egypt',
    'El Menoufeya Village Restaurant Cairo Egypt',
  ],
  taameya: [
    'Felfela Restaurant Downtown Cairo Egypt',
    'Zooba Zamalek Cairo Egypt',
    'El Refaey Downtown Cairo Egypt',
  ],
  omali: [
    'El Malky El Hussein Cairo Egypt',
    'El Abd Patisserie Downtown Cairo Egypt',
    'Etoile Patisserie Cairo Egypt',
  ],
  hamam: [
    'Farahat Restaurant El Hussein Cairo Egypt',
    'Sobhy Kaber Rod El Farag Cairo Egypt',
    'El Hati Downtown Cairo Egypt',
  ],
  mahshi: [
    'Sobhy Kaber Rod El Farag Cairo Egypt',
    'Abou Shakra Mohandessin Giza Egypt',
    'Beit El Akl El Masry Zamalek Cairo Egypt',
  ],
  tarb: [
    'Kasr El Kababgy New Cairo Egypt',
    'El Dahan El Hussein Cairo Egypt',
    'El Menofy El Kababgy Giza Egypt',
  ],
};

export function buildGoogleMapsGpsUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function getFamousPlacesForDish(
  dishId: string,
  localeKey: SiteLocaleKey
): FamousFoodPlace[] {
  const bucket =
    localeKey === 'sa' || localeKey === 'en' || localeKey === 'zh' || localeKey === 'fr'
      ? FAMOUS_DISH_PLACES[localeKey]
      : FAMOUS_DISH_PLACES.eg;
  const list = bucket[dishId] ?? FAMOUS_DISH_PLACES.eg[dishId] ?? [];
  const gpsQueries = PLACE_GPS_QUERIES[dishId] ?? [];
  return list.map((place, idx) => ({
    ...place,
    mapsUrl:
      place.mapsUrl ||
      buildGoogleMapsGpsUrl(gpsQueries[idx] ?? `${place.name} ${place.city} Egypt`),
  }));
}
