const captions = {
  "ride-bike": [
    "An interactive pit bike showcase. Scroll through seven scenes or skip the introduction to explore the models.",
    "Интерактивная презентация питбайков. Прокрутите семь сцен или пропустите вступление и перейдите к моделям.",
    "Pitbayklarning interaktiv taqdimoti. Yetti sahna bo‘ylab harakatlaning yoki to‘g‘ridan to‘g‘ri modellarga o‘ting.",
  ],
  "Nafis-": [
    "A beauty store built with React and Three.js. Rotate each product in 3D, find a formula with the quiz and save your favourites.",
    "Магазин косметики на React и Three.js. Рассмотрите флаконы в 3D, подберите уход с помощью теста и сохраните понравившиеся средства.",
    "React va Three.js asosida yaratilgan kosmetika do‘koni. Mahsulotlarni 3D formatda aylantiring, test orqali parvarish vositasini tanlang va sevimlilarga saqlang.",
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
