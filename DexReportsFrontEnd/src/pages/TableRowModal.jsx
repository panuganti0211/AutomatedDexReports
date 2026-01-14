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
  Eye,
  TrendingUp,
} from "lucide-react";

const TableRowModal = ({ rowData, isOpen, onClose, type = "report" }) => {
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
    if (num === null || num === undefined || num === "") return "0";
    const number = parseFloat(num);
    if (isNaN(number)) return "0";
    
    const trimZeros = (str) =>
      str.replace(/\.0+$|([\.\d]*[1-9])0+$/, "$1").replace(/\.$/, "");
    
    const absNum = Math.abs(number);
    const sign = number < 0 ? "-" : "";
    
    if (absNum >= 1e9) {
      return sign + trimZeros((absNum / 1e9).toFixed(4)) + "B";
    } else if (absNum >= 1e6) {
      return sign + trimZeros((absNum / 1e6).toFixed(4)) + "M";
    } else if (absNum >= 1e3) {
      return sign + trimZeros((absNum / 1e3).toFixed(4)) + "K";
    } else {
      return sign + trimZeros(absNum.toFixed(4));
    }
  };

  const formatCompactNumber = (num) => {
    if (num === 0 || num === null || num === undefined) return "$0";
    const isNegative = num < 0;
    const absNum = Math.abs(num);
    const sign = isNegative ? "-" : "";
    
    if (absNum < 1) return `${sign}$${absNum.toFixed(4)}`;
    if (absNum < 1000) return `${sign}$${absNum.toFixed(2)}`;
    if (absNum < 1000000) return `${sign}$${(absNum / 1000).toFixed(2)}K`;
    if (absNum < 1000000000) return `${sign}$${(absNum / 1000000).toFixed(2)}M`;
    return `${sign}$${(absNum / 1000000).toFixed(2)}B`;
  };

  const formatDate = (dateInput) => {
    if (!dateInput) return "N/A";
    let s = dateInput;
    if (typeof s === "number") s = s.toString();
    if (typeof s === "string" && s.length === 8) {
      const y = s.slice(0, 4);
      const m = s.slice(4, 6);
      const d = s.slice(6, 8);
      const date = new Date(`${y}-${m}-${d}`);
      return `${y} ${date.toLocaleString("en-US", { month: "short" })} ${d}`;
    }
    return s || "N/A";
  };

  if (!isOpen || !rowData) return null;

  // Render Report type modal
  if (type === "report") {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300"
          onClick={onClose}
        />

        <div className="relative bg-white rounded-2xl border border-gray-200 shadow-2xl w-full max-w-6xl max-h-[95vh] overflow-hidden transform transition-all duration-300 scale-100">
          {/* Enhanced Header */}
          <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-700 p-6 rounded-t-2xl">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-4">
                <div>
                  <h1 className="text-2xl font-bold text-white mb-1">
                    Report Details
                  </h1>
                  <p className="text-blue-100 text-sm">
                    {rowData.endTime ? formatDate(rowData.endTime) : "N/A"}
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
                      {formatCompactNumber(rowData.totalVolume || 0)}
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
                      {formatNumber(rowData.totalTransactions || 0)}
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
                        {formatNumber(rowData.buys || 0)}
                      </p>
                      {rowData.totalTransactions > 0 && (
                        <div className="bg-emerald-50 rounded-lg px-3 py-1">
                          <p className="text-sm font-bold text-emerald-700">
                            {((rowData.buys / rowData.totalTransactions) * 100).toFixed(1)}%
                          </p>
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 mt-2">of total transactions</p>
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
                        {formatNumber(rowData.sells || 0)}
                      </p>
                      {rowData.totalTransactions > 0 && (
                        <div className="bg-rose-50 rounded-lg px-3 py-1">
                          <p className="text-sm font-bold text-rose-700">
                            {((rowData.sells / rowData.totalTransactions) * 100).toFixed(1)}%
                          </p>
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 mt-2">of total transactions</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Detailed Information Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {/* Trading Details */}
              <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-lg">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <div className="bg-gradient-to-br from-indigo-500 to-purple-500 p-2 rounded-lg mr-3">
                    <BarChart3 className="h-5 w-5 text-white" />
                  </div>
                  Trading Details
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                    <span className="font-medium text-gray-700">Agents Volume</span>
                    <span className="font-bold text-gray-900">{formatCompactNumber(rowData.agentsVolume || 0)}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                    <span className="font-medium text-gray-700">Agent Buys</span>
                    <span className="font-bold text-gray-900">{formatNumber(rowData.agentBuys || 0)}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                    <span className="font-medium text-gray-700">Agent Sells</span>
                    <span className="font-bold text-gray-900">{formatNumber(rowData.agentSells || 0)}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                    <span className="font-medium text-gray-700">Resets Volume</span>
                    <span className="font-bold text-gray-900">{formatCompactNumber(rowData.resetsVolume || 0)}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                    <span className="font-medium text-gray-700">Reset Buys</span>
                    <span className="font-bold text-gray-900">{formatNumber(rowData.resetBuys || 0)}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                    <span className="font-medium text-gray-700">Reset Sells</span>
                    <span className="font-bold text-gray-900">{formatNumber(rowData.resetSells || 0)}</span>
                  </div>
                  {/* <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                    <span className="font-medium text-gray-700">Bundles</span>
                    <span className="font-bold text-gray-900">{formatNumber(rowData.bundles || 0)}</span>
                  </div> */}
                </div>
              </div>

              {/* Cost & Fees */}
              <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-lg">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <div className="bg-gradient-to-br from-orange-500 to-red-500 p-2 rounded-lg mr-3">
                    <DollarSign className="h-5 w-5 text-white" />
                  </div>
                  Cost & Fees
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                    <span className="font-medium text-gray-700">Gas Fee</span>
                    <span className="font-bold text-gray-900">{formatNumber(rowData.gasFee || 0)}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                    <span className="font-medium text-gray-700">Gas Fee ($)</span>
                    <span className="font-bold text-gray-900">{formatCompactNumber(rowData.gasFeeInDollars || 0)}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                    <span className="font-medium text-gray-700">Ray Fee</span>
                    <span className="font-bold text-gray-900">{formatCompactNumber(rowData.rayFee || 0)}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                    <span className="font-medium text-gray-700">Tip</span>
                    <span className="font-bold text-gray-900">{formatCompactNumber(rowData.tip || 0)}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                    <span className="font-medium text-gray-700">Cost</span>
                    <span className="font-bold text-gray-900">{formatCompactNumber(rowData.cost || 0)}</span>
                  </div>
                  {/* <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                    <span className="font-medium text-gray-700">Expected Cost</span>
                    <span className="font-bold text-gray-900">{formatCompactNumber(rowData.expectedCost || 0)}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                    <span className="font-medium text-gray-700">Net Cost</span>
                    <span className="font-bold text-gray-900">{formatCompactNumber(rowData.netCost || 0)}</span>
                  </div> */}
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                    <span className="font-medium text-gray-700">Total Cost</span>
                    <span className="font-bold text-gray-900">{formatCompactNumber(rowData.totalCost || 0)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Additional Details Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Wallet & Pool Info */}
              <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-lg">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <div className="bg-gradient-to-br from-blue-500 to-cyan-500 p-2 rounded-lg mr-3">
                    <Users className="h-5 w-5 text-white" />
                  </div>
                  Wallet & Pool Info
                </h3>
                <div className="space-y-3">
                  {/* <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                    <span className="font-medium text-gray-700">Wallet Count</span>
                    <span className="font-bold text-gray-900">{formatNumber(rowData.walletCount || 0)}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                    <span className="font-medium text-gray-700">Pool Count</span>
                    <span className="font-bold text-gray-900">{formatNumber(rowData.poolCount || 0)}</span>
                  </div> */}
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                    <span className="font-medium text-gray-700">Pool Type</span>
                    <span className="font-bold text-gray-900">{rowData.poolType || "N/A"}</span>
                  </div>
                  {/* <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                    <span className="font-medium text-gray-700">Price Impact</span>
                    <span className="font-bold text-gray-900">{formatNumber(rowData.priceImpact || 0)}</span>
                  </div> */}
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                    <span className="font-medium text-gray-700">Slippage & Loss</span>
                    <span className="font-bold text-gray-900">{formatCompactNumber(rowData.slipageAndloss || 0)}</span>
                  </div>
                </div>
              </div>

              {/* Wallet Balance */}
              <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-lg">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <div className="bg-gradient-to-br from-purple-500 to-pink-500 p-2 rounded-lg mr-3">
                    <PieChart className="h-5 w-5 text-white" />
                  </div>
                  Wallet Balance
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                    <span className="font-medium text-gray-700">Start Balance</span>
                    <span className="font-bold text-gray-900">{formatCompactNumber(rowData.walletStartBalance || 0)}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                    <span className="font-medium text-gray-700">End Balance</span>
                    <span className="font-bold text-gray-900">{formatCompactNumber(rowData.walletEndBalance || 0)}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                    <span className="font-medium text-gray-700">Wallet Loss</span>
                    <span className={`font-bold ${(rowData.walletLoss || 0) < 0 ? 'text-red-600' : 'text-gray-900'}`}>
                      {formatCompactNumber(rowData.walletLoss || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                    <span className="font-medium text-gray-700">pP</span>
                    <span className="font-bold text-gray-900">{formatCompactNumber(rowData.pP || 0)}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                    <span className="font-medium text-gray-700">LP Add</span>
                    <span className="font-bold text-gray-900">{formatCompactNumber(rowData.lpAdd || 0)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Averages Section */}
            <div className="mt-6 bg-white rounded-2xl p-6 border border-gray-100 shadow-lg">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <div className="bg-gradient-to-br from-green-500 to-emerald-500 p-2 rounded-lg mr-3">
                  <TrendingUp className="h-5 w-5 text-white" />
                </div>
                Averages
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {/* <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                  <span className="font-medium text-gray-700">Pooled SOL Avg</span>
                  <span className="font-bold text-gray-900">{formatCompactNumber(rowData.pooledSolAverage || 0)}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                  <span className="font-medium text-gray-700">Pooled Token Avg</span>
                  <span className="font-bold text-gray-900">{formatCompactNumber(rowData.pooledTokenAverage || 0)}</span>
                </div> */}
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                  <span className="font-medium text-gray-700">SOL Average</span>
                  <span className="font-bold text-gray-900">{formatCompactNumber(rowData.solAverage || 0)}</span>
                </div>
                {/* <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                  <span className="font-medium text-gray-700">Token Average</span>
                  <span className="font-bold text-gray-900">{formatCompactNumber(rowData.tokenAverage || 0)}</span>
                </div> */}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Render Pool type modal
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
                  {rowData.name || "Pool Details"}
                </h1>
                <p className="text-blue-100 text-sm">
                  Pool Information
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
            {/* Liquidity Card */}
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <div className="flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <div className="bg-gradient-to-br from-amber-500 to-yellow-600 p-3 rounded-xl shadow-md">
                    <DollarSign className="h-6 w-6 text-white" />
                  </div>
                  <div className="bg-amber-50 text-amber-600 text-xs font-semibold px-2 py-1 rounded-full">
                    LIQUIDITY
                  </div>
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 mb-2">
                    {formatCompactNumber(rowData.liquidityAmount || rowData.liquidity || 0)}
                  </p>
                  <p className="text-xs text-gray-400">Total liquidity</p>
                </div>
              </div>
            </div>

            {/* Volume 24H Card */}
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <div className="flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <div className="bg-gradient-to-br from-blue-500 to-cyan-600 p-3 rounded-xl shadow-md">
                    <BarChart3 className="h-6 w-6 text-white" />
                  </div>
                  <div className="bg-blue-50 text-blue-600 text-xs font-semibold px-2 py-1 rounded-full">
                    VOLUME 24H
                  </div>
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 mb-2">
                    {formatCompactNumber(rowData.volume24h || 0)}
                  </p>
                  <p className="text-xs text-gray-400">24 hour volume</p>
                </div>
              </div>
            </div>

            {/* Fees 24H Card */}
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <div className="flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <div className="bg-gradient-to-br from-purple-500 to-pink-600 p-3 rounded-xl shadow-md">
                    <DollarSign className="h-6 w-6 text-white" />
                  </div>
                  <div className="bg-purple-50 text-purple-600 text-xs font-semibold px-2 py-1 rounded-full">
                    FEES 24H
                  </div>
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 mb-2">
                    {formatCompactNumber(rowData.fees24h || 0)}
                  </p>
                  <p className="text-xs text-gray-400">24 hour fees</p>
                </div>
              </div>
            </div>

            {/* APR 24H Card */}
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <div className="flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <div className={`bg-gradient-to-br p-3 rounded-xl shadow-md ${
                    (rowData.apr24h || 0) > 0 
                      ? (rowData.apr24h >= 999 ? "from-red-500 to-rose-600" : "from-green-500 to-emerald-600")
                      : "from-gray-500 to-gray-600"
                  }`}>
                    <TrendingUp className="h-6 w-6 text-white" />
                  </div>
                  <div className={`text-xs font-semibold px-2 py-1 rounded-full ${
                    (rowData.apr24h || 0) > 0 
                      ? (rowData.apr24h >= 999 ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600")
                      : "bg-gray-50 text-gray-600"
                  }`}>
                    APR 24H
                  </div>
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 mb-2">
                    {rowData.apr24h >= 999
                      ? ">999.99%"
                      : rowData.apr24h > 0
                      ? `${rowData.apr24h.toFixed(2)}%`
                      : "0%"}
                  </p>
                  <p className="text-xs text-gray-400">Annual percentage rate</p>
                </div>
              </div>
            </div>
          </div>

          {/* Additional Pool Information */}
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <div className="bg-gradient-to-br from-indigo-500 to-purple-500 p-2 rounded-lg mr-3">
                <Eye className="h-5 w-5 text-white" />
              </div>
              Pool Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                <span className="font-medium text-gray-700">Pool Name</span>
                <span className="font-bold text-gray-900">{rowData.name || "N/A"}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                <span className="font-medium text-gray-700">Symbol</span>
                <span className="font-bold text-gray-900">{rowData.symbol || "N/A"}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                <span className="font-medium text-gray-700">Pool Type</span>
                <span className="font-bold text-gray-900">{rowData.poolType || "N/A"}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                <span className="font-medium text-gray-700">Platform</span>
                <span className="font-bold text-gray-900">{rowData.platform || "N/A"}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                <span className="font-medium text-gray-700">Age</span>
                <span className="font-bold text-gray-900">{rowData.age || "N/A"}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                <span className="font-medium text-gray-700">Holders</span>
                <span className="font-bold text-gray-900">{formatNumber(rowData.holders || 0)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TableRowModal;

