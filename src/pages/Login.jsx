import React, { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Mail,
  Lock,
  User,
  Phone,
  Eye,
  EyeOff,
  Loader2,
  LogIn,
  UserPlus,
  Unlock,
  Home,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import api from "../services/axios";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { getApiErrorMessage } from "../utils/apiError";
import OtpVerification from "../components/OtpVerification";
import {
  isValidSaudiPhone,
  normalizeSaudiPhone,
} from "../utils/saudiPhone";

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [pendingEmail, setPendingEmail] = useState("");

  const canvasRef = useRef(null);
  const navigate = useNavigate();
  const { getProfile } = useAuth();
  const { direction, t } = useLanguage();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  // --- كود الخلفية المتحركة (Particles) ---
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let particlesArray = [];
    const BRAND_RED = "#dc2626";
    const BRAND_RED_RGB = "220, 38, 38";

    const setCanvasSize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    let mouse = { x: null, y: null, radius: 150 };
    window.addEventListener("mousemove", (e) => {
      mouse.x = e.x;
      mouse.y = e.y;
    });

    class Particle {
      constructor(x, y, dx, dy, size) {
        this.x = x;
        this.y = y;
        this.dx = dx;
        this.dy = dy;
        this.size = size;
      }
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = BRAND_RED;
        ctx.fill();
      }
      update() {
        if (this.x > canvas.width || this.x < 0) this.dx = -this.dx;
        if (this.y > canvas.height || this.y < 0) this.dy = -this.dy;
        let dx = mouse.x - this.x;
        let dy = mouse.y - this.y;
        let distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < mouse.radius + this.size) {
          if (mouse.x < this.x && this.x < canvas.width - this.size * 10)
            this.x += 3;
          if (mouse.x > this.x && this.x > this.size * 10) this.x -= 3;
          if (mouse.y < this.y && this.y < canvas.height - this.size * 10)
            this.y += 3;
          if (mouse.y > this.y && this.y > this.size * 10) this.y -= 3;
        }
        this.x += this.dx;
        this.y += this.dy;
        this.draw();
      }
    }

    function init() {
      particlesArray = [];
      let n = (canvas.height * canvas.width) / 9000;
      for (let i = 0; i < n * 1.2; i++) {
        let size = Math.random() * 3 + 1;
        let x = Math.random() * (window.innerWidth - size * 2);
        let y = Math.random() * (window.innerHeight - size * 2);
        particlesArray.push(
          new Particle(
            x,
            y,
            Math.random() * 2 - 1,
            Math.random() * 2 - 1,
            size,
          ),
        );
      }
    }

    function connect() {
      for (let a = 0; a < particlesArray.length; a++) {
        for (let b = a; b < particlesArray.length; b++) {
          let dist =
            (particlesArray[a].x - particlesArray[b].x) ** 2 +
            (particlesArray[a].y - particlesArray[b].y) ** 2;
          if (dist < (canvas.width / 7) * (canvas.height / 7)) {
            let opacity = 1 - dist / 20000;
            ctx.strokeStyle = `rgba(${BRAND_RED_RGB}, ${opacity})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
            ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
            ctx.stroke();
          }
        }
      }
    }

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particlesArray.forEach((p) => p.update());
      connect();
      requestAnimationFrame(animate);
    }

    setCanvasSize();
    init();
    animate();
    window.addEventListener("resize", () => {
      setCanvasSize();
      init();
    });
    return () => window.removeEventListener("resize", setCanvasSize);
  }, []);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!isLogin && formData.password !== formData.confirmPassword)
      return setError(t("passwordMismatch"));
    if (!isLogin && !isValidSaudiPhone(normalizeSaudiPhone(formData.phone)))
      return setError(t("phoneInvalid"));

    setLoading(true);
    try {
      if (isLogin) {
        const res = await api.post("/auth/login", {
          email: formData.email.trim().toLowerCase(),
          password: formData.password,
        });

        const authData = res.data?.data || res.data || {};
        const { token, user } = authData;

        if (!token) {
          throw new Error("لم يتم إرجاع توكن بعد تسجيل الدخول");
        }

        localStorage.setItem("token", token);
        await getProfile();
        user?.role === "admin" ? navigate("/admin") : navigate("/listings");
        return;
      }

      await api.post("/auth/register", {
        name: formData.name,
        email: formData.email,
        phone: normalizeSaudiPhone(formData.phone),
        password: formData.password,
      });

      setError("");
      setPendingEmail(formData.email.trim().toLowerCase());
    } catch (err) {
      if (err?.response?.data?.code === "EMAIL_NOT_VERIFIED") {
        setError("");
        setPendingEmail(formData.email.trim().toLowerCase());
        return;
      }
      setError(getApiErrorMessage(err, t, "genericError"));
    } finally {
      setLoading(false);
    }
  };

  const handleOtpVerified = async () => {
    setLoading(true);
    try {
      const res = await api.post("/auth/login", {
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });
      const authData = res.data?.data || res.data || {};
      const { token, user } = authData;
      if (!token) throw new Error(t("genericError"));

      localStorage.setItem("token", token);
      await getProfile();
      user?.role === "admin" ? navigate("/admin") : navigate("/listings");
    } catch (err) {
      setPendingEmail("");
      setIsLogin(true);
      setError(getApiErrorMessage(err, t, "genericError"));
    } finally {
      setLoading(false);
    }
  };

  const handleOtpBack = () => {
    setPendingEmail("");
    setError("");
    setIsLogin(true);
  };

  return (
    <div
      className="relative min-h-screen w-full flex items-center justify-center overflow-hidden font-['Cairo'] px-3 py-6 sm:px-4 sm:py-8"
      dir={direction}
    >
      {/* خلفية الكانفاس */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 z-0 pointer-events-none"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 w-full max-w-[400px]"
      >
        <div className="flex items-center justify-between gap-2 sm:gap-3 mb-3 sm:mb-4">
          <Link
            to="/"
            className="max-w-[58%] sm:max-w-[65%]"
            aria-label="DealOnIt"
          >
            <img
              src="/logo.png"
              alt="DealOnIt"
              className="h-10 sm:h-12 md:h-16 w-auto max-w-full object-contain bg-white/90 rounded-2xl px-2.5 py-1.5 sm:px-3 sm:py-2 shadow-sm"
            />
          </Link>
          <Link
            to="/listings"
            className="inline-flex items-center gap-1 sm:gap-1.5 bg-white/90 hover:bg-white text-[#dc2626] font-bold text-[11px] sm:text-xs md:text-sm px-3 py-2 sm:px-4 sm:py-2.5 rounded-2xl shadow-sm border border-white/60 transition-colors shrink-0"
          >
            <Home size={16} />
            <span>{t("home")}</span>
          </Link>
        </div>
        <div className="bg-white/90 backdrop-blur-md rounded-[20px] sm:rounded-[24px] shadow-[0_20px_60px_rgba(0,0,0,0.1)] border border-white/50 p-5 sm:p-8 md:p-10 text-center">
          {pendingEmail ? (
            <OtpVerification
              email={pendingEmail}
              initialCooldown={60}
              onVerified={handleOtpVerified}
              onBack={handleOtpBack}
            />
          ) : (
            <>
          {/* أيقونة البراند */}
          <motion.div
            whileHover={{ rotate: 0, scale: 1.1 }}
            className="w-14 h-14 sm:w-[70px] sm:h-[70px] bg-[#dc2626] text-white rounded-[16px] sm:rounded-[18px] flex items-center justify-center mx-auto mb-4 sm:mb-5 shadow-lg shadow-red-200 -rotate-12 transition-transform"
          >
            <Unlock size={28} className="sm:hidden" />
            <Unlock size={32} className="hidden sm:block" />
          </motion.div>

          {/* زر التبديل الاحترافي */}
          <div className="relative flex bg-[#dc2626]/10 p-1 rounded-full mb-5 sm:mb-8 h-[46px] sm:h-[50px] items-center">
            <motion.div
              animate={{
                x: isLogin ? 0 : direction === "rtl" ? "-100%" : "100%",
              }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="absolute top-1 bottom-1 start-1 w-[calc(50%-4px)] bg-[#dc2626] rounded-full shadow-lg"
            />
            <button
              type="button"
              onClick={() => {
                setIsLogin(true);
                setError("");
              }}
              className={`relative z-10 flex-1 text-xs sm:text-[14.5px] font-bold transition-colors py-2.5 ${isLogin ? "text-white" : "text-[#dc2626]"}`}
            >
              {t("loginTab")}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsLogin(false);
                setError("");
              }}
              className={`relative z-10 flex-1 text-xs sm:text-[14.5px] font-bold transition-colors py-2.5 ${!isLogin ? "text-white" : "text-[#dc2626]"}`}
            >
              {t("registerTab")}
            </button>
          </div>

          <h2 className="text-lg sm:text-xl font-bold text-[#2d3436] mb-2">
            {isLogin ? t("loginTab") : t("newAccount")}
          </h2>
          <p className="text-gray-400 text-xs sm:text-sm mb-4 sm:mb-6">
            {isLogin ? t("accountTagline") : t("registerTagline")}
          </p>

          {/* الفورمات مع أنيميشن الارتفاع */}
          <form onSubmit={handleSubmit} className="space-y-3.5 sm:space-y-4 text-start">
            <AnimatePresence mode="wait">
              <motion.div
                key={isLogin ? "login" : "signup"}
                initial={{ opacity: 0, x: isLogin ? 20 : -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: isLogin ? -20 : 20 }}
                transition={{ duration: 0.3 }}
              >
                {!isLogin && (
                  <div className="relative mb-3.5 sm:mb-4">
                    <User
                      className="absolute start-3.5 sm:start-4 top-1/2 -translate-y-1/2 text-gray-400"
                      size={18}
                    />
                    <input
                      type="text"
                      name="name"
                      autoComplete="name"
                      placeholder={t("fullName")}
                      required
                      className="w-full min-w-0 bg-white border-2 border-gray-100 ps-11 sm:ps-12 pe-4 py-3 sm:py-3.5 rounded-[12px] text-base sm:text-sm focus:border-[#dc2626] outline-none transition-all"
                      onChange={handleChange}
                    />
                  </div>
                )}

                <div className="relative mb-3.5 sm:mb-4">
                  <Mail
                    className="absolute start-3.5 sm:start-4 top-1/2 -translate-y-1/2 text-gray-400"
                    size={18}
                  />
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    placeholder={t("email")}
                    required
                    className="w-full min-w-0 bg-white border-2 border-gray-100 ps-11 sm:ps-12 pe-4 py-3 sm:py-3.5 rounded-[12px] text-base sm:text-sm focus:border-[#dc2626] outline-none transition-all"
                    onChange={handleChange}
                  />
                </div>

                {!isLogin && (
                  <div className="relative mb-3.5 sm:mb-4">
                    <Phone
                      className="absolute start-3.5 sm:start-4 top-1/2 -translate-y-1/2 text-gray-400"
                      size={18}
                    />
                    <input
                      type="tel"
                      name="phone"
                      inputMode="numeric"
                      autoComplete="tel"
                      maxLength={10}
                      pattern="05[0-9]{8}"
                      placeholder={t("phonePlaceholder")}
                      required
                      className="w-full min-w-0 bg-white border-2 border-gray-100 ps-11 sm:ps-12 pe-4 py-3 sm:py-3.5 rounded-[12px] text-base sm:text-sm focus:border-[#dc2626] outline-none transition-all"
                      onChange={handleChange}
                    />
                  </div>
                )}

                <div className="relative mb-3.5 sm:mb-4">
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute start-3.5 sm:start-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#dc2626] z-20 p-1"
                    aria-label={t("password")}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    autoComplete={isLogin ? "current-password" : "new-password"}
                    placeholder={t("password")}
                    required
                    className="w-full min-w-0 bg-white border-2 border-gray-100 ps-11 sm:ps-12 pe-4 py-3 sm:py-3.5 rounded-[12px] text-base sm:text-sm focus:border-[#dc2626] outline-none transition-all"
                    onChange={handleChange}
                  />
                </div>

                {!isLogin && (
                  <div className="relative mb-3.5 sm:mb-4">
                    <Lock
                      className="absolute start-3.5 sm:start-4 top-1/2 -translate-y-1/2 text-gray-400"
                      size={18}
                    />
                    <input
                      type="password"
                      name="confirmPassword"
                      autoComplete="new-password"
                      placeholder={t("confirmPassword")}
                      required
                      className="w-full min-w-0 bg-white border-2 border-gray-100 ps-11 sm:ps-12 pe-4 py-3 sm:py-3.5 rounded-[12px] text-base sm:text-sm focus:border-[#dc2626] outline-none transition-all"
                      onChange={handleChange}
                    />
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {error && (
              <p
                role="alert"
                className="text-[#dc2626] text-xs font-bold break-words leading-relaxed"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#dc2626] hover:bg-[#b91c1c] text-white font-bold py-3.5 sm:py-4 rounded-[12px] text-sm sm:text-base transition-all flex items-center justify-center gap-2 shadow-lg shadow-red-100 relative overflow-hidden group disabled:opacity-70 touch-manipulation"
            >
              <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500" />
              {loading ? (
                <Loader2 className="animate-spin" size={20} />
              ) : isLogin ? (
                <>
                  <span>{t("loginPlatform")}</span>
                  <LogIn size={18} />
                </>
              ) : (
                <>
                  <span>{t("createAccount")}</span>
                  <UserPlus size={18} />
                </>
              )}
            </button>
          </form>

          {/* روابط التذييل */}
          <div className="mt-5 sm:mt-6 flex flex-col sm:flex-row gap-2 sm:gap-3 items-center justify-between text-[11px] sm:text-xs text-center">
            {isLogin ? (
              <>
                <Link
                  to="/forgot-password"
                  className="text-[#dc2626] font-bold hover:underline"
                >
                  {t("forgotPassword")}
                </Link>
                <span className="text-gray-400">
                  {t("noAccount")}{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setIsLogin(false);
                      setError("");
                    }}
                    className="text-[#dc2626] font-bold hover:underline"
                  >
                    {t("registerNow")}
                  </button>
                </span>
              </>
            ) : (
              <span className="w-full text-center text-gray-400">
                {t("haveAccount")}{" "}
                <button
                  type="button"
                  onClick={() => {
                    setIsLogin(true);
                    setError("");
                  }}
                  className="text-[#dc2626] font-bold hover:underline"
                >
                  {t("loginNow")}
                </button>
              </span>
            )}
          </div>
            </>
          )}
        </div>

        <p className="text-center text-gray-300 text-[10px] mt-5 sm:mt-8 font-bold tracking-[1px] sm:tracking-[2px] uppercase">
          Powered by DealOnIt &copy; {new Date().getFullYear()}
        </p>
      </motion.div>
    </div>
  );
};

export default AuthPage;
