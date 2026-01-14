import { useEffect } from "react";
import {
  X,
  DollarSign,
  Users,
  BarChart3,
  Building2,
  User,
  ArrowUpRight,
  ArrowDownRight,
  PieChart,
} from "lucide-react";

const PoolReportModal = ({ reportData, isOpen, onClose }) => {
  console.log("reportData in PoolReportModal:", reportData);

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") onClose();
    };
    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  // Number formatting function
  const formatNumber = (num) => {
    if (!num && num !== 0) return "0";

    const number = parseFloat(num);
    const trimZeros = (str) =>
      str.replace(/\.0+$|([\.\d]*[1-9])0+$/, "$1").replace(/\.$/, "");
    if (Math.abs(number) >= 1e9) {
      return trimZeros((number / 1e9).toFixed(4)) + "B";
    } else if (Math.abs(number) >= 1e6) {
      return trimZeros((number / 1e6).toFixed(4)) + "M";
    } else if (Math.abs(number) >= 1e3) {
      return trimZeros((number / 1e3).toFixed(4)) + "K";
    } else {
      return trimZeros(number.toFixed(4));
    }
  };

  const formatDate = (dateInput) => {
    let s = dateInput;
    if (typeof s === "number") s = s.toString();
    if (typeof s === "string" && s.length === 8) {
      const y = s.slice(0, 4);
      const m = s.slice(4, 6);
      const d = s.slice(6, 8);
      const date = new Date(`${y}-${m}-${d}`);
      return `${y} ${date.toLocaleString("en-US", {
        month: "short",
      })} ${d}`;
    }
    return s || "";
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300"
        onClick={onClose}
      />

      <div className="relative bg-white rounded-2xl border border-gray-200 shadow-2xl w-full max-w-4xl max-h-[95vh] overflow-hidden transform transition-all duration-300 scale-100">
        {/* Enhanced Header */}
        <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-700 p-6 rounded-t-2xl">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-4">
              <div>
                <h1 className="text-2xl font-bold text-white mb-1">
                  {reportData.name}
                </h1>
                <p className="text-blue-100 text-sm">
                  {formatDate(reportData.startTime)}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-3 hover:bg-white/20 rounded-2xl transition-all duration-200 hover:scale-105 backdrop-blur-sm"
              aria-label="Close"
            >
              <X size={24} className="text-white" />
            </button>
          </div>
        </div>

        {/* Enhanced Content */}
        <div className="p-6 max-h-[calc(95vh-140px)] overflow-y-auto">
          {/* Summary Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
            {/* Total Volume Card */}
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <div className="flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-3 rounded-xl shadow-md">
                    <DollarSign className="h-6 w-6 text-white" />
                  </div>
                  <div className="bg-blue-50 text-blue-600 text-xs font-semibold px-2 py-1 rounded-full">
                    VOLUME
                  </div>
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 mb-2">
                    ${formatNumber(reportData.totalVolume)}
                  </p>
                  <p className="text-xs text-gray-400">Total trading volume</p>
                </div>
              </div>
            </div>

            {/* Total Transactions Card */}
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <div className="flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <div className="bg-gradient-to-br from-green-500 to-green-600 p-3 rounded-xl shadow-md">
                    <BarChart3 className="h-6 w-6 text-white" />
                  </div>
                  <div className="bg-green-50 text-green-600 text-xs font-semibold px-2 py-1 rounded-full">
                    TRANSACTIONS
                  </div>
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 mb-2">
                    {formatNumber(reportData.totalTransactions)}
                  </p>
                  <p className="text-xs text-gray-400">All time transactions</p>
                </div>
              </div>
            </div>

            {/* Total Buys Card */}
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <div className="flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 p-3 rounded-xl shadow-md">
                    <ArrowUpRight className="h-6 w-6 text-white" />
                  </div>
                  <div className="bg-emerald-50 text-emerald-600 text-xs font-semibold px-2 py-1 rounded-full">
                    BUYS
                  </div>
                </div>
                <div>
                  <div className="flex items-end justify-between">
                    <p className="text-2xl font-bold text-gray-900">
                      {formatNumber(reportData.buys)}
                    </p>
                    <div className="bg-emerald-50 rounded-lg px-3 py-1">
                      <p className="text-sm font-bold text-emerald-700">
                        {(
                          (reportData.buys / reportData.totalTransactions) *
                          100
                        ).toFixed(1)}
                        %
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-gray-400 mt-2">
                    of total transactions
                  </p>
                </div>
              </div>
            </div>

            {/* Total Sells Card */}
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <div className="flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <div className="bg-gradient-to-br from-rose-500 to-rose-600 p-3 rounded-xl shadow-md">
                    <ArrowDownRight className="h-6 w-6 text-white" />
                  </div>
                  <div className="bg-rose-50 text-rose-600 text-xs font-semibold px-2 py-1 rounded-full">
                    SELLS
                  </div>
                </div>
                <div>
                  <div className="flex items-end justify-between">
                    <p className="text-2xl font-bold text-gray-900">
                      {formatNumber(reportData.sells)}
                    </p>
                    <div className="bg-rose-50 rounded-lg px-3 py-1">
                      <p className="text-sm font-bold text-rose-700">
                        {(
                          (reportData.sells / reportData.totalTransactions) *
                          100
                        ).toFixed(1)}
                        %
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-gray-400 mt-2">
                    of total transactions
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Section - Revenue & Liquidity Distribution */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Revenue Distribution */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-300">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                  <div className="bg-gradient-to-br from-indigo-500 to-purple-500 p-2 rounded-lg mr-3">
                    <DollarSign className="h-5 w-5 text-white" />
                  </div>
                  Revenue Distribution
                </h3>
                <div className="bg-indigo-50 text-indigo-600 text-xs font-semibold px-3 py-1 rounded-full">
                  FINANCIAL
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-4 bg-indigo-50/50 rounded-xl border border-indigo-100">
                  <div className="flex items-center">
                    <div className="bg-white p-2 rounded-lg shadow-sm mr-3">
                      <PieChart className="h-4 w-4 text-indigo-500" />
                    </div>
                    <span className="font-medium text-gray-700">
                      Pool Revenue
                    </span>
                  </div>
                  <span className="font-bold text-gray-900 text-lg">
                    ${formatNumber(reportData.poolRevenue)}
                  </span>
                </div>

                <div className="flex justify-between items-center p-4 bg-green-50/50 rounded-xl border border-green-100">
                  <div className="flex items-center">
                    <div className="bg-white p-2 rounded-lg shadow-sm mr-3">
                      <Building2 className="h-4 w-4 text-green-500" />
                    </div>
                    <span className="font-medium text-gray-700">
                      Company Revenue
                    </span>
                  </div>
                  <span className="font-bold text-gray-900 text-lg">
                    ${formatNumber(reportData.companysRevenue)}
                  </span>
                </div>

                <div className="flex justify-between items-center p-4 bg-orange-50/50 rounded-xl border border-orange-100">
                  <div className="flex items-center">
                    <div className="bg-white p-2 rounded-lg shadow-sm mr-3">
                      <User className="h-4 w-4 text-orange-500" />
                    </div>
                    <span className="font-medium text-gray-700">
                      Users Revenue
                    </span>
                  </div>
                  <span
                    className={`font-bold text-lg ${
                      (reportData.usersRevenue || 0) < 0
                        ? "text-red-600"
                        : "text-gray-900"
                    }`}
                  >
                    ${formatNumber(reportData.usersRevenue)}
                  </span>
                </div>
              </div>
            </div>

            {/* Liquidity Distribution */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-300">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                  <div className="bg-gradient-to-br from-blue-500 to-cyan-500 p-2 rounded-lg mr-3">
                    <Users className="h-5 w-5 text-white" />
                  </div>
                  Liquidity Distribution
                </h3>
                <div className="bg-blue-50 text-blue-600 text-xs font-semibold px-3 py-1 rounded-full">
                  LIQUIDITY
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-4 bg-blue-50/50 rounded-xl border border-blue-100">
                  <div className="flex items-center">
                    <div className="bg-white p-2 rounded-lg shadow-sm mr-3">
                      <PieChart className="h-4 w-4 text-blue-500" />
                    </div>
                    <span className="font-medium text-gray-700">
                      Pool Liquidity
                    </span>
                  </div>
                  <span className="font-bold text-gray-900 text-lg">
                    ${formatNumber(reportData.poolLiquidity)}
                  </span>
                </div>

                <div className="flex justify-between items-center p-4 bg-green-50/50 rounded-xl border border-green-100">
                  <div className="flex items-center">
                    <div className="bg-white p-2 rounded-lg shadow-sm mr-3">
                      <Building2 className="h-4 w-4 text-green-500" />
                    </div>
                    <span className="font-medium text-gray-700">
                      Company Liquidity
                    </span>
                  </div>
                  <span className="font-bold text-gray-900 text-lg">
                    ${formatNumber(reportData.companysLiquidity)}
                  </span>
                </div>

                <div className="flex justify-between items-center p-4 bg-orange-50/50 rounded-xl border border-orange-100">
                  <div className="flex items-center">
                    <div className="bg-white p-2 rounded-lg shadow-sm mr-3">
                      <User className="h-4 w-4 text-orange-500" />
                    </div>
                    <span className="font-medium text-gray-700">
                      Users Liquidity
                    </span>
                  </div>
                  <span className="font-bold text-gray-900 text-lg">
                    ${formatNumber(reportData.usersLiquidity)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PoolReportModal;
