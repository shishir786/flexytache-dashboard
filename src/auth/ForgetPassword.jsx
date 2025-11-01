import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import BrandLogo from "../shared/BrandLogo";
import LoginLogo from "../assets/header/logo.png";
import { useForgotPasswordMutation } from "../redux/Api/adminApi";
import { setResetEmail } from "../redux/slices/resetPasswordSlice";
import { toast } from "react-toastify";

function ForgetPassword() {
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();

  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Reset error
    setEmailError("");

    // Validate email
    if (!email) {
      setEmailError("Email is required");
      return;
    }

    if (!validateEmail(email)) {
      setEmailError("Please enter a valid email address");
      return;
    }

    try {
      const response = await forgotPassword({ email }).unwrap();

      if (response?.success) {
        // Store email in Redux store
        dispatch(setResetEmail(email));

        toast.success(
          response.message || "Verification code has been sent to your email"
        );
        // Navigate to verification page with email
        navigate("/verify-mail", { state: { email } });
      } else {
        toast.error(response?.message || "Failed to send verification code");
      }
    } catch (error) {
      console.error("Forgot password error:", error);
      const errorMsg = error?.data?.message || "Failed to process your request";
      toast.error(errorMsg);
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
            <h1 className="text-sm font-normal text-gray-600 text-start">
              Enter your email address to ger a verification code for resetting
              your password.
            </h1>
            <div>
              <h2 className="text-3xl font-bold  text-[#001C54] text-start">
                Forgot Password
              </h2>
              <input
                type="email"
                name="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@gmail.com"
                className={`w-full px-5 py-3 bg-white text-gray-600 border-2 rounded-md outline-none mt-3 placeholder:text-gray-600 ${
                  emailError ? "border-red-500" : "border-gray-200"
                }`}
                disabled={isLoading}
              />
              {emailError && (
                <p className="text-sm text-start text-red-500 font-medium">
                  {emailError}
                </p>
              )}
            </div>

            <div className="flex justify-center items-center text-white">
              <button
                type="submit"
                disabled={isLoading}
                className="whitespace-nowrap w-full bg-[#6033E4] text-white font-semibold py-3 rounded-lg shadow-lg cursor-pointer mt-5 disabled:opacity-70"
              >
                {isLoading ? "Sending..." : "Continue"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ForgetPassword;
