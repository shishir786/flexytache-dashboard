import React, { useEffect } from "react";
import { useTranslation } from "../../i18n";

export default function PayoutsComplete() {
  const { t } = useTranslation();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const session = params.get("session_id");

    // notify opener if available
    try {
      if (window.opener && !window.opener.closed) {
        window.opener.postMessage(
          { type: "stripe:checkout:complete", session_id: session },
          "*"
        );
      }
    } catch (err) {
      // ignore
    }

    // auto-close after 2 seconds
    const tId = setTimeout(() => {
      try {
        window.close();
      } catch (err) {
        // ignore
      }
    }, 2000);

    return () => clearTimeout(tId);
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-md text-center">
        <h2 className="text-2xl font-semibold text-[#6033E4] mb-3">
          {t("payouts.viewModal.title") || "Payment successful"}
        </h2>
        <p className="text-gray-700 mb-6">
          {t("payouts.messages.payoutApproved") ||
            "Thank you — payment completed."}
        </p>
        <div className="mx-auto w-20 h-20 rounded-full bg-[#00c896] flex items-center justify-center text-white text-3xl font-bold">
          ✓
        </div>
      </div>
    </div>
  );
}
