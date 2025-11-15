import React, { useEffect, useState } from "react";
import Modal from "antd/es/modal/Modal";
import { FaRegEye } from "react-icons/fa";
import { useGetAllGatewayTransactionsQuery } from "../../redux/Api/transactionsApi";
import { useTranslation } from "../../i18n";
import { message } from "antd";

export default function AllGatewayTransactions() {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const pageSize = 20;

  const { data, isLoading } = useGetAllGatewayTransactionsQuery({
    page,
    limit: pageSize,
  });
  const items = data?.items || [];
  const pagination = data?.pagination || {
    currentPage: 1,
    totalPages: 1,
    totalTransactions: 0,
    limit: pageSize,
  };
  const totalPages = pagination.totalPages || 1;

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) setPage(newPage);
  };

  const handleView = (row) => {
    setSelectedRow(row);
    setModalOpen(true);
  };

  const getAuthToken = () => {
    if (typeof document === "undefined") return null;
    const getCookie = (name) => {
      const match = document.cookie.match(
        new RegExp(
          "(?:^|; )" +
            name.replace(/([.$?*|{}()\[\]\\\/\+^])/g, "\\$1") +
            "=([^;]*)"
        )
      );
      return match ? decodeURIComponent(match[1]) : null;
    };
    const cookieToken = getCookie("accessToken") || getCookie("token");
    const lsToken =
      typeof localStorage !== "undefined"
        ? localStorage.getItem("accessToken") || localStorage.getItem("token")
        : null;
    return cookieToken || lsToken;
  };

  const handleExport = async () => {
    try {
      const baseUrl =
        import.meta.env.VITE_API_URL ||
        "https://dalilarehan-backend.onrender.com/api/v1";
      const token = getAuthToken();
      message.loading({
        content: t("earning.table.messages.preparingExport"),
        key: "export",
      });
      const res = await fetch(`${baseUrl}/payment/admin/download.xlsx`, {
        method: "GET",
        headers: {
          Accept:
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/octet-stream, */*",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      if (!res.ok) throw new Error(`Export failed: ${res.status}`);
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `gateway_transactions.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      message.success({
        content: t("earning.table.messages.exportDownloaded"),
        key: "export",
        duration: 2,
      });
    } catch (e) {
      console.error(e);
      message.error({
        content: t("earning.table.messages.exportFailed"),
        key: "export",
      });
    }
  };

  return (
    <div className="relative">
      {/* Export button positioned top-right to match header placement */}
      <div className="absolute right-6 top-3">
        <button
          className="bg-[#7b3ff0] text-white px-4 py-1 rounded-full hover:bg-[#662ed6] shadow-md text-sm"
          onClick={handleExport}
        >
          {t("earning.buttons.exportGateway")}
        </button>
      </div>
      <div className="pt-10 bg-white rounded-b-lg shadow-sm border border-t-0 border-[#E2E8F0] overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead>
            <tr className="text-xs text-gray-500 uppercase text-left">
              <th className="py-3 px-2">{t("earning.table.headers.no")}</th>
              <th className="py-3 px-2">
                {t("earning.table.headers.payableName")}
              </th>
              <th className="py-3 px-2">
                {t("earning.table.headers.payableEmail")}
              </th>
              <th className="py-3 px-2">
                {t("earning.table.headers.paymentIntent")}
              </th>
              <th className="py-3 px-2">{t("earning.table.headers.amount")}</th>
              <th className="py-3 px-2">
                {t("earning.table.headers.description")}
              </th>
              <th className="py-3 px-2">{t("earning.table.headers.method")}</th>
              <th className="py-3 px-2">{t("earning.table.headers.status")}</th>
              <th className="py-3 px-2">
                {t("earning.table.headers.country")}
              </th>
              <th className="py-3 px-2">{t("earning.table.headers.date")}</th>
              <th className="py-3 px-2">{t("earning.table.headers.action")}</th>
            </tr>
          </thead>
          <tbody>
            {items.length > 0 &&
              items.map((tx, idx) => {
                const row = {
                  id: idx + 1 + (page - 1) * pageSize,
                  payableName: tx.payable_name || (tx.userId?.name ?? "-"),
                  payableEmail: tx.payable_email || "-",
                  paymentIntent: tx.payment_intent || tx.paymentIntent || "-",
                  amount: `${tx.currency ? tx.currency.toUpperCase() : ""} ${
                    tx.price ?? tx.amount ?? 0
                  }`,
                  description: tx.description || "",
                  method: tx.paymentmethod || tx.payment_method || "",
                  status: tx.payment_status || tx.status || "",
                  country: tx.country || "",
                  date: tx.createdAt
                    ? new Date(tx.createdAt).toLocaleString()
                    : "",
                  raw: tx,
                };

                return (
                  <tr
                    key={tx._id || idx}
                    className="border-b hover:bg-gray-50 text-sm"
                  >
                    <td className="py-2 px-2">
                      {row.id.toString().padStart(2, "0")}
                    </td>
                    <td className="py-2 px-2">{row.payableName}</td>
                    <td className="py-2 px-2">{row.payableEmail}</td>
                    <td className="py-2 px-2">{row.paymentIntent}</td>
                    <td className="py-2 px-2 font-semibold">{row.amount}</td>
                    <td className="py-2 px-2">{row.description}</td>
                    <td className="py-2 px-2">{row.method}</td>
                    <td className="py-2 px-2">{row.status}</td>
                    <td className="py-2 px-2">{row.country}</td>
                    <td className="py-2 px-2">{row.date}</td>
                    <td className="py-2 px-2 flex gap-2">
                      <button
                        className="text-[#6033E4] hover:text-blue-700 p-1"
                        onClick={() => handleView(row)}
                      >
                        <FaRegEye size={18} />
                      </button>
                    </td>
                  </tr>
                );
              })}

            {items.length === 0 && (
              <tr>
                <td
                  colSpan={11}
                  className="py-6 px-2 text-center text-sm text-gray-500"
                >
                  {t("earning.table.noGatewayTransactions")}
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {items.length > 0 && (
          <div className="flex items-center justify-between px-4 py-2 text-xs text-gray-500">
            <span>
              Page {pagination.currentPage} of {pagination.totalPages} | Total{" "}
              {pagination.totalTransactions}
            </span>
            <div className="flex items-center gap-2">
              <button
                className="w-6 h-6 flex items-center justify-center rounded bg-[#f3f3f3] text-[#6033E4]"
                onClick={() => handlePageChange(page - 1)}
                disabled={page === 1}
              >
                {"<"}
              </button>
              {[...Array(Math.min(totalPages, 3)).keys()].map((i) => (
                <button
                  key={i + 1}
                  className={`w-6 h-6 flex items-center justify-center rounded ${
                    page === i + 1
                      ? "bg-[#6033E4] text-white"
                      : "bg-[#f3f3f3] text-[#6033E4]"
                  }`}
                  onClick={() => handlePageChange(i + 1)}
                >
                  {i + 1}
                </button>
              ))}
              {totalPages > 3 && <span>...</span>}
              {totalPages > 3 && (
                <button
                  className={`w-6 h-6 flex items-center justify-center rounded ${
                    page === totalPages
                      ? "bg-[#6033E4] text-white"
                      : "bg-[#f3f3f3] text-[#6033E4]"
                  }`}
                  onClick={() => handlePageChange(totalPages)}
                >
                  {totalPages}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        centered
        bodyStyle={{ padding: 0, borderRadius: 12 }}
        width={520}
      >
        {selectedRow && (
          <div className="bg-[#F5F6FA] rounded-lg p-6">
            <h2 className="text-2xl font-semibold mb-4 text-[#6033E4]">
              {t("earning.table.gatewayModal.title")}
            </h2>
            <div className="text-left grid grid-cols-2 gap-y-2 gap-x-4 mb-4">
              <span className="font-medium">
                {t("earning.table.gatewayModal.sessionId")}
              </span>
              <span className="text-right">
                {selectedRow.raw?.sessionId || "-"}
              </span>
              <span className="font-medium">
                {t("earning.table.gatewayModal.paymentIntent")}
              </span>
              <span className="text-right">
                {selectedRow.raw?.payment_intent ||
                  selectedRow.raw?.paymentIntent ||
                  "-"}
              </span>
              <span className="font-medium">
                {t("earning.table.gatewayModal.payableName")}
              </span>
              <span className="text-right">
                {selectedRow.payableName ||
                  selectedRow.raw?.payable_name ||
                  "-"}
              </span>
              <span className="font-medium">
                {t("earning.table.gatewayModal.payableEmail")}
              </span>
              <span className="text-right">
                {selectedRow.payableEmail ||
                  selectedRow.raw?.payable_email ||
                  "-"}
              </span>
              <span className="font-medium">Amount</span>
              <span className="text-right">{selectedRow.amount}</span>
              <span className="font-medium">Method</span>
              <span className="text-right">{selectedRow.method}</span>
              <span className="font-medium">Status</span>
              <span className="text-right">{selectedRow.status}</span>
              <span className="font-medium">Country</span>
              <span className="text-right">
                {selectedRow.raw?.country || "-"}
              </span>
              <span className="font-medium">
                {t("earning.table.gatewayModal.date")}
              </span>
              <span className="text-right">{selectedRow.date}</span>
            </div>
            <div className="flex justify-end">
              <button
                onClick={() => setModalOpen(false)}
                className="border border-[#6033E4] text-[#6033E4] px-6 py-2 rounded"
              >
                {t("earning.table.gatewayModal.close")}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
