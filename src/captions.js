const captions = {
  "ride-bike": [
    "An interactive pit bike showcase. Scroll through seven scenes or skip the introduction to explore the models.",
    "Интерактивная презентация питбайков. Прокрутите семь сцен или пропустите вступление и перейдите к моделям.",
    "Pitbayklarning interaktiv taqdimoti. Yetti sahna bo‘ylab harakatlaning yoki to‘g‘ridan to‘g‘ri modellarga o‘ting.",
  ],
  kosmetika: [
    "A beauty storefront in Uzbek, with product categories, a skin quiz and a shopping cart.",
    "Магазин косметики на узбекском языке с каталогом, тестом для подбора ухода и корзиной.",
    "Mahsulotlar katalogi, teri testi va savatchaga ega o‘zbek tilidagi kosmetika do‘koni.",
  ],
  moshina: [
    "A Mercedes-Benz landing page that introduces the model range through full-screen automotive photography.",
    "Лендинг Mercedes-Benz с полноэкранными фотографиями автомобилей и переходом к модельному ряду.",
    "Mercedes-Benz modellari bilan tanishtiruvchi to‘liq ekranli fotosuratlarga ega sahifa.",
  ],
  "bogcha--": [
    "An Uzbek-language site for a private kindergarten, with a photo gallery and a registration form.",
    "Сайт частного детского сада на узбекском языке с фотогалереей и формой записи.",
    "Fotogalereya va ariza shakliga ega xususiy bolalar bog‘chasining o‘zbek tilidagi sayti.",
  ],
};
export const caption = (p, lang) =>
  captions[p.name]?.[["en", "ru", "uz"].indexOf(lang)];
