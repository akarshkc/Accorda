/* Accord engine: perfume list, accords, layering score and blend story.
   Notes are our own compilation from brand-published lists. */
/* ---------- Note database (own compilation from brand-published note lists) ----------
 src: b = checked against brand or retailer listing, r = widely published pyramid, g = best guess, edit to match your bottle */
const RAW=[
['ferragamo-intense-leather','Ferragamo Intense Leather','Salvatore Ferragamo',2021,'EDP','Mandarin, Pink pepper, Clary sage','Red apple, Lily of the valley, Orris','Leather, Oakmoss, Musk','b'],
['armani-code-edp','Armani Code Eau de Parfum','Giorgio Armani',2024,'EDP','Green mandarin, Bergamot','Tarragon, Cardamom','Tonka bean, Cedarwood','r'],
['armani-code-parfum','Armani Code Parfum','Giorgio Armani',2022,'Parfum','Bergamot, Bergamot leaf','Iris, Clary sage, Aldehydes','Tonka bean, Cedarwood','b'],
['irs-royal-black-oud','Royal Black Oud','IRS Perfume Factory',null,'Attar','Saffron, Rose','Oud, Patchouli','Amber, Leather, Musk','g'],
['irs-baccarat-rouge','Baccarat Rouge (inspired)','IRS Perfume Factory',null,'EDP','Saffron, Jasmine','Amberwood, Ambergris','Fir resin, Cedarwood','g'],
['irs-aventus','Creed Aventus (inspired)','IRS Perfume Factory',null,'EDP','Pineapple, Bergamot, Black currant, Apple','Birch, Patchouli, Jasmine, Rose','Musk, Oakmoss, Ambergris, Vanilla','g'],
['guerlain-habit-rouge-prive','Habit Rouge Rouge Privé','Guerlain',2023,'EDP','Bergamot, Ginger','Orange blossom, Iris','Leather, Patchouli, Vanilla','b'],
['prada-lhomme','L\'Homme Prada','Prada',2016,'EDT','Neroli, Black pepper, Cardamom, Carrot seeds','Iris, Violet, Geranium, Mate','Amber, Patchouli, Cedarwood, Sandalwood','r'],
['dior-eau-sauvage','Eau Sauvage','Dior',1966,'EDT','Lemon, Basil, Bergamot, Rosemary','Jasmine, Rose, Carnation, Coriander, Orris root','Vetiver, Oakmoss, Musk, Patchouli','r'],
['ysl-y-edp','Y Eau de Parfum','Yves Saint Laurent',2018,'EDP','Apple, Ginger, Bergamot','Sage, Juniper berries, Geranium','Amberwood, Tonka bean, Cedarwood, Vetiver, Olibanum','r'],
['nr-bleu-noir-edp','For Him Bleu Noir Eau de Parfum','Narciso Rodriguez',2018,'EDP','Bergamot, Black pepper','Musk','Blue cedar, Ebony wood, Vetiver, Amber','b'],
['lattafa-oud-for-glory','Bade\'e Al Oud: Oud for Glory','Lattafa',null,'EDP','Saffron, Nutmeg, Lavender','Agarwood, Patchouli','Oud, Patchouli, Musk','g'],
['guerlain-vetiver-parfum','Vétiver Parfum','Guerlain',2024,'Parfum','Juniper berries, Bergamot, Coriander, Licorice','Vetiver, Nutmeg','Smoky notes, Tonka bean','b'],
['tf-noir-extreme','Noir Extreme','Tom Ford',2015,'EDP','Cardamom, Nutmeg, Mandarin, Saffron, Neroli','Kulfi, Rose, Orange blossom, Jasmine, Mastic','Vanilla, Amber, Sandalwood, Woody notes','r'],
['mancera-intense-cedrat-boise','Intense Cedrat Boisé','Mancera',2021,'Extrait','Sicilian citrus, Black currant, Spices','Jasmine, Patchouli, Leather','Ambergris, White musk, Vanilla, Oakmoss','b'],
['royal-dema-fougere','Dema Fougère','Royal',null,'EDT','Lavender, Bergamot','Geranium, Sage','Tonka bean, Oakmoss, Musk','g'],
['davidoff-cool-water','Cool Water','Davidoff',1988,'EDT','Mint, Lavender, Coriander, Green notes, Rosemary, Sea water','Geranium, Neroli, Jasmine, Sandalwood','Musk, Tobacco, Amber, Cedarwood, Oakmoss','r'],
['issey-le-sel','Le Sel d\'Issey','Issey Miyake',2024,'EDT','Salt accord, Ginger','Marine seaweed, Sand vetiver','Cedarwood, Oakmoss','b'],
['creed-aventus','Aventus','Creed',2010,'EDP','Pineapple, Bergamot, Black currant, Apple','Birch, Patchouli, Jasmine, Rose','Musk, Oakmoss, Ambergris, Vanilla','r'],
['mfk-br540','Baccarat Rouge 540','Maison Francis Kurkdjian',2015,'EDP','Saffron, Jasmine','Amberwood, Ambergris','Fir resin, Cedarwood','r'],
['dior-sauvage-edt','Sauvage','Dior',2015,'EDT','Bergamot, Pepper','Sichuan pepper, Lavender, Pink pepper, Vetiver, Patchouli, Geranium, Elemi','Ambroxan, Cedarwood, Labdanum','r'],
['dior-sauvage-elixir','Sauvage Elixir','Dior',2021,'Parfum','Cinnamon, Nutmeg, Cardamom, Grapefruit','Lavender','Licorice, Sandalwood, Amber, Patchouli, Vetiver','r'],
['chanel-bleu-edp','Bleu de Chanel Eau de Parfum','Chanel',2014,'EDP','Grapefruit, Lemon, Mint, Pink pepper, Bergamot, Coriander','Ginger, Nutmeg, Jasmine','Incense, Amber, Cedarwood, Sandalwood, Patchouli, Labdanum','r'],
['chanel-allure-sport','Allure Homme Sport','Chanel',2004,'EDT','Orange, Sea notes, Aldehydes, Blood mandarin','Pepper, Neroli, Cedarwood','Tonka bean, Vanilla, Musk, Amber, Vetiver, Elemi','r'],
['adg-edt','Acqua di Giò','Giorgio Armani',1996,'EDT','Lime, Lemon, Bergamot, Mandarin, Neroli','Sea notes, Jasmine, Calone, Peach, Freesia, Rosemary','White musk, Cedarwood, Oakmoss, Patchouli, Amber','r'],
['adg-profumo','Acqua di Giò Profumo','Giorgio Armani',2015,'Parfum','Sea notes, Bergamot','Rosemary, Sage, Geranium','Incense, Patchouli','r'],
['ysl-lndlh','La Nuit de L\'Homme','Yves Saint Laurent',2009,'EDT','Cardamom','Lavender, Cedarwood, Bergamot','Vetiver, Caraway','r'],
['versace-eros','Eros','Versace',2012,'EDT','Mint, Green apple, Lemon','Tonka bean, Ambroxan, Geranium','Vanilla, Vetiver, Oakmoss, Cedarwood','r'],
['jpg-le-male','Le Male','Jean Paul Gaultier',1995,'EDT','Mint, Lavender, Cardamom, Bergamot, Artemisia','Cinnamon, Orange blossom, Cumin','Vanilla, Tonka bean, Amber, Sandalwood, Cedarwood','r'],
['jpg-le-male-parfum','Le Male Le Parfum','Jean Paul Gaultier',2020,'EDP','Cardamom','Lavender, Iris','Vanilla, Woody notes','r'],
['jpg-ultra-male','Ultra Male','Jean Paul Gaultier',2015,'EDT','Pear, Lavender, Mint, Bergamot, Lemon','Cinnamon, Clary sage, Caraway','Vanilla, Amber, Patchouli, Cedarwood','r'],
['jpg-le-male-elixir','Le Male Elixir','Jean Paul Gaultier',2023,'Parfum','Lavender, Mint','Vanilla, Benzoin','Honey, Tonka bean, Tobacco','r'],
['jpg-le-beau','Le Beau','Jean Paul Gaultier',2019,'EDT','Bergamot','Coconut','Tonka bean','r'],
['jpg-le-beau-parfum','Le Beau Le Parfum','Jean Paul Gaultier',2022,'EDP','Pineapple, Iris, Cypress, Ginger','Coconut, Woody notes','Tonka bean, Ambergris, Sandalwood','r'],
['jpg-scandal-homme','Scandal pour Homme','Jean Paul Gaultier',2021,'EDT','Clary sage, Mandarin','Caramel, Tonka bean','Vetiver','r'],
['pr-1-million','1 Million','Paco Rabanne',2008,'EDT','Grapefruit, Mint, Blood mandarin','Rose, Cinnamon, Spices','Leather, Amber, Woody notes, Patchouli','r'],
['dior-homme-intense','Dior Homme Intense','Dior',2011,'EDP','Lavender','Iris, Ambrette, Pear','Cedarwood, Vetiver','r'],
['hermes-terre','Terre d\'Hermès','Hermès',2006,'EDT','Orange, Grapefruit','Pepper, Pelargonium, Flint','Vetiver, Cedarwood, Patchouli, Benzoin','r'],
['tf-oud-wood','Oud Wood','Tom Ford',2007,'EDP','Rosewood, Cardamom, Chinese pepper','Oud, Sandalwood, Vetiver','Tonka bean, Vanilla, Amber','r'],
['tf-tobacco-vanille','Tobacco Vanille','Tom Ford',2007,'EDP','Tobacco leaf, Spices','Vanilla, Cacao, Tonka bean, Tobacco blossom','Dried fruits, Woody notes','r'],
['tf-ombre-leather','Ombré Leather','Tom Ford',2018,'EDP','Cardamom','Leather, Jasmine','Amber, Moss, Patchouli','r'],
['tf-lost-cherry','Lost Cherry','Tom Ford',2018,'EDP','Black cherry, Cherry liqueur, Bitter almond','Rose, Jasmine','Peru balsam, Tonka bean, Sandalwood, Vetiver, Cedarwood','r'],
['tf-black-orchid','Black Orchid','Tom Ford',2006,'EDP','Truffle, Gardenia, Black currant, Ylang-ylang, Bergamot','Orchid, Spices, Fruity notes, Lotus','Chocolate, Patchouli, Vanilla, Incense, Sandalwood, Vetiver','r'],
['chanel-coco-mlle','Coco Mademoiselle','Chanel',2001,'EDP','Orange, Mandarin, Orange blossom, Bergamot','Mimosa, Jasmine, Rose, Ylang-ylang','White musk, Vanilla, Vetiver, Tonka bean, Patchouli','r'],
['chanel-no5-edp','N°5 Eau de Parfum','Chanel',1986,'EDP','Aldehydes, Ylang-ylang, Neroli, Bergamot, Peach','Iris, Jasmine, Rose, Lily of the valley','Amber, Sandalwood, Musk, Vanilla, Vetiver, Patchouli','r'],
['lancome-lveb','La Vie Est Belle','Lancôme',2012,'EDP','Black currant, Pear','Iris, Jasmine, Orange blossom','Praline, Vanilla, Patchouli, Tonka bean','r'],
['ysl-black-opium','Black Opium','Yves Saint Laurent',2014,'EDP','Pear, Pink pepper, Orange blossom','Coffee, Jasmine, Bitter almond, Licorice','Vanilla, Patchouli, Cedarwood, Cashmere wood','r'],
['ysl-libre','Libre','Yves Saint Laurent',2019,'EDP','Lavender, Mandarin, Black currant, Petitgrain','Lavender, Orange blossom, Jasmine','Vanilla, Musk, Cedarwood, Ambergris','r'],
['dior-jadore','J\'adore','Dior',1999,'EDP','Pear, Melon, Magnolia, Peach, Mandarin, Bergamot','Jasmine, Lily of the valley, Tuberose, Freesia, Rose, Orchid','Musk, Vanilla, Blackberry, Cedarwood','r'],
['ch-good-girl','Good Girl','Carolina Herrera',2016,'EDP','Almond, Coffee, Bergamot, Lemon','Tuberose, Jasmine, Orange blossom, Rose, Orris','Tonka bean, Cacao, Vanilla, Praline, Sandalwood, Musk, Cinnamon','r'],
['vr-spicebomb-extreme','Spicebomb Extreme','Viktor&Rolf',2015,'EDP','Black pepper, Grapefruit','Cinnamon, Caraway, Lavender, Saffron','Tobacco, Vanilla','r'],
['lelabo-santal33','Santal 33','Le Labo',2011,'EDP','Violet, Cardamom','Iris, Papyrus, Leather','Sandalwood, Cedarwood, Ambrox','r'],
['mm-jazz-club','Replica Jazz Club','Maison Margiela',2013,'EDT','Pink pepper, Neroli, Lemon','Rum, Clary sage, Vetiver','Tobacco leaf, Vanilla, Styrax','r'],
['mm-fireplace','Replica By the Fireplace','Maison Margiela',2015,'EDT','Clove, Pink pepper, Orange blossom','Chestnut, Guaiac wood, Juniper','Vanilla, Peru balsam, Cashmeran','r'],
['xerjoff-naxos','Naxos','Xerjoff',2015,'EDP','Lavender, Bergamot, Lemon','Honey, Cinnamon, Cashmeran, Jasmine','Tobacco leaf, Tonka bean, Vanilla','r'],
['pdm-layton','Layton','Parfums de Marly',2016,'EDP','Apple, Lavender, Bergamot, Mandarin','Geranium, Violet, Jasmine','Vanilla, Cardamom, Sandalwood, Pepper, Patchouli, Guaiac wood','r'],
['pdm-herod','Herod','Parfums de Marly',2012,'EDP','Cinnamon, Pepper','Tobacco leaf, Osmanthus, Incense','Vanilla, Musk, Cypriol, Cedarwood, Labdanum','r'],
['kilian-angels-share','Angels\' Share','Kilian',2020,'EDP','Cognac','Cinnamon, Tonka bean, Oak','Praline, Vanilla, Sandalwood','r'],
['initio-ofg','Oud for Greatness','Initio',2018,'EDP','Saffron, Nutmeg, Lavender','Agarwood','Patchouli, Musk','r'],
['lattafa-khamrah','Khamrah','Lattafa',2022,'EDP','Cinnamon, Nutmeg, Bergamot','Dates, Praline, Tuberose','Vanilla, Tonka bean, Amberwood, Myrrh, Benzoin, Akigalawood','r'],
['lattafa-asad','Asad','Lattafa',2021,'EDP','Black pepper, Pineapple, Tobacco','Coffee, Patchouli, Iris','Vanilla, Amber, Dry wood, Benzoin, Labdanum','r'],
['armaf-cdnim','Club de Nuit Intense Man','Armaf',2015,'EDT','Lemon, Pineapple, Bergamot, Black currant, Apple','Birch, Jasmine, Rose','Musk, Ambergris, Patchouli, Vanilla','r'],
['rasasi-hawas','Hawas for Him','Rasasi',2015,'EDP','Apple, Bergamot, Lemon, Cinnamon','Plum, Orange blossom, Cardamom','Ambergris, Musk, Patchouli, Driftwood','r'],
['givenchy-linterdit','L\'Interdit','Givenchy',2018,'EDP','Pear, Bergamot','Orange blossom, Jasmine, Tuberose','Patchouli, Vetiver, Ambroxan, Vanilla','r'],
['jm-wood-sage','Wood Sage & Sea Salt','Jo Malone London',2014,'Cologne','Ambrette seeds','Sea salt','Sage, Seaweed','r'],
['jm-pear-freesia','English Pear & Freesia','Jo Malone London',2010,'Cologne','Pear, Melon','Freesia, Rose','Patchouli, Rhubarb, White musk, Amber','r'],
['montblanc-explorer','Explorer','Montblanc',2019,'EDP','Bergamot, Pink pepper, Clary sage','Vetiver, Leather','Ambroxan, Cacao, Patchouli','r'],
['ck-one','CK One','Calvin Klein',1994,'EDT','Lemon, Green notes, Bergamot, Pineapple, Mandarin, Cardamom','Lily of the valley, Jasmine, Violet, Nutmeg, Rose, Orris','Green accord, Musk, Cedarwood, Sandalwood, Oakmoss, Amber','r'],
['boss-bottled','Boss Bottled','Hugo Boss',1998,'EDT','Apple, Plum, Lemon, Bergamot, Geranium','Cinnamon, Mahogany, Carnation','Vanilla, Sandalwood, Cedarwood, Vetiver, Olive wood','r'],
['mancera-cedrat-boise','Cedrat Boisé','Mancera',2011,'EDP','Lemon, Black currant, Spices, Bergamot','Fruity notes, Jasmine, Patchouli','Leather, Sandalwood, Vanilla, White musk, Oakmoss','r'],
['guerlain-shalimar-edp','Shalimar Eau de Parfum','Guerlain',1990,'EDP','Bergamot, Citrus notes','Iris, Jasmine, Rose','Vanilla, Balsam notes, Tonka bean','b'],
['guerlain-habit-rouge','Habit Rouge Eau de Toilette','Guerlain',1965,'EDT','Bergamot, Lemon, Orange, Mandarin, Rosewood','Patchouli, Rose, Carnation, Cinnamon, Sandalwood','Vanilla, Leather, Amber, Tonka bean, Benzoin','r'],
['guerlain-vetiver-edt','Vétiver Eau de Toilette','Guerlain',1959,'EDT','Orange, Bergamot, Lemon','Nutmeg, Pepper','Vetiver, Tonka bean, Tobacco','b'],
['issey-leau-homme','L\'Eau d\'Issey pour Homme','Issey Miyake',1994,'EDT','Yuzu, Lemon, Bergamot, Mandarin, Cypress, Coriander, Tarragon, Sage','Nutmeg, Lily, Cinnamon, Geranium, Saffron, Water lily','Tobacco, Vetiver, Amber, Musk, Cedarwood, Sandalwood','r'],
['ag-cloud','Cloud','Ariana Grande',2018,'EDP','Lavender, Pear, Bergamot','Whipped cream, Praline, Coconut, Vanilla orchid','Musk, Woody notes','r'],
['byredo-gypsy-water','Gypsy Water','Byredo',2008,'EDP','Bergamot, Lemon, Pepper, Juniper berries','Incense, Pine needles, Orris','Amber, Vanilla, Sandalwood','r'],
['diptyque-philosykos','Philosykos','Diptyque',1996,'EDT','Fig leaf','Fig, Coconut','Fig tree wood, Cedarwood','r']
];
const OWNED=[['ferragamo-intense-leather',50],['armani-code-edp',125],['irs-royal-black-oud',null],['irs-baccarat-rouge',null],['irs-aventus',null],['guerlain-habit-rouge-prive',100],['prada-lhomme',100],['dior-eau-sauvage',100],['ysl-y-edp',60],['nr-bleu-noir-edp',100],['lattafa-oud-for-glory',null],['guerlain-vetiver-parfum',100],['tf-noir-extreme',50],['mancera-intense-cedrat-boise',120],['royal-dema-fougere',30],['davidoff-cool-water',200],['issey-le-sel',null]];
const SPLIT=s=>String(s||'').split(',').map(x=>x.trim()).filter(Boolean);
const DB=RAW.map(r=>({id:r[0],name:r[1],brand:r[2],year:r[3],conc:r[4],top:SPLIT(r[5]),heart:SPLIT(r[6]),base:SPLIT(r[7]),src:r[8]}));
const BYID=Object.fromEntries(DB.map(p=>[p.id,p]));
const SRC={b:'Notes checked against the brand listing',r:'Published note pyramid',s:'Verified notes from Scento (CC BY 4.0)',g:'Best guess: edit the notes to match your bottle',u:'Your own notes'};

/* ---------- Accords ---------- */
const ACC={citrus:['Citrus','#e9b824',.1],fresh:['Fresh & marine','#3fa7c9',.05],green:['Green','#5f9e47',.15],aromatic:['Aromatic','#8a7fc7',.25],fruity:['Fruity','#e86f5c',.3],floral:['Floral','#e07fa6',.4],freshspice:['Fresh spicy','#d98b3a',.35],powdery:['Powdery','#b398c9',.5],musk:['Musky','#a99a8c',.5],woody:['Woody','#8a5a3c',.6],earthy:['Earthy','#6b7440',.65],warmspice:['Warm spicy','#b5532b',.75],leather:['Leather','#6a4330',.8],gourmand:['Sweet','#cf9a5e',.85],amber:['Amber & resin','#c7801a',.85],smoky:['Smoky','#76706e',.9],oud:['Oud','#4a2a38',1]};
const RULES=[
['citrus',/bergamot|lemon|lime|mandarin|grapefruit|yuzu|citrus|cedrat|citron|petitgrain|tangerine|orange(?! blossom)/],
['floral',/rose(?!mary|wood)|jasmin|lily|freesia|peony|magnolia|ylang|geranium|pelargonium|carnation|violet(?! leaf)|orchid|mimosa|osmanthus|cyclamen|hyacinth|lotus|tuberose|gardenia|orange blossom|neroli|flower|floral|heliotrope/],
['fruity',/apple|pear|currant|cassis|peach|plum|cherry|melon|blackberry|raspberry|strawberry|fig(?! leaf| tree)|passion|apricot|dates|fruit|papaya|rhubarb|mango/],
['fresh',/sea|marine|aquatic|water|calone|salt|seaweed|algae|ozon|mint|aldehyde|mineral|flint/],
['green',/green|leaf|leaves|galbanum|tea\b|mate|basil|grass|tarragon|estragon|cucumber|carrot|pine needle/],
['aromatic',/lavender|sage|rosemary|artemisia|thyme|basil|juniper|mint|tarragon|cypress|coriander|caraway|fern|foug|herb/],
['freshspice',/pepper|cardamom|ginger|coriander|juniper|elemi/],
['warmspice',/cinnamon|clove|nutmeg|saffron|cumin|spice|licorice|anise/],
['gourmand',/vanill|tonka|praline|caramel|chocolate|cacao|cocoa|coffee|honey|almond|sugar|cream|kulfi|cognac|rum\b|liqueur|chestnut|coconut|dates|speculoos/],
['powdery',/iris|orris|violet|heliotrope|powder|ambrette|mimosa/],
['woody',/cedar|sandal|vetiver|guaiac|wood|oak(?!moss)|cypress|birch|pine|fir\b|ebony|cashmere|cashmeran|papyrus|cypriol|mahogany|olive/],
['amber',/amber|labdanum|benzoin|incense|myrrh|olibanum|frankincense|ambrox|resin|balsam|styrax|opoponax|elemi|mastic|tolu/],
['leather',/leather|suede|birch|castoreum/],
['oud',/oud|agarwood/],
['musk',/musk|civet|ambrette/],
['earthy',/moss|patchouli|earthy|truffle|vetiver|carrot/],
['smoky',/smok|tobacco|incense|birch|cade/]];
const CANON=[['vanilla',/vanill/],['tonka',/tonka|coumarin/],['vetiver',/vetiver/],['cedar',/cedar/],['sandalwood',/sandal/],['bergamot',/bergamot/],['lemon',/lemon|citrus|cedrat|citron/],['mandarin',/mandarin|tangerine|orange(?! blossom)/],['grapefruit',/grapefruit/],['lavender',/lavender/],['sage',/sage/],['leather',/leather|suede/],['oud',/oud|agarwood/],['rose',/rose(?!mary|wood)/],['jasmine',/jasmin/],['iris',/iris|orris/],['patchouli',/patchouli/],['amber',/amber(?!gris|wood)|labdanum|benzoin/],['musk',/musk/],['pepper',/pepper/],['cardamom',/cardamom/],['saffron',/saffron/],['oakmoss',/moss/],['incense',/incense|olibanum|frankincense/],['apple',/apple/],['tobacco',/tobacco/],['ginger',/ginger/],['nutmeg',/nutmeg/],['cinnamon',/cinnamon/],['orange blossom',/neroli|orange blossom/],['geranium',/geranium|pelargonium/],['mint',/mint/],['sea notes',/sea|marine|salt|seaweed|calone/],['ambergris',/ambergris|ambrox|amberwood/],['coffee',/coffee/],['juniper',/juniper/],['birch',/birch/],['black currant',/currant|cassis/]];
const SEAS={citrus:[.8,1,.2,.1],fresh:[.6,1,.1,0],green:[1,.7,.3,.1],aromatic:[.7,.6,.6,.4],fruity:[.9,.7,.4,.2],floral:[1,.5,.4,.3],freshspice:[.6,.5,.7,.5],powdery:[.8,.3,.6,.6],musk:[.6,.4,.6,.6],woody:[.5,.3,.9,.8],earthy:[.4,.2,.9,.7],warmspice:[.2,0,.9,1],leather:[.2,0,.9,.9],gourmand:[.2,0,.8,1],amber:[.2,0,.8,1],smoky:[.1,0,.8,1],oud:[.1,0,.7,1]};
const SNAME=['Spring','Summer','Autumn','Winter'];
const DAYW={citrus:1,fresh:1,green:1,aromatic:.8,fruity:.6,floral:.6,freshspice:.6,powdery:.5,musk:.4,woody:.5,earthy:.4,warmspice:.3,leather:.3,gourmand:.2,amber:.2,smoky:.15,oud:.15};

const cache=new Map();
function profile(p){
 const key=p.id+'|'+p.top.join()+p.heart.join()+p.base.join();
 if(cache.has(key))return cache.get(key);
 const v={};let tot=0;const canon=new Set();
 [[p.top,.6],[p.heart,.9],[p.base,1.1]].forEach(([arr,w])=>arr.forEach(n=>{const s=n.toLowerCase();const hit=RULES.filter(r=>r[1].test(s)).map(r=>r[0]);hit.forEach(a=>{v[a]=(v[a]||0)+w/hit.length});if(hit.length)tot+=w;CANON.forEach(c=>{if(c[1].test(s))canon.add(c[0])})}));
 Object.keys(v).forEach(k=>v[k]/=tot||1);
 let heavy=Object.entries(v).reduce((s,[k,x])=>s+x*ACC[k][2],0);
 if(/parfum$|extrait|attar/i.test(p.conc||''))heavy+=.06;if(/edt|edc|cologne/i.test(p.conc||''))heavy-=.04;
 const seas=SNAME.map((_,i)=>Object.entries(v).reduce((s,[k,x])=>s+x*SEAS[k][i],0));
 const day=Object.entries(v).reduce((s,[k,x])=>s+x*DAYW[k],0);
 const dom=Object.entries(v).sort((a,b)=>b[1]-a[1]);
 const out={v,heavy:Math.max(0,Math.min(1,heavy)),seas,day,dom,canon};
 cache.set(key,out);return out;
}
const cos=(a,b)=>{let d=0,na=0,nb=0;Object.keys(ACC).forEach(k=>{const x=a[k]||0,y=b[k]||0;d+=x*y;na+=x*x;nb+=y*y});return d/(Math.sqrt(na*nb)||1)};
const has=(P,k,t=.1)=>(P.v[k]||0)>=t;
// Michael Edwards' Fragrance Wheel (2010 order): Floral 0, Soft Floral 1, Floral Amber 2, Soft Amber 3, Amber 4, Woody Amber 5,
// Woods 6, Mossy Woods 7, Dry Woods 8, Aromatic 9, Citrus 10, Water 11, Green 12, Fruity 13.
// Neighbours blend naturally; opposites are complementary contrasts.
const WHEEL={floral:0,powdery:1,musk:1,warmspice:2,gourmand:3,amber:4,oud:5,woody:6,earthy:7,leather:8,smoky:8,aromatic:9,freshspice:9,citrus:10,fresh:11,green:12,fruity:13};
function wheelPos(P){let x=0,y=0;P.dom.slice(0,3).forEach(([k,w])=>{if(WHEEL[k]==null)return;const t=WHEEL[k]/14*2*Math.PI;x+=Math.cos(t)*w;y+=Math.sin(t)*w});if(!x&&!y)return null;let t=Math.atan2(y,x);if(t<0)t+=2*Math.PI;return t/(2*Math.PI)*14}
const notesOf=p=>[...(p.top||[]),...(p.heart||[]),...(p.base||[])].map(n=>String(n).toLowerCase()).join(' | ');
function pair(a,b){
 const A=profile(a),B=profile(b);const sim=cos(A.v,B.v);const diff=Math.abs(A.heavy-B.heavy);
 let s=40;const why=[];const shared=[...A.canon].filter(x=>B.canon.has(x));
 if(shared.length){s+=Math.min(9,shared.length*3);why.push('Shared notes act as a bridge: '+shared.slice(0,4).join(', ')+'.')}
 s+=12*Math.max(0,1-Math.abs(sim-.5)/.5);
 const share=shared.length/Math.max(1,A.canon.size,B.canon.size);const alike=sim>.9&&share>=.75;
 if(alike){s-=16;why.push('They are very alike, so layering adds little. Wear one or the other.')}
 else if(sim>.86){s-=6;why.push('Close in style, so the blend shifts only a little.')}
 else if(sim>=.3&&sim<=.72)why.push('Different enough to add something, close enough to blend.');
 else if(sim<.2&&!shared.length){s-=4;why.push('Little in common, so they may smell like two separate perfumes.')}
 const ct=Math.max(0,1-Math.abs(diff-.3)/.3);s+=14*ct;
 if(ct>.4)why.push('A lighter one over a deeper one gives the blend a bright opening and a long dry-down.');
 const NA=notesOf(a),NB=notesOf(b),N=(r1,r2)=>(r1.test(NA)&&r2.test(NB))||(r1.test(NB)&&r2.test(NA)),EITHER=r=>r.test(NA)||r.test(NB);
 const isOil=p=>/attar|oil/i.test(p.conc||''),nN=p=>(p.top||[]).length+(p.heart||[]).length+(p.base||[]).length;
 const KEYN=['oud','saffron','incense'];
 const ritual=(isOil(a)!==isOil(b))&&KEYN.some(k=>A.canon.has(k)&&B.canon.has(k));
 const X=(k1,k2,t=.1)=>(has(A,k1,t)&&has(B,k2,t))||(has(B,k1,t)&&has(A,k2,t));
 const rules=[
  [()=>X('citrus','woody')||X('citrus','amber')||X('fresh','woody'),9,'Citrus or marine freshness lifts a woody or amber base.'],
  [()=>X('aromatic','gourmand',.15),10,'Herbs with tonka or vanilla follow the fougère accord (Houbigant, 1882).'],
  [()=>X('citrus','earthy',.15),10,'Citrus over moss or patchouli echoes the chypre accord (Coty, 1917).'],
  [()=>X('citrus','gourmand',.15),9,'Citrus over vanilla echoes the amber accord of Guerlain\'s Shalimar (1925).'],
  [()=>X('floral','gourmand',.18)||X('powdery','gourmand',.18),8,'Rose, jasmine or iris with vanilla and tonka echoes the Guerlinade.'],
  [()=>N(/rose(?!mary|wood)/,/\boud\b|agarwood/),12,'Rose against oud is a classic contrast in perfumery.'],
  [()=>X('floral','oud',.08)&&!N(/rose(?!mary|wood)/,/\boud\b|agarwood/),8,'Flowers against oud are a classic contrast in perfumery.'],
  [()=>ritual,10,'A perfume oil under a spray with the same key note is a time-honoured way to layer.'],
  // Daring pairings that once looked wrong and became signatures (only proven ones are listed)
  [()=>((/patchouli/.test(NA)&&/praline|caramel|chocolate|cocoa|candy|toffee/.test(NB)&&has(B,'gourmand',.2))||(/patchouli/.test(NB)&&/praline|caramel|chocolate|cocoa|candy|toffee/.test(NA)&&has(A,'gourmand',.2))),9,'Patchouli against sugar was the daring idea behind Mugler\'s Angel (1992).'],
  [()=>N(/violet/,/leather|suede/),7,'Violet against leather was the clash that made Dior\'s Fahrenheit (1988).'],
  [()=>N(/saffron/,/jasmin/)&&EITHER(/ambergris|ambroxan|amberwood|ambrox/),7,'Saffron with jasmine over amber woods is the Baccarat Rouge 540 idea (2014).'],
  [()=>X('powdery','leather',.06),9,'Iris with leather reads as soft suede.'],
  [()=>X('gourmand','smoky',.06),8,'Vanilla with tobacco or smoke gives a warm, boozy depth.'],
  [()=>X('fruity','woody')||X('fruity','leather',.06),6,'Fruit over woods or leather keeps the blend lively.'],
  [()=>X('citrus','oud',.08)||X('freshspice','oud',.08),7,'Citrus or fresh spice brightens dark oud.'],
  [()=>X('warmspice','citrus'),5,'Warm spice and citrus play off each other.'],
  [()=>X('fresh','earthy'),5,'Marine notes over moss and vetiver smell like a coastline.']];
 rules.filter(([f])=>f()).sort((x,y)=>y[1]-x[1]).slice(0,2).forEach(([f,pt,t])=>{s+=pt;why.push(t)});
 const clash=[
  [()=>A.heavy>.66&&B.heavy>.66&&!ritual&&nN(a)>=6&&nN(b)>=6,-12,'Both are rich and complex, so together they turn dense and muddy.',1],
  [()=>A.heavy>.66&&B.heavy>.66&&!ritual&&(nN(a)<6||nN(b)<6),-5,'Both are rich: keep it to one spray each.'],
  [()=>has(A,'gourmand',.22)&&has(B,'gourmand',.22),-7,'Two sweet perfumes: go light so it doesn\'t turn cloying.']
];
 const warn=[];let hard=false;clash.forEach(([f,pt,t,h])=>{if(f()){s+=pt;warn.push(t);if(h)hard=true}});
 const wa=wheelPos(A),wb=wheelPos(B);if(wa!=null&&wb!=null){const d=Math.min(Math.abs(wa-wb),14-Math.abs(wa-wb));
  if(d<=1.2){s+=4;why.push('Neighbours on the fragrance wheel, so they blend naturally.')}else if(d>=6){s+=3;why.push('Opposites on the fragrance wheel: a deliberate contrast.')}}
 const ruleLines=new Set(rules.map(r=>r[2]));why.sort((x,y)=>(ruleLines.has(y)?1:0)-(ruleLines.has(x)?1:0));why.unshift(...warn);
 const raw=s;s=Math.round(Math.max(15,Math.min(96,s)));
 const [heavy,light]=A.heavy>=B.heavy?[a,b]:[b,a];
 const how=diff<.08?`Spray them side by side: ${heavy.name} on one wrist and the chest, ${light.name} on the other wrist and the neck.`:`Apply ${heavy.name} first (${/attar|oil/i.test(heavy.conc||'')?'one dab':'one spray'} on the chest or inner arms), let it dry for a minute, then ${light.name} on top at the neck${diff>.3?' (two sprays, so it isn\'t buried)':''}.`;
 const kind=alike?'alike':s<52&&hard?'clash':s<52?'test':'ok';
 const verdict=kind==='alike'?['Too alike to layer','#8a8580']:s>=80?['Excellent match','#2f8f5b']:s>=66?['Good match','#5f9e47']:s>=52?['Worth a try','#d98b3a']:kind==='clash'?['Likely to clash','#c0392b']:['Try at home first','#b07a3a'];
 return {s,kind,raw,why,how,verdict,season:SNAME.map((_,i)=>(A.seas[i]+B.seas[i])/2)};
}

/* ---------- Blend description: how the layered pair develops on skin ---------- */
const ADJ={citrus:['bright and zesty','a zesty lift'],fresh:['airy and clean, like sea spray','a cool, salty breeze'],green:['crisp and leafy','a green snap'],aromatic:['herbal and clean','a clean, herbal freshness'],fruity:['juicy and fruity','a juicy note'],floral:['softly floral','a floral softness'],freshspice:['peppery and sparkling','a peppery edge'],powdery:['soft and powdery','a powdery, suede-like softness'],musk:['clean and skin-like','a soft musky haze'],woody:['dry and woody','a polished-wood backbone'],earthy:['earthy and mossy','an earthy depth'],warmspice:['warm and spiced','a warm spice glow'],leather:['smooth and leathery','a leathery edge'],gourmand:['creamy and sweet','a creamy sweetness'],amber:['warm and resinous','an amber glow'],smoky:['smoky and dark','a wisp of smoke'],oud:['deep and dark with oud','a dark oud richness']};
const list=a=>a.length<2?(a[0]||''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
const accOf=n=>{const s=n.toLowerCase();return RULES.filter(r=>r[1].test(s)).map(r=>r[0])};
function phase(parts){
 const m=new Map();
 parts.forEach(([arr,w])=>arr.forEach(n=>{const k=n.toLowerCase().replace(/^(sicilian|calabrian|italian|white|blue|sand|green|red|black|dry|natural)\s+/,'').replace(/\s+(accord|notes?|absolute|essence)$/,'');const o=m.get(k)||{n:n.toLowerCase(),w:0,acc:accOf(n)};o.w+=w;m.set(k,o)}));
 const notes=[...m.values()].sort((x,y)=>y.w-x.w);if(!notes.length)return null;
 const tally={};notes.forEach(o=>o.acc.forEach(a=>tally[a]=(tally[a]||0)+o.w/o.acc.length));
 const dom=Object.entries(tally).sort((x,y)=>y[1]-x[1]).map(x=>x[0]);
 const d1=dom[0],d2=dom[1];
 const main=notes.filter(o=>o.acc.includes(d1)).slice(0,3).map(o=>o.n);
 const sec=d2?notes.filter(o=>o.acc.includes(d2)&&!main.includes(o.n)).slice(0,2).map(o=>o.n):[];
 return {d1,d2,main:main.length?main:notes.slice(0,3).map(o=>o.n),sec,tally};
}
function story(a,b){
 const A=profile(a),B=profile(b);const [H,L,HP,LP]=A.heavy>=B.heavy?[a,b,A,B]:[b,a,B,A];
 const op=phase([[L.top,1],[H.top,.6]]),he=phase([[L.heart,1],[H.heart,1]]),dr=phase([[H.base,1],[L.base,.6]]);
 const add=p=>p&&p.sec.length&&p.d2?`, with ${list(p.sec)} adding ${ADJ[p.d2][1]}`:'';
 const lead=p=>p&&p.d1?ADJ[p.d1][0]:'balanced';
 const steps=[];
 const side=Math.abs(HP.heavy-LP.heavy)<.08;
 if(op)steps.push(['Opening','first 30 minutes',`Opens ${lead(op)}: ${list(op.main)}${add(op)}. ${side?'Both are about the same weight, so they open together.':L.name+' leads here because it sits on top.'}`]);
 if(he)steps.push(['Heart','30 minutes to 3 hours',`It turns ${lead(he)}: ${list(he.main)}${add(he)}. Both perfumes are working together at this point.`]);
 if(dr)steps.push(['Dry-down','3 hours on',`It settles ${lead(dr)}: ${list(dr.main)}${add(dr)}. ${H.name} carries the trail from here.`]);
 const blend={};Object.keys(ACC).forEach(k=>{const x=(HP.v[k]||0)*.55+(LP.v[k]||0)*.45;if(x>0)blend[k]=x});
 const top=Object.entries(blend).sort((x,y)=>y[1]-x[1]).slice(0,4);
 const hv=HP.heavy*.55+LP.heavy*.45,day=HP.day*.55+LP.day*.45;
 const occ=hv<.4?'daytime, the office and warm weather':hv<.62?(day>.5?'all-day wear, lunches and smart-casual evenings':'dinners and evenings out'):'evenings, cool weather and date nights';
 const last=HP.heavy>.7?'8 hours or more':HP.heavy>.5?'about 6 to 8 hours':'about 4 to 6 hours';
 const kH=HP.dom[0]?HP.dom[0][0]:'woody';const kL=(LP.dom.find(([k])=>k!==kH)||LP.dom[0]||['citrus'])[0];
 const overall=`Overall a ${list(top.slice(0,3).map(([k])=>ACC[k][0].toLowerCase()))} blend: ${L.name} brings ${ADJ[kL][1]}, ${H.name} brings ${ADJ[kH][1]}. Good for ${occ}; expect ${last} on skin.`;
 const short=[['Opening','first 30 min',op],['Heart','to 3 hours',he],['Dry-down','3 hours on',dr]].filter(x=>x[2]).map(([t,w,p])=>[t,w,`${lead(p).replace(/^./,c=>c.toUpperCase())}: ${list(p.main.slice(0,3))}`]);
 return {steps,top,overall,short,occ};
}


const WOMEN='chanel-coco-mlle chanel-no5-edp lancome-lveb ysl-black-opium ysl-libre dior-jadore ch-good-girl givenchy-linterdit ag-cloud'.split(' ');
const UNI='mfk-br540 irs-baccarat-rouge irs-royal-black-oud lattafa-oud-for-glory tf-oud-wood tf-tobacco-vanille tf-ombre-leather tf-lost-cherry tf-black-orchid lelabo-santal33 mm-fireplace xerjoff-naxos kilian-angels-share initio-ofg lattafa-khamrah jm-wood-sage jm-pear-freesia byredo-gypsy-water diptyque-philosykos ck-one mancera-cedrat-boise mancera-intense-cedrat-boise'.split(' ');
DB.forEach(p=>p.aud=WOMEN.includes(p.id)?'f':UNI.includes(p.id)?'u':'m');
const AUDN={f:'For women',m:'For men',u:'Unisex'};
