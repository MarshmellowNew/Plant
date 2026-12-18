'use strict';
/* Профили ухода: w — полив (дней, тёплый сезон), f — подкормка, s — опрыскивание, l — рыхление, p — обрезка, r — пересадка (0 = не нужно) */
const PROFILES={
 tropic:{cat:'in',w:7,f:14,s:3,l:21,p:180,r:730,light:'Яркий рассеянный свет, полутень',soil:'Универсальный рыхлый субстрат с перлитом',ph:'5,5–6,8',temp:'18–27 °C, зимой не ниже 15 °C',hum:'50–70 %',vol:'Пролить до стока, слить воду из поддона',feed:'Комплексное для декоративно-лиственных, половинная доза',prune:'Удалять жёлтые листья, весной укорачивать длинные побеги',repot:'Весной, горшок на 2–3 см шире',prop:'Черенки или деление куста',pests:['mite','scale','mealy'],dif:1},
 humid:{cat:'in',w:5,f:21,s:2,l:30,p:120,r:730,light:'Рассеянный свет без прямого солнца',soil:'Торфяной субстрат с корой и перлитом',ph:'5,5–6,5',temp:'20–26 °C, без сквозняков',hum:'60–80 %',vol:'Мягкая отстоянная вода, грунт слегка влажный',feed:'Комплексное, четверть или половина дозы',prune:'Убирать повреждённые листья у основания',repot:'Весной, в невысокий горшок',prop:'Деление куста',pests:['mite','thrips','gnat'],dif:3},
 succ:{cat:'in',w:14,f:30,s:0,l:45,p:365,r:730,light:'Южное или восточное окно, прямое солнце с привыканием',soil:'Субстрат для суккулентов с пемзой или крупным песком',ph:'6,0–7,0',temp:'18–28 °C, зимовка 10–15 °C',hum:'30–50 %',vol:'Только после полного просыхания грунта',feed:'Для суккулентов и кактусов, мало азота',prune:'Убирать сухие нижние листья и цветоносы',repot:'Весной, не поливать 5–7 дней после',prop:'Листовые черенки, детки, семена',pests:['mealy','scale','gnat'],dif:1},
 cactus:{cat:'in',w:14,f:30,s:0,l:60,p:0,r:730,light:'Прямое солнце, южное окно',soil:'Минеральный субстрат для кактусов',ph:'5,5–7,0',temp:'18–30 °C, прохладная сухая зимовка 8–12 °C',hum:'30–40 %',vol:'Обильно и редко, после просыхания; зимой почти сухо',feed:'Для кактусов, с апреля по август',prune:'Не требуется',repot:'Весной, в тесный горшок с дренажом',prop:'Детки, семена',pests:['mealy','mite','scale'],dif:1},
 bloom:{cat:'in',w:5,f:14,s:0,l:21,p:90,r:365,light:'Яркий рассеянный свет',soil:'Субстрат для цветущих растений',ph:'5,8–6,5',temp:'18–24 °C',hum:'50–60 %',vol:'Умеренно, не заливать листья и цветки',feed:'Для цветущих (больше калия и фосфора)',prune:'Удалять отцветшее, после цветения укорачивать',repot:'Весной или после цветения',prop:'Черенки',pests:['aphid','thrips','mite'],dif:2},
 orchid:{cat:'in',w:8,f:21,s:4,l:0,p:180,r:900,light:'Яркий рассеянный свет, восточное окно',soil:'Крупная сосновая кора',ph:'5,5–6,5',temp:'18–26 °C, перепад день/ночь для цветения',hum:'50–70 %',vol:'Замачивать горшок на 15 минут, дать стечь',feed:'Для орхидей',prune:'Срезать только полностью сухой цветонос',repot:'Когда кора разложилась',prop:'Детки, деление',pests:['mealy','scale','mite'],dif:2},
 tree:{cat:'out',w:14,f:60,s:0,l:30,p:365,r:0,light:'Прямое солнце',soil:'Суглинок, дренированный',ph:'5,5–7,0',temp:'Зимует в грунте по своей зоне',hum:'Естественная',vol:'Взрослым — в засуху; молодым 20–40 л в приствольный круг',feed:'Весной азот, в конце лета фосфор и калий',prune:'Санитарная и формирующая, в покое до сокодвижения',repot:'Не пересаживают; саженцы — ранней весной или в начале осени',prop:'Семена, прививка, черенки',pests:['aphid','scale','mite'],dif:2},
 conifer:{cat:'out',w:14,f:90,s:14,l:45,p:365,r:0,light:'Солнце или лёгкая полутень',soil:'Рыхлый суглинок с хвойным опадом, без застоя воды',ph:'4,5–6,5',temp:'Зимует в грунте; молодые притенить в феврале–марте',hum:'Любит дождевание',vol:'Влагозарядковый полив в октябре обязателен',feed:'Для хвойных, без свежего навоза',prune:'Санитарная весной',repot:'Саженцы с комом, весной или в конце лета',prop:'Семена, черенки',pests:['aphid','scale','mite'],dif:2},
 shrub:{cat:'out',w:10,f:45,s:0,l:21,p:365,r:0,light:'Солнце или полутень',soil:'Плодородный суглинок',ph:'5,8–7,0',temp:'Зимует в грунте по своей зоне',hum:'Естественная',vol:'10–30 л под куст в сухую погоду',feed:'Весной органика, после цветения калий и фосфор',prune:'Санитарная весной, прореживание старых ветвей',repot:'Делить и переносить в апреле или сентябре',prop:'Черенки, отводки, деление',pests:['aphid','mite','scale'],dif:1},
 peren:{cat:'out',w:7,f:30,s:0,l:14,p:120,r:1460,light:'Солнце или полутень',soil:'Суглинок с компостом',ph:'6,0–7,0',temp:'Зимует в грунте, мульча на зиму',hum:'Естественная',vol:'Под корень, 5–10 л на куст',feed:'Весной комплексное, летом калий и фосфор',prune:'Срезать отцветшее; надземную часть — поздней осенью',repot:'Деление раз в 3–5 лет, конец лета или весна',prop:'Деление, семена',pests:['aphid','slug','thrips'],dif:1},
 bulb:{cat:'out',w:8,f:30,s:0,l:14,p:365,r:365,light:'Солнце',soil:'Лёгкий суглинок с песком, под луковицу — подушка из песка',ph:'6,0–7,0',temp:'Зимостойкие остаются в грунте, теплолюбивые выкапывают',hum:'Естественная',vol:'В период роста и бутонизации',feed:'Комплексное без свежего навоза',prune:'Срезать цветонос; листья — только когда пожелтеют',repot:'Выкапывать и сажать по сроку культуры',prop:'Детки луковиц и клубнелуковиц',pests:['aphid','slug','nema'],dif:2},
 annual:{cat:'out',w:3,f:14,s:0,l:10,p:30,r:0,light:'Солнце',soil:'Плодородный рыхлый грунт',ph:'6,0–7,0',temp:'Боится заморозков, высадка после них',hum:'Естественная',vol:'Регулярно, под корень; в жару ежедневно',feed:'Для цветущих однолетников',prune:'Убирать увядшие цветки',repot:'Рассада: пикировка и высадка в мае–июне',prop:'Семена',pests:['aphid','whitefly','slug'],dif:1}
};
/* Строки: Название|Латинское|рисунок|токсичность y/n/u|правки (ключ=значение;...) */
const RAW={
tropic:`Фикус Бенджамина|Ficus benjamina|tree|y|w=7
Фикус лировидный|Ficus lyrata|broad|y|dif=2
Фикус каучуконосный|Ficus elastica|broad|y|w=8
Монстера делициоза|Monstera deliciosa|monstera|y|
Сансевиерия|Dracaena trifasciata|snake|y|w=18;s=0;f=45;light=Любое освещение, от солнца до полутени;soil=Субстрат для суккулентов;hum=30–50 %
Эпипремнум (потос)|Epipremnum aureum|vine|y|
Замиокулькас|Zamioculcas zamiifolia|zz|y|w=16;s=0;f=30;soil=Субстрат для суккулентов
Филодендрон|Philodendron hederaceum|vine|y|
Диффенбахия|Dieffenbachia seguine|broad|y|
Драцена окаймлённая|Dracaena marginata|palm|y|w=9
Юкка|Yucca gigantea|palm|y|w=12;light=Прямое солнце;s=14
Хлорофитум|Chlorophytum comosum|grass|n|w=5
Кротон|Codiaeum variegatum|broad|y|w=4;s=2;dif=3;light=Очень яркий свет
Шеффлера|Heptapleurum arboricola|tree|y|
Фатсия японская|Fatsia japonica|broad|u|temp=12–22 °C, любит прохладу
Аспидистра|Aspidistra elatior|broad|n|w=10;s=14;light=Переносит тень
Хамедорея|Chamaedorea elegans|palm|n|
Цикас|Cycas revoluta|palm|y|w=10;dif=2
Нолина (бокарнея)|Beaucarnea recurvata|palm|n|w=18;s=0;light=Прямое солнце
Сингониум|Syngonium podophyllum|vine|y|
Аглаонема|Aglaonema commutatum|broad|y|
Пеперомия|Peperomia obtusifolia|broad|n|w=9;s=7
Традесканция|Tradescantia fluminensis|vine|y|w=5
Зебрина|Tradescantia zebrina|vine|y|w=5
Сеткреазия пурпурная|Tradescantia pallida|vine|y|w=6
Плющ обыкновенный|Hedera helix|vine|y|temp=12–20 °C;w=5
Колеус|Coleus scutellarioides|broad|y|w=3;cat=in;p=45`,
humid:`Спатифиллум|Spathiphyllum wallisii|flower|y|dif=1;w=4;pests=mite,aphid,gnat
Калатея|Goeppertia spp.|broad|n|
Маранта|Maranta leuconeura|broad|n|
Строманта|Stromanthe thalia|broad|n|
Антуриум|Anthurium andraeanum|flower|y|w=6;f=14
Гипоэстес|Hypoestes phyllostachya|broad|n|dif=2;p=45
Папоротник нефролепис|Nephrolepis exaltata|fern|n|w=3;s=1
Адиантум комнатный|Adiantum raddianum|fern|n|w=2;s=1`,
succ:`Алоэ вера|Aloe vera|rosette|y|
Эхеверия|Echeveria elegans|rosette|n|
Хавортия|Haworthiopsis attenuata|rosette|n|
Каланхоэ Блоссфельда|Kalanchoe blossfeldiana|flower|y|w=10;f=21;pests=mealy,aphid,mite
Литопсы|Lithops spp.|stone|u|w=21;f=60;dif=3
Конофитум|Conophytum spp.|stone|u|w=21;dif=3
Плейоспилос|Pleiospilos nelii|stone|u|w=21;dif=3
Фаукария|Faucaria tigrina|rosette|u|dif=2
Дельосперма|Delosperma cooperi|flower|u|w=10
Лампрантус|Lampranthus spectabilis|flower|u|w=10
Аптения|Mesembryanthemum cordifolium|vine|u|w=9
Месембриантемум хрустальный|Mesembryanthemum crystallinum|flower|u|w=9
Хойя|Hoya carnosa|vine|n|w=10;f=21;s=7;p=0;prune=Цветоножки не срезать — на них цветут снова`,
cactus:`Маммиллярия|Mammillaria spp.|cactus|n|
Эхинопсис|Echinopsis spp.|cactus|n|
Ферокактус|Ferocactus spp.|cactus|n|
Пародия|Parodia spp.|cactus|n|
Нотокактус|Parodia ottonis|cactus|n|
Астрофитум|Astrophytum spp.|cactus|n|dif=2
Пелецифора|Pelecyphora aselliformis|cactus|u|dif=3;w=18
Турбиникарпус|Turbinicarpus spp.|cactus|u|dif=3;w=18
Рипсалис|Rhipsalis baccifera|vine|n|w=7;s=5;light=Рассеянный свет, полутень;hum=50–70 %;temp=16–25 °C
Шлюмбергера (декабрист)|Schlumbergera truncata|flower|n|w=6;f=21;light=Рассеянный свет;temp=15–22 °C, бутонам — прохлада;p=365;prune=После цветения выкручивать 1–2 сегмента
Хатиора|Hatiora salicornioides|vine|n|w=8;light=Рассеянный свет
Эпифиллум|Epiphyllum spp.|flower|n|w=8;f=21;light=Рассеянный свет;p=365
Пасхальный кактус (рипсалидопсис)|Rhipsalidopsis gaertneri|flower|n|w=7;light=Рассеянный свет;temp=15–24 °C`,
bloom:`Орхидные бегонии эсхинантус|Aeschynanthus radicans|vine|u|w=6
Герань (пеларгония)|Pelargonium zonale|flower|y|w=5;light=Прямое солнце;temp=Летом 18–25 °C, зимой 10–15 °C;dif=1
Фиалка узамбарская|Streptocarpus ionanthus|violet|n|w=5;f=14;dif=2;prop=Листовые черенки
Бегония комнатная|Begonia spp.|flower|y|pests=mite,thrips,gnat
Стефанотис|Stephanotis floribunda|vine|u|dif=3
Жасмин многоцветковый|Jasminum polyanthum|vine|n|w=4
Гардения|Gardenia jasminoides|shrub|y|dif=3;ph=4,5–5,5;s=3
Азалия комнатная|Rhododendron simsii|shrub|y|w=3;ph=4,5–5,5;temp=10–18 °C в бутонах;dif=3
Камелия|Camellia japonica|shrub|n|ph=4,5–5,5;temp=8–18 °C;dif=3
Гибискус китайский|Hibiscus rosa-sinensis|shrub|n|w=4;s=5
Пассифлора|Passiflora caerulea|vine|u|w=4
Бугенвиллея|Bougainvillea glabra|vine|u|w=7;light=Прямое солнце
Стрептокарпус|Streptocarpus hybridus|violet|n|
Глоксиния|Sinningia speciosa|violet|n|r=365;prune=После увядания листьев клубень отправить на покой
Колерия|Kohleria spp.|flower|n|
Ахименес|Achimenes spp.|flower|n|prune=Осенью прекратить полив, хранить ризомы сухими
Колумнея|Columnea spp.|vine|n|
Нематантус|Nematanthus spp.|vine|n|`,
orchid:`Фаленопсис (орхидея)|Phalaenopsis hybridus|orchid|n|
Дендробиум|Dendrobium nobile|orchid|n|dif=3`,
tree:`Берёза повислая|Betula pendula|tree|n|z=2;pests=aphid,slug,scale
Дуб черешчатый|Quercus robur|tree|y|z=3
Клён остролистный|Acer platanoides|tree|u|z=3
Липа мелколистная|Tilia cordata|tree|n|z=3
Рябина обыкновенная|Sorbus aucuparia|tree|u|z=2
Черёмуха|Prunus padus|tree|y|z=2
Яблоня домашняя|Malus domestica|fruit|u|z=4;p=365;toxnote=Семена содержат амигдалин
Груша|Pyrus communis|fruit|n|z=4
Слива домашняя|Prunus domestica|fruit|y|z=4;toxnote=Косточки и листья
Вишня обыкновенная|Prunus cerasus|fruit|y|z=3;toxnote=Косточки и листья
Алыча|Prunus cerasifera|fruit|y|z=4;toxnote=Косточки и листья
Абрикос (юг)|Prunus armeniaca|fruit|y|z=5;toxnote=Косточки и листья
Персик (юг)|Prunus persica|fruit|y|z=5;toxnote=Косточки и листья
Грецкий орех (юг)|Juglans regia|tree|u|z=5
Каштан конский|Aesculus hippocastanum|tree|y|z=4
Тополь|Populus nigra|tree|u|z=3
Ива белая|Salix alba|tree|n|z=2;w=7;soil=Влажный суглинок
Осина|Populus tremula|tree|n|z=2
Ольха серая|Alnus incana|tree|n|z=2;soil=Влажный суглинок
Вяз гладкий|Ulmus laevis|tree|n|z=3
Ясень обыкновенный|Fraxinus excelsior|tree|u|z=4`,
conifer:`Лиственница сибирская|Larix sibirica|conifer|n|z=1
Сосна обыкновенная|Pinus sylvestris|conifer|n|z=2;soil=Супесь или лёгкий суглинок
Ель обыкновенная|Picea abies|conifer|n|z=3
Пихта сибирская|Abies sibirica|conifer|n|z=2
Кедр сибирский (кедровая сосна)|Pinus sibirica|conifer|n|z=2
Туя западная|Thuja occidentalis|cone|y|z=3
Можжевельник|Juniperus communis|cone|y|z=2;soil=Супесь, лёгкий суглинок
Кипарисовик горохоплодный|Chamaecyparis pisifera|cone|u|z=4
Тис ягодный|Taxus baccata|conifer|y|z=5;toxnote=Смертельно опасны хвоя и семена`,
shrub:`Смородина чёрная|Ribes nigrum|berry|n|z=3;w=7
Смородина красная|Ribes rubrum|berry|n|z=3
Смородина белая|Ribes rubrum 'Alba'|berry|n|z=3
Крыжовник|Ribes uva-crispa|berry|n|z=3
Малина|Rubus idaeus|berry|n|z=3;w=6
Ежевика|Rubus fruticosus|berry|n|z=5
Жимолость съедобная|Lonicera caerulea|berry|n|z=2
Ирга|Amelanchier spicata|berry|n|z=3
Арония черноплодная|Aronia melanocarpa|berry|n|z=3
Облепиха|Hippophae rhamnoides|berry|n|z=3;soil=Лёгкий суглинок, супесь
Барбарис|Berberis thunbergii|shrub|u|z=4
Кизильник блестящий|Cotoneaster lucidus|berry|y|z=3
Спирея|Spiraea japonica|bush|n|z=4
Дейция|Deutzia scabra|bush|u|z=5
Вейгела|Weigela florida|bush|n|z=4
Чубушник|Philadelphus coronarius|bush|n|z=4
Гортензия древовидная|Hydrangea arborescens|bush|y|z=3;w=5;ph=5,0–6,5
Гортензия метельчатая|Hydrangea paniculata|bush|y|z=3;w=5;ph=5,0–6,5
Гортензия крупнолистная|Hydrangea macrophylla|bush|y|z=5;w=4;ph=4,5–6,0;temp=Нужно зимнее укрытие;dif=3
Сирень обыкновенная|Syringa vulgaris|bush|n|z=3;ph=6,5–7,5
Форзиция|Forsythia × intermedia|bush|n|z=5
Буддлея Давида|Buddleja davidii|bush|n|z=5;dif=2;temp=Укрывать на зиму
Калина обыкновенная|Viburnum opulus|berry|y|z=2;pests=aphid,slug,scale;toxnote=Сырые ягоды
Бузина чёрная|Sambucus nigra|berry|y|z=4;toxnote=Незрелые ягоды, листья, кора
Шиповник|Rosa majalis|berry|n|z=2
Боярышник|Crataegus sanguinea|berry|n|z=3
Тёрн|Prunus spinosa|berry|y|z=4;toxnote=Косточки
Алыча декоративная|Prunus cerasifera 'Nigra'|shrub|y|z=4;toxnote=Косточки
Скумпия|Cotinus coggygria|bush|u|z=5;light=Прямое солнце
Тамарикс|Tamarix ramosissima|bush|u|z=4;soil=Лёгкий суглинок, супесь
Лапчатка кустарниковая|Dasiphora fruticosa|bush|n|z=2
Дёрен белый|Cornus alba|shrub|u|z=2
Снежноягодник|Symphoricarpos albus|berry|y|z=3
Магония падуболистная|Berberis aquifolium|shrub|u|z=5
Падуб|Ilex aquifolium|berry|y|z=6;temp=Только с укрытием, лучше на юге;dif=3
Пиерис японский|Pieris japonica|bush|y|z=5;ph=4,5–5,5;dif=3
Рододендрон (зимостойкие сорта)|Rhododendron catawbiense|bush|y|z=4;ph=4,5–5,5;soil=Кислый торфяной субстрат;dif=3
Азалия садовая листопадная|Rhododendron luteum|bush|y|z=5;ph=4,5–5,5;soil=Кислый торфяной субстрат;dif=3
Жасмин лекарственный (юг)|Jasminum officinale|bush|n|z=7;temp=В средней полосе — только в контейнере`,
peren:`Хоста|Hosta spp.|hosta|y|z=3;light=Полутень, тень;pests=slug,nema,aphid
Астильба|Astilbe × arendsii|plume|n|z=4;w=4;light=Полутень
Пион молочноцветковый|Paeonia lactiflora|flower|y|z=3;r=2555
Ирис сибирский|Iris sibirica|iris|y|z=3
Лилейник|Hemerocallis hybrida|lily|y|z=3;toxnote=Очень опасен для кошек
Флокс метельчатый|Phlox paniculata|flower|n|z=3;pests=nema,slug,thrips
Дельфиниум|Delphinium cultorum|spike|y|z=3;toxnote=Ядовиты все части
Аконит|Aconitum napellus|spike|y|z=3;toxnote=Смертельно ядовит, работать в перчатках
Рудбекия|Rudbeckia fulgida|daisy|u|z=3
Эхинацея|Echinacea purpurea|daisy|n|z=3
Гайлардия|Gaillardia aristata|daisy|u|z=3
Кореопсис|Coreopsis verticillata|daisy|n|z=4
Тысячелистник|Achillea millefolium|plume|y|z=2
Очиток (седум)|Sedum / Hylotelephium|rosette|n|z=3;w=21;f=90;light=Солнце
Молодило|Sempervivum tectorum|rosette|n|z=3;w=21;f=0
Гейхера|Heuchera hybrida|hosta|n|z=4;light=Полутень
Гейхерелла|× Heucherella|hosta|u|z=4;light=Полутень
Тиарелла|Tiarella cordifolia|hosta|u|z=4;light=Тень, полутень
Бруннера|Brunnera macrophylla|hosta|u|z=3;light=Тень, полутень
Медуница|Pulmonaria officinalis|hosta|n|z=3;light=Тень, полутень
Астранция|Astrantia major|daisy|u|z=4
Василёк многолетний|Centaurea montana|daisy|n|z=3
Нивяник|Leucanthemum vulgare|daisy|u|z=3
Пиретрум|Tanacetum coccineum|daisy|y|z=4
Ромашка аптечная|Matricaria chamomilla|daisy|u|z=3
Лаванда узколистная|Lavandula angustifolia|spike|y|z=5;w=14;soil=Лёгкий дренированный грунт;ph=6,5–7,5;temp=Нужно укрытие на зиму
Шалфей дубравный|Salvia nemorosa|spike|n|z=4;w=12
Котовник|Nepeta × faassenii|spike|n|z=3;w=12
Монарда|Monarda didyma|daisy|u|z=4
Лиатрис|Liatris spicata|spike|n|z=3
Вероника|Veronica spicata|spike|n|z=3
Горянка (эпимедиум)|Epimedium spp.|hosta|u|z=4;light=Тень, полутень
Дицентра|Lamprocapnos spectabilis|bleeding|y|z=3
Купальница|Trollius europaeus|flower|y|z=3;w=5
Водосбор (аквилегия)|Aquilegia vulgaris|flower|y|z=3
Примула|Primula vulgaris|violet|y|z=4
Морозник|Helleborus niger|flower|y|z=4
Печёночница|Hepatica nobilis|violet|y|z=4
Незабудка|Myosotis sylvatica|violet|n|z=3
Фиалка душистая|Viola odorata|violet|n|z=4
Ландыш майский|Convallaria majalis|bells|y|z=2;toxnote=Смертельно опасен
Купена|Polygonatum multiflorum|bells|y|z=3
Майник двулистный|Maianthemum bifolium|bells|y|z=2
Воронец|Actaea spicata|berry|y|z=3
Копытень (асарум)|Asarum europaeum|hosta|y|z=3;light=Тень
Страусник|Matteuccia struthiopteris|fern|u|z=3;light=Тень, полутень;w=4
Кочедыжник женский|Athyrium filix-femina|fern|u|z=3;light=Тень;w=4
Щитовник мужской|Dryopteris filix-mas|fern|y|z=3;light=Тень
Многорядник|Polystichum aculeatum|fern|u|z=4;light=Тень
Адиантум стоповидный (садовый)|Adiantum pedatum|fern|n|z=3;light=Тень;w=4`,
bulb:`Тюльпан|Tulipa gesneriana|tulip|y|z=3
Нарцисс|Narcissus spp.|flower|y|z=3
Гиацинт|Hyacinthus orientalis|spike|y|z=4
Крокус|Crocus vernus|tulip|u|z=3;toxnote=Не путать с ядовитым безвременником
Мускари|Muscari armeniacum|spike|n|z=4
Пушкиния|Puschkinia scilloides|bells|u|z=4
Пролеска|Scilla siberica|bells|y|z=2
Хионодокса|Scilla luciliae|bells|y|z=3
Подснежник|Galanthus nivalis|bells|y|z=3
Белоцветник|Leucojum vernum|bells|y|z=4
Рябчик|Fritillaria meleagris|bells|y|z=4
Лилия|Lilium spp.|lily|y|z=4;toxnote=Смертельно опасна для кошек
Аллиум (декоративный лук)|Allium giganteum|ball|y|z=4
Гладиолус|Gladiolus hybridus|spike|y|z=8;temp=Выкапывать на зиму
Фрезия|Freesia hybrida|lily|n|z=9;temp=Выкапывать на зиму
Иксия|Ixia spp.|lily|u|z=9;temp=Выкапывать на зиму
Ацидантера|Gladiolus murielae|lily|y|z=8;temp=Выкапывать на зиму
Тигридия|Tigridia pavonia|lily|u|z=8;temp=Выкапывать на зиму
Крокосмия|Crocosmia × crocosmiiflora|lily|u|z=6;temp=Выкапывать или хорошо укрывать
Спараксис|Sparaxis tricolor|lily|u|z=9;temp=Выкапывать на зиму
Тритония|Tritonia crocata|lily|u|z=9;temp=Выкапывать на зиму`,
annual:`Петуния|Petunia × atkinsiana|flower|n|
Калибрахоа|Calibrachoa hybrida|flower|n|ph=5,5–6,0
Сурфиния|Petunia 'Surfinia'|vine|n|f=7
Бегония вечноцветущая|Begonia semperflorens|flower|y|light=Полутень
Бархатцы|Tagetes patula|daisy|u|
Цинния|Zinnia elegans|daisy|n|
Космея|Cosmos bipinnatus|daisy|n|f=30;w=5
Астра однолетняя|Callistephus chinensis|daisy|n|
Георгина однолетняя|Dahlia variabilis|daisy|u|
Львиный зев|Antirrhinum majus|spike|n|
Алиссум|Lobularia maritima|bush|n|
Агератум|Ageratum houstonianum|ball|y|
Вербена|Verbena hybrida|ball|n|
Сальвия сверкающая|Salvia splendens|spike|n|
Целозия|Celosia argentea|plume|n|
Амарант|Amaranthus caudatus|plume|u|
Кохия|Bassia scoparia|bush|u|p=45
Декоративная капуста|Brassica oleracea|rosette|n|w=3;pests=aphid,slug,whitefly
Клещевина|Ricinus communis|broad|y|toxnote=Семена смертельно ядовиты
Дурман|Datura spp.|flower|y|toxnote=Смертельно ядовит, не сажать там, где есть дети
Табак душистый|Nicotiana alata|flower|y|
Ипомея|Ipomoea purpurea|vine|y|toxnote=Семена
Кобея|Cobaea scandens|vine|u|
Тунбергия|Thunbergia alata|vine|n|
Настурция|Tropaeolum majus|flower|n|
Душистый горошек (чина)|Lathyrus odoratus|vine|y|toxnote=Семена
Вьюнок трёхцветный|Convolvulus tricolor|vine|y|
Квамоклит|Ipomoea quamoclit|vine|y|
Ипомея батат|Ipomoea batatas|vine|n|
Декоративная фасоль|Phaseolus coccineus|vine|y|toxnote=Сырые бобы`
};
const PLANTS=[];
function addPlants(raw){Object.entries(raw).forEach(([prof,block])=>block.split('\n').forEach(line=>{
 const [name,latin,art,tox,ov]=line.split('|');
 const o={...PROFILES[prof],profile:prof,name:name==='Орхидные бегонии эсхинантус'?'Эсхинантус':name,latin,art,tox};
 (ov||'').split(';').filter(Boolean).forEach(kv=>{const i=kv.indexOf('=');const k=kv.slice(0,i),v=kv.slice(i+1);
  o[k]=k==='pests'?v.split(','):['w','f','s','l','p','r','dif','z'].includes(k)?+v:v;});
 o.id=latin.toLowerCase().replace(/[^a-z]+/g,'-').replace(/^-|-$/g,'')+(o.cat==='out'?'-o':'');
 PLANTS.push(o);
}))}
addPlants(RAW);
