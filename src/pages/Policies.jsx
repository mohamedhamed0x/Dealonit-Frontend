import { Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";

const policyContent = {
  terms: {
    ar: {
      title: "الشروط والأحكام",
      intro:
        "باستخدام منصة DealOnIt ونشر إعلانك، توافق على الالتزام بالشروط التالية:",
      sections: [
        {
          title: "الإعلانات والمحتوى",
          text: "تأكد من دقة وصف السلعة وسعرها وحالتها، وأن لديك الحق في نشر الصور والمعلومات التي تضيفها. لا تنشر إعلانات مخالفة للأنظمة أو تتعلق بسلع محظورة.",
        },
        {
          title: "التعامل بين المستخدمين",
          text: "المنصة وسيلة لعرض الإعلانات والتواصل بين المستخدمين. يتحمل البائع والمشتري مسؤولية التحقق من السلعة والاتفاق على تفاصيل البيع والتسليم.",
        },
        {
          title: "إدارة الإعلانات",
          text: "قد تتم مراجعة الإعلانات أو رفضها أو حذفها إذا خالفت هذه الشروط أو أضرت بالمستخدمين أو بالمنصة.",
        },
      ],
    },
    en: {
      title: "Terms of Use",
      intro:
        "By using DealOnIt and publishing a listing, you agree to follow these terms:",
      sections: [
        {
          title: "Listings and content",
          text: "Keep the item description, price, and condition accurate, and only post information and photos you have the right to use. Do not list items that are unlawful or prohibited.",
        },
        {
          title: "Transactions between users",
          text: "The platform helps users discover listings and communicate. Buyers and sellers are responsible for checking the item and agreeing on the sale and delivery details.",
        },
        {
          title: "Listing moderation",
          text: "Listings may be reviewed, rejected, or removed if they violate these terms or put users or the platform at risk.",
        },
      ],
    },
  },
  privacy: {
    ar: {
      title: "سياسة الخصوصية",
      intro:
        "توضح هذه السياسة بإيجاز كيفية التعامل مع المعلومات التي تقدمها عند استخدام DealOnIt:",
      sections: [
        {
          title: "المعلومات التي تقدمها",
          text: "قد تقدم معلومات الحساب عند التسجيل، ومعلومات السلعة والصور عند إنشاء إعلان. نستخدم هذه المعلومات لتشغيل الحسابات والإعلانات والميزات المرتبطة بها.",
        },
        {
          title: "المعلومات الظاهرة في الإعلانات",
          text: "يمكن لمستخدمي المنصة مشاهدة محتوى الإعلان الذي تنشره، بما في ذلك الصور والتفاصيل التي تضيفها. لا تضع في الإعلان معلومات شخصية أو مالية حساسة.",
        },
        {
          title: "إدارة معلومات إعلانك",
          text: "راجع محتوى إعلانك قبل نشره، واستخدم ميزات الحساب المتاحة لتعديل إعلاناتك أو حذفها عند الحاجة.",
        },
      ],
    },
    en: {
      title: "Privacy Policy",
      intro:
        "This policy briefly explains how information you provide is handled when using DealOnIt:",
      sections: [
        {
          title: "Information you provide",
          text: "You may provide account information when registering and item details or photos when creating a listing. This information is used to operate accounts, listings, and related features.",
        },
        {
          title: "Information shown in listings",
          text: "Other platform users can view the listing content you publish, including its photos and details. Do not include sensitive personal or financial information in a listing.",
        },
        {
          title: "Managing your listing information",
          text: "Review your listing before publishing and use the account features available to edit or delete your listings when needed.",
        },
      ],
    },
  },
};

const Policies = ({ page }) => {
  const { direction, language } = useLanguage();
  const content = policyContent[page][language === "ar" ? "ar" : "en"];
  const isArabic = language === "ar";

  return (
    <main
      className="min-h-screen bg-[#f4f7f6] p-4 py-10"
      dir={direction}
    >
      <article className="mx-auto max-w-3xl rounded-[2rem] bg-white p-8 shadow-xl shadow-gray-200/50 md:p-12">
        <h1 className="mb-4 text-3xl font-black text-gray-900">
          {content.title}
        </h1>
        <p className="mb-8 leading-7 text-gray-600">{content.intro}</p>

        <div className="space-y-6">
          {content.sections.map((section) => (
            <section key={section.title}>
              <h2 className="mb-2 text-lg font-bold text-gray-900">
                {section.title}
              </h2>
              <p className="leading-7 text-gray-600">{section.text}</p>
            </section>
          ))}
        </div>

        <nav
          aria-label={isArabic ? "صفحات السياسات" : "Policy pages"}
          className="mt-10 flex flex-wrap gap-4 border-t border-gray-100 pt-6 text-sm font-semibold"
        >
          <Link to="/terms" className="text-[#dc2626] underline">
            {isArabic ? "شروط الاستخدام" : "Terms of Use"}
          </Link>
          <Link to="/privacy" className="text-[#dc2626] underline">
            {isArabic ? "سياسة الخصوصية" : "Privacy Policy"}
          </Link>
        </nav>
      </article>
    </main>
  );
};

export default Policies;
