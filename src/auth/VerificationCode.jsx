import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  useVerifyResetOtpMutation,
  useResendResetOtpMutation,
} from "../redux/Api/adminApi";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import { setResetToken } from "../redux/slices/resetPasswordSlice";
import LoginLogo from "../assets/header/logo.png";
import { useTranslation } from "../i18n/useTranslation";

function VerificationCode() {
  const { t } = useTranslation();
  const [code, setCode] = useState(new Array(6).fill(""));
  const [email, setEmail] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const [verifyOtp, { isLoading }] = useVerifyResetOtpMutation();
  const [resendResetOtp, { isLoading: isResending }] =
    useResendResetOtpMutation();

  // Get email from Redux store
  const { email: storedEmail } = useSelector((state) => state.resetPassword);

  // Get email from location state or Redux store
  useEffect(() => {
    if (location.state?.email) {
      setEmail(location.state.email);
    } else if (storedEmail) {
      setEmail(storedEmail);
    } else {
      // Redirect to forgot-password if no email is provided
      navigate("/forgot-password");
    }
  }, [location, storedEmail, navigate]);

  const handleChange = (value, index) => {
    if (!isNaN(value)) {
      const newCode = [...code];
      newCode[index] = value;
      setCode(newCode);
      // Auto-focus next input
      if (value && index < 5) {
        const nextInput = document.getElementById(`code-${index + 1}`);
        if (nextInput) nextInput.focus();
      }
    }
  };

  const handleVerifyCode = async () => {
    const otp = code.join("");
    if (otp.length !== 6) {
      toast.error(t("verificationCode.messages.enterValidOtp"));
      return;
    }

    try {
      const response = await verifyOtp({
        email,
        otp,
      }).unwrap();

      if (response?.success) {
        // Store the token in Redux
        if (response.data?.resetToken) {
          dispatch(setResetToken(response.data.resetToken));
          toast.success(
            response.data?.message ||
              response?.message ||
              t("verificationCode.messages.otpVerified")
          );
          navigate("/resetPassword");
        } else {
          throw new Error(t("verificationCode.messages.noTokenReceived"));
        }
      } else {
        throw new Error(
          response?.message || t("verificationCode.messages.verificationFailed")
        );
      }
    } catch (error) {
      console.error("OTP verification error:", error);
      toast.error(
        error?.data?.message ||
          error?.message ||
          t("verificationCode.messages.verificationFailed")
      );
      // Clear the code on error
      setCode(new Array(6).fill(""));
      // Focus on first input
      document.getElementById("code-0")?.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      const prevInput = document.getElementById(`code-${index - 1}`);
      if (prevInput) {
        prevInput.focus();
      }
    }
  };

  // Handle paste event for OTP
  const handlePaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData("text/plain").trim();
    if (pasteData.length === 6 && !isNaN(pasteData)) {
      const newCode = pasteData.split("").slice(0, 6);
      setCode(newCode);
      // Focus on the last input
      document.getElementById(`code-${newCode.length - 1}`)?.focus();
    }
  };

  const handleResendOtp = async () => {
    if (!email) {
      toast.error(t("verificationCode.messages.emailNotFound"));
      navigate("/forgot-password");
      return;
    }

    try {
      const response = await resendResetOtp({ email }).unwrap();

      if (response?.success) {
        toast.success(
          response.message || t("verificationCode.messages.newCodeSent")
        );
        // Clear the current code
        setCode(new Array(6).fill(""));
        // Focus on first input
        document.getElementById("code-0")?.focus();
      } else {
        toast.error(
          response?.message || t("verificationCode.messages.resendFailed")
        );
      }
    } catch (error) {
      console.error("Resend OTP error:", error);
      const errorMsg =
        error?.data?.message ||
        error?.message ||
        t("verificationCode.messages.resendFailed");
      toast.error(errorMsg);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-white p-3 md:p-5">
      <div className="bg-white relative rounded-2xl px-4 md:px-5 py-8 md:py-12 w-full max-w-lg text-center shadow-lg">
        <div className="flex justify-center gap-5 items-center">
          <img
            src={LoginLogo}
            alt="Logo"
            className="w-16 h-16 object-contain"
          />
          <h2 className="text-2xl md:text-4xl font-semibold text-[#001C54]">
            Flexytâche
          </h2>
        </div>

        <p className="text-gray-600 mt-6 mb-8">
          {t("verificationCode.subtitle", { email })}
        </p>

        <div className="flex justify-center gap-2 my-6" onPaste={handlePaste}>
          {code.map((digit, index) => (
            <input
              key={index}
              id={`code-${index}`}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength="1"
              value={digit}
              onChange={(e) => handleChange(e.target.value, index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className="w-12 h-12 md:w-16 md:h-16 border-2 border-gray-200 rounded-lg text-2xl text-center focus:outline-none focus:border-[#6033E4] transition-colors"
              disabled={isLoading}
              autoComplete="one-time-code"
              autoFocus={index === 0}
            />
          ))}
        </div>

        <button
          onClick={handleVerifyCode}
          disabled={isLoading || isResending}
          className="w-full bg-[#6033E4] text-white py-3 rounded-lg font-medium text-lg disabled:opacity-70 hover:bg-[#4d2bb5] transition-colors"
        >
          {isLoading
            ? t("verificationCode.buttons.verifying")
            : t("verificationCode.buttons.verifyOtp")}
        </button>

        <p className="mt-6 text-gray-600">
          {t("verificationCode.messages.didntReceiveCode")}{" "}
          <button
            type="button"
            className="text-[#6033E4] font-medium hover:underline focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={handleResendOtp}
            disabled={isLoading || isResending}
          >
            {isResending
              ? t("verificationCode.buttons.resending")
              : t("verificationCode.buttons.resend")}
          </button>
        </p>
      </div>
    </div>
  );
}

export default VerificationCode;
