import { useEffect, useState } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import PageHeading from "../../shared/PageHeading";
import { message } from "antd";
import { useGetAdminPrivacyPolicyQuery, useUpdateAdminPrivacyPolicyMutation } from "../../redux/Api/settingApi";
import { useTranslation } from "../../i18n/useTranslation";

function PrivacyPolicy() {
  const { t } = useTranslation();
  const [content, setContent] = useState("");
  const { data: policy, isLoading } = useGetAdminPrivacyPolicyQuery();
  const [updatePolicy, { isLoading: saving }] = useUpdateAdminPrivacyPolicyMutation();

  useEffect(() => {
    if (policy) {
      // support either plain string or object with content/text/html
      const initial =
        typeof policy === "string"
          ? policy
          : policy?.content || policy?.text || policy?.html || "";
      setContent(initial);
    }
  }, [policy]);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      console.log("Selected file:", file);
    }
  };

  // Save Handler
  const handleSave = async () => {
    try {
      await updatePolicy({ content }).unwrap();
      message.success(t("settings.privacyPolicy.updateSuccess"));
    } catch (err) {
      const data = err?.data;
      const msg =
        typeof data === "string" && data.trim()
          ? data
          : data?.message || err?.error || t("settings.privacyPolicy.updateFailed");
      message.error(msg);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="rounded-t-lg mt-5 bg-[#6033E4] text-white py-3 flex flex-row justify-between items-center mx-5 px-5">
        <PageHeading title={t("settings.privacyPolicy.title")} />
      </div>

      {/* Editor */}
      <div className="mx-5 bg-white rounded-b-lg shadow p-5 h-full">
        {isLoading ? (
          <div className="text-sm text-gray-500">{t("settings.privacyPolicy.loading")}</div>
        ) : null}
        <ReactQuill
          style={{ minHeight: "400px", fontSize: "18px" }}
          theme="snow"
          value={content}
          onChange={setContent}
        />
        <div className="flex justify-end mt-4">
          {/* <button
            className="bg-[#6033E4] text-white px-6 py-2 rounded disabled:opacity-60"
            onClick={handleSave}
            disabled={saving}
          >
            Save Policy
          </button> */}
        </div>
      </div>

      {/* Upload + Save */}
      <div className="text-center mx-5 py-5">
        <div className="mt-6 flex items-center justify-center">

          {/* Save Button */}
          <button
            onClick={handleSave}
            className="bg-[#6033E4] text-white font-semibold px-6 py-2 rounded transition duration-200 hover:bg-[#0250a3]"
          >
            {t("settings.privacyPolicy.saveChanges")}
          </button>
        </div>
      </div>
    </div>
  );
}

export default PrivacyPolicy;
