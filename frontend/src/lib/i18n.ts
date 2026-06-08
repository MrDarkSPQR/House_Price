import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      language: { select: "Select Language" },
      nav: { home: "Home", valuation: "Valuation", login: "Login", map: "Map" },
      home: {
        title: "AuraEstate AI",
        subtitle: "Intelligent property valuation powered by advanced AI algorithms. Get accurate price predictions in seconds.",
        getStarted: "Get Started"
      },
      auth: {
        welcome: "Welcome to AuraEstate AI",
        signIn: "Sign In",
        register: "Register",
        fullName: "Full Name",
        email: "Email Address",
        password: "Password",
        confirmPassword: "Confirm Password",
        createAccount: "Create Account",
        mismatch: "Passwords do not match",
        success: "Registration successful! Logging in..."
      },
      valuation: {
        back: "← Back",
        title: "Property Details",
        subtitle: "Enter the property information for accurate valuation.",
        district: "Select Micro-district",
        district_ph: "Select district...",
        area: "Area in sq meters",
        rooms: "Number of Rooms",
        floor: "Current Floor",
        total_floors: "Total Floors",
        year: "Year Built",
        renovation: "Renovation State",
        reno_ph: "Select renovation state...",
        renoNew: "New Construction",
        renoRenovated: "Recently Renovated",
        renoGood: "Good Condition",
        renoNeedsWork: "Needs Renovation",
        renoPoor: "Poor Condition",
        uploadPhoto: "Determine state from photo (AI)",
        dragPhoto: "Photo uploaded (AI will determine state) - 5 Tokens",
        auto_det: "Will be determined automatically",
        calculate: "VALUATE PROPERTY (5 TOKENS)",
        btn_loading: "PROCESSING REQUEST...",
        req_auth: "Please log in to use AI and valuation features.",
        err_ai: "AI Error: ",
        err_tokens: "Not enough tokens or session expired.",
        err_server: "Failed to connect to backend."
      },
      result: {
        analyzing: "AI is analyzing property data...",
        wait: "Please wait while we process your request",
        estimatedValue: "Estimated Property Value",
        confidence: "Range:",
        evaluateAnother: "EVALUATE ANOTHER PROPERTY",
        market_analysis: "Market Analysis",
        found_similar: "Found {{count}} similar properties nearby",
        radius: "Search Radius:"
      },
      profile: {
        title: "My Profile",
        tokens: "Tokens Left",
        history: "Saved Valuations",
        language: "Interface Language",
        logout: "Log Out",
        guest: "Guest User",
        view: "View"
      },
      history: {
        title: "Valuation History",
        back: "Back",
        empty: "Your history is empty. Make your first valuation!",
        loading: "Loading database...",
        confirmDelete: "Are you sure you want to delete this valuation?",
        deleteError: "Failed to delete record",
        item_deleted: "Record successfully deleted!"
      },
      mapPage: {
        title: "Property Map",
        subtitle: "Explore available properties and their estimated values in your area.",
        loading: "Loading map data...",
        error: "Failed to load properties.",
        price: "Price:",
        area: "Area:",
        rooms: "Rooms:",
        floor: "Floor:",
        allDistricts: "All Districts",
        allRooms: "Any",
        room1: "1 room",
        room2: "2 rooms",
        room3: "3 rooms",
        room4: "4+ rooms",
        maxPrice: "Max Price:",
        found: "Found:",
        from: "From",
        to: "To",
        roomsShort: "rm."
      }
    }
  },
  uk: {
    translation: {
      language: { select: "Оберіть мову" },
      nav: { home: "Головна", valuation: "Оцінка", login: "Увійти", map: "Карта" },
      home: {
        title: "AuraEstate ШІ",
        subtitle: "Розумна оцінка нерухомості на базі передових алгоритмів штучного інтелекту. Отримайте точний прогноз ціни за секунди.",
        getStarted: "Почати"
      },
      auth: {
        welcome: "Вітаємо в AuraEstate ШІ",
        signIn: "Увійти",
        register: "Реєстрація",
        fullName: "Повне ім'я",
        email: "Електронна пошта",
        password: "Пароль",
        confirmPassword: "Підтвердження пароля",
        createAccount: "Створити акаунт",
        mismatch: "Паролі не співпадають",
        success: "Реєстрація успішна! Виконуємо вхід..."
      },
      valuation: {
        back: "← Назад",
        title: "Деталі нерухомості",
        subtitle: "Введіть інформацію про об'єкт для точної оцінки.",
        district: "Оберіть мікрорайон",
        district_ph: "Оберіть мікрорайон...",
        area: "Площа у кв. метрах",
        rooms: "Кількість кімнат",
        floor: "Поверх",
        total_floors: "Всього поверхів",
        year: "Рік побудови",
        renovation: "Стан ремонту",
        reno_ph: "Оберіть стан ремонту...",
        renoNew: "Новобудова",
        renoRenovated: "Свіжий ремонт",
        renoGood: "Хороший стан",
        renoNeedsWork: "Потребує ремонту",
        renoPoor: "Поганий стан",
        uploadPhoto: "Визначити стан за фотографією (AI)",
        dragPhoto: "Фото завантажено (ШІ визначить стан) - 5 Токенів",
        auto_det: "Буде визначено автоматично",
        calculate: "ОЦІНИТИ ОБ'ЄКТ (5 ТОКЕНІВ)",
        btn_loading: "ОБРОБКА ЗАПИТУ...",
        req_auth: "Будь ласка, увійдіть в акаунт для використання ШІ та оцінки.",
        err_ai: "Помилка AI: ",
        err_tokens: "Недостатньо токенів або сесія закінчилась.",
        err_server: "Не вдалося з'єднатися з бекендом."
      },
      result: {
        analyzing: "ШІ аналізує дані нерухомості...",
        wait: "Будь ласка, зачекайте, поки ми обробляємо ваш запит",
        estimatedValue: "Орієнтовна вартість нерухомості",
        confidence: "Діапазон:",
        evaluateAnother: "ОЦІНИТИ ІНШИЙ ОБ'ЄКТ",
        market_analysis: "Аналіз ринку",
        found_similar: "Знайдено {{count}} схожих об'єктів поруч",
        radius: "Радіус пошуку:"
      },
      profile: {
        title: "Мій профіль",
        tokens: "Залишок токенів",
        history: "Збережені оцінки",
        language: "Мова інтерфейсу",
        logout: "Вийти з акаунту",
        guest: "Гість",
        view: "Переглянути"
      },
      history: {
        title: "Історія оцінок",
        back: "Назад",
        empty: "Ваша історія порожня. Зробіть першу оцінку!",
        loading: "Завантаження бази...",
        confirmDelete: "Ви впевнені, що хочете видалити цей запис?",
        deleteError: "Не вдалося видалити запис",
        item_deleted: "Запис успішно видалено!"
      },
      mapPage: {
        title: "Карта об'єктів",
        subtitle: "Переглядайте доступні об'єкти нерухомості та їхню вартість у вашому місті.",
        loading: "Завантаження карти...",
        error: "Не вдалося завантажити об'єкти.",
        price: "Ціна:",
        area: "Площа:",
        rooms: "Кімнат:",
        floor: "Поверх:",
        allDistricts: "Всі райони",
        allRooms: "Будь-яка",
        room1: "1 кімн.",
        room2: "2 кімн.",
        room3: "3 кімн.",
        room4: "4+ кімн.",
        maxPrice: "Максимальна ціна:",
        found: "Знайдено:",
        from: "Від",
        to: "До",
        roomsShort: "кімн."
      }
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: "uk", 
    fallbackLng: "en",
    interpolation: { escapeValue: false }
  });

export default i18n;