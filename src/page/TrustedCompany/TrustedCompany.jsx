import React, { useEffect, useState } from "react";
import PageHeading from "../../shared/PageHeading";
import { FiTrash2 } from "react-icons/fi";
import Modal from "antd/es/modal/Modal";
import {
  useCreateTrustedCompanyMutation,
  useGetTrustedCompaniesQuery,
  useDeleteTrustedCompanyMutation,
} from "../../redux/Api/trustedCompanyApi";
import { useTranslation } from "../../i18n";

export default function TrustedCompany() {
  const { t } = useTranslation();
  const [tableData, setTableData] = useState([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const { data, isLoading, error } = useGetTrustedCompaniesQuery({
    page,
    limit: pageSize,
  });
  const [createTrustedCompany, { isLoading: isCreating }] =
    useCreateTrustedCompanyMutation();
  const [deleteTrustedCompany, { isLoading: isDeleting }] =
    useDeleteTrustedCompanyMutation();

  useEffect(() => {
    // normalize data from API into tableData array
    const companies = Array.isArray(data)
      ? data
      : Array.isArray(data?.items)
      ? data.items
      : Array.isArray(data?.data?.trustedCompanies)
      ? data.data.trustedCompanies
      : Array.isArray(data?.data)
      ? data.data
      : [];
    const mapped = (companies || []).map((c, idx) => ({
      id: String(idx + 1).padStart(2, "0"),
      name: c.name || c.companyName || "",
      img: c.logo || c.icon || "",
      _id: c._id || c.id,
    }));
    setTableData(mapped);
  }, [data]);

  // Pagination
  const total = tableData.length;
  const totalPages = Math.ceil(total / pageSize) || 1;

  // Delete Modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteIdx, setDeleteIdx] = useState(null);

  const handleDeleteClick = (idx) => {
    setDeleteIdx(idx);
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    const item = typeof deleteIdx === "number" ? tableData[deleteIdx] : null;
    const id = item?._id;
    try {
      if (id) {
        await deleteTrustedCompany(id).unwrap();
      }
    } catch (e) {
      // optionally show error
    } finally {
      setDeleteModalOpen(false);
      setDeleteIdx(null);
    }
  };

  // (No edit functionality for trusted companies in this UI)

  // Add Modal
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addName, setAddName] = useState("");
  const [addImg, setAddImg] = useState("");
  const [addImgFile, setAddImgFile] = useState(null);

  const handleAddImgChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAddImgFile(file);
      const reader = new FileReader();
      reader.onload = (ev) => setAddImg(ev.target.result);
      reader.readAsDataURL(file);
    }
  };

  const handleAddCategory = async () => {
    if (!addName) return;
    try {
      let payload;
      if (addImgFile) {
        const form = new FormData();
        form.append("name", addName);
        form.append("logo", addImgFile);
        payload = form;
      } else {
        payload = { name: addName };
      }

      await createTrustedCompany(payload).unwrap();
      // After successful create, query invalidation will refresh the list
      setAddName("");
      setAddImg("");
      setAddImgFile(null);
      setAddModalOpen(false);
    } catch (e) {
      // optionally show error UI
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="rounded-t-lg mt-5 bg-[#6033E4] text-white py-3 flex flex-col md:flex-row justify-between items-start md:items-center mx-5 px-5 gap-4">
        <PageHeading
          title={t("trustedCompanies.title") || "Trusted Companies"}
        />
        <button
          className="bg-white text-[#6033E4] py-2 px-6 rounded-md hover:bg-gray-100"
          onClick={() => setAddModalOpen(true)}
        >
          {t("trustedCompanies.add") || "Add Trusted Company"}
        </button>
      </div>

      {/* Table */}
      <div className="mx-5 bg-white rounded-b-lg shadow-sm border p-4 border-[#E2E8F0] overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead>
            <tr className="text-xs text-[#6033E4] font-semibold uppercase text-left">
              <th className="py-3 px-2">
                {t("trustedCompanies.table.sId") || "S.ID"}
              </th>
              <th className="py-3 px-2">
                {t("trustedCompanies.table.company") || "Company"}
              </th>
              <th className="py-3 px-2">
                {t("trustedCompanies.table.logo") || "Logo"}
              </th>
              <th className="py-3 px-2 text-right">
                {t("trustedCompanies.table.action") || "Action"}
              </th>
            </tr>
          </thead>
          <tbody>
            {tableData
              .slice((page - 1) * pageSize, page * pageSize)
              .map((row, idx) => {
                const realIdx = (page - 1) * pageSize + idx;
                return (
                  <tr
                    key={row.id}
                    className="border-b hover:bg-gray-50 text-sm"
                  >
                    <td className="py-2 px-2">{row.id}</td>
                    <td className="py-2 px-2">{row.name}</td>
                    <td className="py-2 px-2">
                      {row.img ? (
                        <img
                          src={row.img}
                          alt="logo"
                          className="w-16 h-8 object-contain"
                        />
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="py-2 px-2 flex gap-2 items-center justify-end">
                      <button
                        className="text-[#ff5c5c] hover:bg-red-50 p-1 rounded"
                        onClick={() => handleDeleteClick(realIdx)}
                      >
                        <FiTrash2 size={18} />
                      </button>
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-2 text-xs text-[#6033E4] mt-2">
          <span>
            Showing {(page - 1) * pageSize + 1}-
            {Math.min(page * pageSize, total)} of {total}
          </span>
          <div className="flex items-center gap-2">
            <button
              className="w-6 h-6 flex items-center justify-center rounded bg-[#f3f3f3] text-[#6033E4]"
              onClick={() => setPage(page - 1)}
              disabled={page === 1}
            >
              {"<"}
            </button>
            {[...Array(totalPages).keys()].map((i) => (
              <button
                key={i}
                className={`w-6 h-6 flex items-center justify-center rounded ${
                  page === i + 1
                    ? "bg-[#6033E4] text-white"
                    : "bg-[#f3f3f3] text-[#6033E4]"
                }`}
                onClick={() => setPage(i + 1)}
              >
                {i + 1}
              </button>
            ))}
            <button
              className="w-6 h-6 flex items-center justify-center rounded bg-[#f3f3f3] text-[#6033E4]"
              onClick={() => setPage(page + 1)}
              disabled={page === totalPages}
            >
              {">"}
            </button>
            {[8, 30, 60, 120].map((size) => (
              <button
                key={size}
                className={`w-10 h-6 flex items-center justify-center rounded ${
                  pageSize === size
                    ? "bg-[#6033E4] text-white"
                    : "bg-[#f3f3f3] text-[#6033E4]"
                }`}
                onClick={() => {
                  setPageSize(size);
                  setPage(1);
                }}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Delete Modal */}
      <Modal
        open={deleteModalOpen}
        onCancel={() => setDeleteModalOpen(false)}
        footer={null}
        centered
        bodyStyle={{ borderRadius: 12, padding: 0 }}
        width={430}
      >
        <div className="p-8 flex flex-col items-center">
          <div className="text-xl font-bold text-center mb-8 text-[#18181B]">
            {t("trustedCompanies.deleteModal.title") ||
              "Delete trusted company?"}
          </div>
          <div className="flex gap-4 w-full justify-center">
            <button
              onClick={() => setDeleteModalOpen(false)}
              className="flex-1 border-2 border-[#6033E4] text-[#6033E4] py-2 rounded font-medium hover:bg-gray-50"
            >
              {t("trustedCompanies.deleteModal.cancel") || "Cancel"}
            </button>
            <button
              onClick={handleDeleteConfirm}
              className="flex-1 bg-[#ff5c5c] text-white py-2 rounded font-medium hover:bg-[#e53e3e]"
            >
              {t("trustedCompanies.deleteModal.confirm") || "Confirm"}
            </button>
          </div>
        </div>
      </Modal>

      {/* Add Modal */}
      <Modal
        open={addModalOpen}
        onCancel={() => setAddModalOpen(false)}
        footer={null}
        centered
        bodyStyle={{ borderRadius: 12 }}
        width={370}
      >
        <div className="p-4">
          <div className="mb-4">
            <label className="block font-semibold mb-2">
              {t("trustedCompanies.addModal.companyName") || "Company name"}
            </label>
            <input
              type="text"
              className="w-full border-2 border-[#ede7f6] rounded px-3 py-2 focus:outline-none focus:border-[#6033E4]"
              value={addName}
              onChange={(e) => setAddName(e.target.value)}
              placeholder={
                t("trustedCompanies.addModal.placeholders.companyName") ||
                "Company name"
              }
            />
          </div>
          <div className="mb-4">
            <label className="block font-semibold mb-2">
              {t("trustedCompanies.addModal.logo") || "Logo"}
            </label>
            <div
              className="w-full h-32 border-2 border-[#ede7f6] rounded flex flex-col items-center justify-center cursor-pointer bg-gray-50"
              onClick={() => document.getElementById("add-cat-img").click()}
            >
              {addImg ? (
                <img
                  src={addImg}
                  alt="logo"
                  className="w-16 h-16 object-contain mb-2"
                />
              ) : (
                <span className="text-gray-400">
                  {t("trustedCompanies.addModal.uploadLogo") || "Upload logo"}
                </span>
              )}
              <input
                id="add-cat-img"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAddImgChange}
              />
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={() => setAddModalOpen(false)}
              className="flex-1 border-2 border-[#6033E4] text-[#6033E4] py-2 rounded font-medium hover:bg-gray-50"
            >
              {t("trustedCompanies.addModal.cancel") || "Cancel"}
            </button>
            <button
              className="flex-1 bg-[#2d0563] text-white py-2 rounded font-medium hover:bg-[#6033E4] disabled:opacity-60"
              onClick={handleAddCategory}
              disabled={isCreating}
            >
              {t("trustedCompanies.addModal.save") || "Save"}
            </button>
          </div>
        </div>
      </Modal>
      {/* Edit functionality removed for trusted companies */}
    </div>
  );
}
