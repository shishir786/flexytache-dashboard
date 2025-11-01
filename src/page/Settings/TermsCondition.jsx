import { useEffect, useState } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import PageHeading from "../../shared/PageHeading";
import { message } from "antd";
import { useGetAdminTermsConditionsQuery, useUpdateAdminTermsConditionsMutation } from "../../redux/Api/settingApi";
import { useTranslation } from "../../i18n/useTranslation";

function TermsCondition() {
  const { t } = useTranslation();
  const [content, setContent] = useState("");
  const { data: terms, isLoading } = useGetAdminTermsConditionsQuery();
  const [updateTerms, { isLoading: saving }] = useUpdateAdminTermsConditionsMutation();

  useEffect(() => {
    if (terms) {
      const initial =
        typeof terms === "string" ? terms : terms?.content || terms?.text || terms?.html || "";
      setContent(initial);
    }
  }, [terms]);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      console.log("Selected file:", file);
    }
  };

  // Save Handler
  const handleSave = async () => {
    try {
      await updateTerms({ content }).unwrap();
      message.success(t("settings.termsCondition.updateSuccess"));
    } catch (err) {
      const data = err?.data;
      const msg =
        typeof data === "string" && data.trim()
          ? data
          : data?.message || err?.error || t("settings.termsCondition.updateFailed");
      message.error(msg);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="rounded-t-lg mt-5 bg-[#6033E4] text-white py-3 flex flex-row justify-between items-center mx-5 px-5">
        <PageHeading title={t("settings.termsCondition.title")} />
      </div>

      {/* Editor */}
      <div className="mx-5 bg-white rounded-b-lg shadow p-5 h-full">
        {isLoading ? (
          <div className="text-sm text-gray-500">{t("settings.termsCondition.loading")}</div>
        ) : null}
        <ReactQuill
          style={{ minHeight: "400px", fontSize: "18px" }}
          theme="snow"
          value={content}
          onChange={setContent}
        />
      </div>

      {/* Upload + Save */}
      <div className="text-center mx-5 py-5">
        <div className="mt-6 flex items-center justify-center">
          {/* Save Button */}
          <button
            onClick={handleSave}
            disabled={saving}
            className="bg-[#6033E4] text-white font-semibold px-6 py-2 rounded transition duration-200 hover:bg-[#0250a3] disabled:opacity-60"
          >
            {t("settings.termsCondition.saveChanges")}
          </button>
        </div>
      </div>
    </div>
  );
}

export default TermsCondition;
