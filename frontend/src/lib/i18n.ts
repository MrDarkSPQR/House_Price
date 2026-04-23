import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      language: { select: "Select Language" },
      nav: { home: "Home", valuation: "Valuation", login: "Login" },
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
        createAccount: "Create Account"
      },
      valuation: {
        back: "← Back",
        title: "Property Details",
        subtitle: "Enter the property information for accurate valuation.",
        district: "Select Micro-district",
        distCenter: "Center",
        distBam: "Bam",
        distBozdosh: "Bozdosh",
        distShahta: "Shahta",
        area: "Area in sq meters (e.g., 85)",
        rooms: "Number of Rooms (e.g., 3)",
        floor: "Floor (e.g., 5)",
        renovation: "Renovation State (or upload photo)",
        renoNew: "New Construction",
        renoRenovated: "Recently Renovated",
        renoGood: "Good Condition",
        renoNeedsWork: "Needs Renovation",
        renoPoor: "Poor Condition",
        uploadPhoto: "Upload room photo for AI analysis",
        dragPhoto: "Drag & drop or click to upload",
        calculate: "Calculate Price"
      },
      result: {
        analyzing: "AI is analyzing property data...",
        wait: "Please wait while we process your request",
        estimatedValue: "Estimated Property Value",
        confidence: "95% Confidence:",
        evaluateAnother: "Evaluate Another Property"
      },
      profile: {
        title: "My Profile",
        tokens: "Tokens Left",
        history: "Saved Valuations",
        language: "Interface Language",
        logout: "Log Out",
        guest: "Guest User"
      }
    }
  },
  uk: {
    translation: {
      language: { select: "Оберіть мову" },
      nav: { home: "Головна", valuation: "Оцінка", login: "Увійти" },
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
        createAccount: "Створити акаунт"
      },
      valuation: {
        back: "← Назад",
        title: "Деталі нерухомості",
        subtitle: "Введіть інформацію про об'єкт для точної оцінки.",
        district: "Оберіть мікрорайон",
        distCenter: "Центр",
        distBam: "Бам",
        distBozdosh: "Боздош",
        distShahta: "Шахта",
        area: "Площа у кв. метрах (напр., 85)",
        rooms: "Кількість кімнат (напр., 3)",
        floor: "Поверх (напр., 5)",
        renovation: "Стан ремонту (або завантажте фото)",
        renoNew: "Новобудова",
        renoRenovated: "Свіжий ремонт",
        renoGood: "Хороший стан",
        renoNeedsWork: "Потребує ремонту",
        renoPoor: "Поганий стан",
        uploadPhoto: "Завантажте фото для ШІ-оцінки",
        dragPhoto: "Перетягніть або натисніть для вибору",
        calculate: "Розрахувати ціну"
      },
      result: {
        analyzing: "ШІ аналізує дані нерухомості...",
        wait: "Будь ласка, зачекайте, поки ми обробляємо ваш запит",
        estimatedValue: "Орієнтовна вартість нерухомості",
        confidence: "95% Довірчий інтервал:",
        evaluateAnother: "Оцінити інший об'єкт"
      },
      profile: {
        title: "Мій профіль",
        tokens: "Залишок токенів",
        history: "Збережені оцінки",
        language: "Мова інтерфейсу",
        logout: "Вийти з акаунту",
        guest: "Гість"
      }
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: "en",
    fallbackLng: "en",
    interpolation: { escapeValue: false }
  });

export default i18n;