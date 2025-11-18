import React, { useState } from "react";
import { message } from "antd";
import { useCreateBlogMutation } from "../../redux/Api/blogApi";
import { useTranslation } from "../../i18n";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

const CreateBlog = ({ onCancel }) => {
  const { t } = useTranslation();
  const [featured, setFeatured] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [coverImg, setCoverImg] = useState(null);
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [createBlog] = useCreateBlogMutation();

  const handleImgChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCoverImg(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      message.error(t("createBlog.messages.titleContentRequired"));
      return;
    }
    try {
      setSubmitting(true);
      const excerpt = content.trim().slice(0, 140);
      let payload;
      if (coverImg) {
        const fd = new FormData();
        fd.append("title", title.trim());
        fd.append("excerpt", excerpt);
        fd.append("body", content);
        fd.append("featured", String(featured));
        // Use excerpt as category value per requirement
        fd.append("category", excerpt);
        fd.append("image", coverImg);
        payload = fd;
      } else {
        payload = {
          title: title.trim(),
          excerpt,
          body: content,
          image: "",
          // Use excerpt as category value per requirement
          category: excerpt,
          featured,
        };
      }
      const res = await createBlog(payload).unwrap();
      message.success(
        res?.message || t("createBlog.messages.blogCreatedSuccess")
      );
      // reset form
      setFeatured(false);
      setTitle("");
      setCategory("");
      setCoverImg(null);
      setContent("");
      if (onCancel) onCancel();
    } catch (err) {
      const apiMsg =
        err?.data?.message ||
        err?.error ||
        t("createBlog.messages.createFailed");
      const lower = String(apiMsg).toLowerCase();
      if (
        lower.includes("already exists") ||
        lower.includes("duplicate") ||
        lower.includes("slug")
      ) {
        message.error(t("createBlog.messages.duplicateTitle"));
      } else {
        message.error(apiMsg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-b-lg shadow-sm border mx-5 px-5 border-[#E2E8F0] overflow-x-auto ">
      <form
        className="w-[1000px] mx-auto bg-white rounded-lg p-8"
        onSubmit={handleSubmit}
      >
        <div className="mb-6">
          <label className="block font-semibold mb-2">
            {t("createBlog.form.blogTitle")}
          </label>
          <input
            type="text"
            className="w-full border-2 border-[#f3f3f3] rounded px-3 py-2 bg-[#fafbfc] focus:outline-none focus:border-[#6033E4] text-gray-400"
            placeholder={t("createBlog.form.placeholders.blogTitle")}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <div className="mb-6">
          <label className="block font-semibold mb-2">
            {t("createBlog.form.category")}
          </label>
          <input
            type="text"
            className="w-full border-2 border-[#f3f3f3] rounded px-3 py-2 bg-[#fafbfc] focus:outline-none focus:border-[#6033E4] text-gray-400"
            placeholder={t("createBlog.form.placeholders.category")}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          />
        </div>
        <div className="mb-6">
          <label className="block font-semibold mb-2">
            {t("blog.shortDetails")}
          </label>
          <input
            type="text"
            className="w-full border-2 border-[#f3f3f3] rounded px-3 py-2 bg-[#fafbfc] focus:outline-none focus:border-[#6033E4] text-gray-400"
            placeholder={t("blog.shortDetailsPlaceholder")}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            maxLength={140}
          />
        </div>
        <div className="mb-6">
          <label className="block font-semibold mb-2">
            {t("createBlog.form.uploadCoverImage")}
          </label>
          <div className="flex items-center gap-3">
            <input
              type="file"
              accept="image/png, image/jpeg"
              onChange={handleImgChange}
              className="border px-2 py-1 rounded"
            />
            <span className="text-xs text-gray-500">
              {t("createBlog.form.acceptedFormats")}
            </span>
          </div>
        </div>
        <div className="mb-6">
          <label className="block font-semibold mb-2">
            {t("blog.content")}
          </label>
          <div className="h-[350px] overflow-y-auto">
            <ReactQuill
              className="bg-[#fafbfc] border-2 border-[#f3f3f3] rounded min-h-[150px] h-full"
              theme="snow"
              value={content}
              onChange={setContent}
              style={{ minHeight: "150px", height: "100%" }}
            />
          </div>
        </div>
        <div className="flex gap-4 mt-8">
          <button
            type="button"
            className="border-2 border-[#6033E4] text-[#6033E4] py-2 px-8 rounded font-medium hover:bg-gray-50"
            onClick={onCancel}
          >
            {t("createBlog.buttons.cancel")}
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="bg-[#6033E4] disabled:opacity-60 text-white py-2 px-8 rounded font-medium hover:bg-[#2d0563]"
          >
            {submitting
              ? t("createBlog.buttons.publishing")
              : t("createBlog.buttons.publishBlog")}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateBlog;
