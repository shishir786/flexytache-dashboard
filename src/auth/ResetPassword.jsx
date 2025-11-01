import "antd/dist/reset.css";
import { useState } from "react";
import { IoEyeOffOutline, IoEyeOutline } from "react-icons/io5";
import { useNavigate } from "react-router-dom";
import LoginLogo from "../assets/header/logo.png";
import { useResetPasswordMutation } from "../redux/Api/adminApi";
import { toast } from "react-toastify";
import { useSelector, useDispatch } from "react-redux";
import { clearResetToken } from "../redux/slices/resetPasswordSlice";
import { useTranslation } from "../i18n/useTranslation";

const ResetPassword = () => {
  const { t } = useTranslation();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    newPassword: "",
    confirmPassword: "",
  });
  const navigate = useNavigate();
  const [resetPassword, { isLoading }] = useResetPasswordMutation();
  const dispatch = useDispatch();
  const resetToken = useSelector((state) => state.resetPassword.resetToken);
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    const { newPassword, confirmPassword } = formData;
    if (!newPassword || !confirmPassword) {
      toast.error(t("resetPassword.messages.fillBothFields"));
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error(t("resetPassword.messages.passwordsDoNotMatch"));
      return;
    }
    try {
      const res = await resetPassword({
        resetToken,
        newPassword,
        confirmPassword,
      }).unwrap();
      if (res?.success) {
        toast.success(
          res?.message ||
            res?.data?.message ||
            t("resetPassword.messages.resetSuccess")
        );
        dispatch(clearResetToken());
        navigate("/login");
      } else {
        toast.error(res?.message || t("resetPassword.messages.resetFailed"));
      }
    } catch (error) {
      toast.error(
        error?.data?.message ||
          error?.message ||
          t("resetPassword.messages.resetFailed")
      );
    }
  };
  return (
    <div className="flex justify-center items-center min-h-screen bg-white p-3 md:p-5">
      <div className="bg-white relative rounded-2xl px-4 md:px-5 py-8 md:py-12 w-full max-w-lg md:max-w-2xl text-center">
        <div className="flex justify-center gap-5 items-center">
          <img src={LoginLogo} alt="Logo" />
          <h2 className="text-2xl md:text-4xl ipad-landscape:text-[48px] font-semibold text-[#001C54] mt-4">
            Flexytâche
          </h2>
        </div>
        <div className="max-w-sm md:max-w-xl items-center mx-auto mt-5">
          <form className="space-y-5" onSubmit={handleSubmit}>
            <h1 className="text-3xl text-start font-medium text-[#001C54]">
              {t("resetPassword.title")}
            </h1>

            <div className="w-full">
              <label className="text-xl text-gray-800 mb-2 flex justify-start text-start">
                {t("resetPassword.form.newPassword")}
              </label>
              <div className="w-full relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="newPassword"
                  value={formData.newPassword}
                  onChange={handleChange}
                  placeholder={t("resetPassword.form.placeholder")}
                  className="w-full px-5 py-3 bg-white text-gray-600 border-2 border-[#001C54] rounded-md outline-none mt-5 placeholder:text-gray-600"
                  required
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 flex items-center text-[#001C54]"
                >
                  {showPassword ? (
                    <IoEyeOffOutline className="w-5 h-5 text-[#FF914C]" />
                  ) : (
                    <IoEyeOutline className="w-5 h-5 text-[#001C54]" />
                  )}
                </button>
              </div>
            </div>
            <div className="w-full">
              <label className="text-xl text-gray-800 mb-2 flex justify-start text-start">
                {t("resetPassword.form.confirmPassword")}
              </label>
              <div className="w-full relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder={t("resetPassword.form.placeholder")}
                  className="w-full px-5 py-3 bg-white text-gray-600 border-2 border-[#001C54] rounded-md outline-none mt-5 placeholder:text-gray-600"
                  required
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 flex items-center text-[#001C54]"
                >
                  {showPassword ? (
                    <IoEyeOffOutline className="w-5 h-5 text-[#001C54]" />
                  ) : (
                    <IoEyeOutline className="w-5 h-5 text-[#001C54]" />
                  )}
                </button>
              </div>
            </div>
            <div className="flex justify-center items-center text-white">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-[#6033E4] font-semibold py-3 px-6 rounded-lg shadow-lg cursor-pointer mt-5 disabled:opacity-70"
              >
                {isLoading
                  ? t("resetPassword.buttons.saving")
                  : t("resetPassword.buttons.savePassword")}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
