import { useState, useMemo, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  DollarSign,
  TrendingUp,
  Wallet,
  Zap,
  Activity,
  Download,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Calendar,
  RotateCcw,
  Loader,
  FileText,
  Table,
  Users,
  Eye,
  X,
  Receipt,
  BarChart3,
  Coins,
} from "lucide-react";
import { ADMIN_API } from "../services/ApiHandlers";

const TokenWallet = () => {
  const { walletAddress } = useParams();

  const navigate = useNavigate();
  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: "ascending",
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [dateFilter, setDateFilter] = useState("");
  const [walletReports, setWalletReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exportDropdownOpen, setExportDropdownOpen] = useState(false);
  const [totalsData, setTotalsData] = useState(null);
  const [selectedReport, setSelectedReport] = useState(null);
  const [showDetailsPopup, setShowDetailsPopup] = useState(false);
  const exportDropdownRef = useRef(null);

  const [tokenDetails, setTokenDetails] = useState(null);

  // New state for pagination info from API
  const [paginationInfo, setPaginationInfo] = useState({
    count: 0,
    totalPages: 1,
    page: 1,
    limit: 10,
  });

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        exportDropdownRef.current &&
        !exportDropdownRef.current.contains(event.target)
      ) {
        setExportDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const fetchWalletReportsTotal = async (walletAddress) => {
    try {
      const response = await ADMIN_API.WALLET_REPORTS_TOTAL({
        walletAddress,
      });
      console.log("totals in WALLET_REPORTS_TOTAL", response);
      if (response && response.status === 200 && response.data) {
        const totals = response.data.totals;
        setTokenDetails(response.data);
        setTotalsData(totals);
      }
    } catch (error) {
      console.log("Error in fetchWalletReportsTotal:", error);
      setTotalsData({
        totalVolume: 0,
        lpAdd: 0,
        totalTransactions: 0,
        buys: 0,
        sells: 0,
        walletCost: 0,
      });
    }
  };

  // Modified fetchWalletReport to handle pagination with limit parameter
  const fetchWalletReport = async (page = 1) => {
    console.log("walletAddress", walletAddress);
    console.log("Fetching page:", page, "with limit:", itemsPerPage);

    try {
      setLoading(true);
      const response = await ADMIN_API.GET_WALLET_REPORTS({
        walletAddress: walletAddress,
        page: page,
        limit: itemsPerPage, // Add limit parameter here
      });
      console.log("GET_WALLET_REPORTS Response", response);

      if (response && response.status === 200 && response.data) {
        setWalletReports(response.data.data || []);

        // Set pagination info from API response
        setPaginationInfo({
          count: response.data.count || 0,
          totalPages: response.data.totalPages || 1,
          page: response.data.page || 1,
          limit: response.data.limit || itemsPerPage,
        });
      }
    } catch (error) {
      console.log("Error in fetchWalletReport:", error);
      setWalletReports([]);
      setPaginationInfo({
        count: 0,
        totalPages: 1,
        page: 1,
        limit: itemsPerPage,
      });
    } finally {
      setLoading(false);
    }
  };

  // Modified useEffect to fetch both data when itemsPerPage changes
  useEffect(() => {
    if (walletAddress) {
      fetchWalletReportsTotal(walletAddress); // No limit for totals
      fetchWalletReport(currentPage);
    }
  }, [currentPage, itemsPerPage, walletAddress]);

  const resetFilters = () => {
    setDateFilter("");
    setCurrentPage(1);
    setSortConfig({ key: null, direction: "ascending" });
  };

  // Transform API data to match table structure
  const tableData = useMemo(() => {
    if (!walletReports.length) return [];

    return walletReports.map((report) => ({
      id: report.id || report.startTime, // Use id or startTime as unique identifier
      date: report.startTime
        ? `${report.startTime.toString().slice(0, 4)}-${report.startTime
            .toString()
            .slice(4, 6)}-${report.startTime.toString().slice(6, 8)}`
        : "N/A",
      solanaAvgPrice: report.solAverage || 0,
      walletStartBalance: report.walletStartBalance || 0,
      walletEndBalance: report.walletEndBalance || 0,
      totalVolume: report.totalVolume || 0,
      transactions: report.totalTransactions || 0,
      totalBuys: report.buys || 0,
      totalSells: report.sells || 0,
      totalGasFee: report.gasFee || 0,
      totalRaydiumFee: report.rayFee || 0,
      slippagePL: report.slipageAndloss || 0,
      lpRewards: report.lpAdd || 0,
      totalCost: report.totalCost || 0,
      netCost: report.netCost || 0,
      // Include original report data for popup
      originalReport: report,
    }));
  }, [walletReports]);

  // Filter and sort data (client-side for current page only)
  const filteredAndSortedData = useMemo(() => {
    let filteredData = [...tableData];

    if (dateFilter) {
      filteredData = filteredData.filter((item) => item.date === dateFilter);
    }

    if (sortConfig.key) {
      filteredData.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === "ascending" ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === "ascending" ? 1 : -1;
        }
        return 0;
      });
    }

    return filteredData;
  }, [tableData, sortConfig, dateFilter]);

  // Handle view details
  const handleViewDetails = (report) => {
    setSelectedReport(report);
    setShowDetailsPopup(true);
  };

  // Close details popup
  const handleCloseDetails = () => {
    setShowDetailsPopup(false);
    setSelectedReport(null);
  };

  // Export functions (using current page data)
  const exportToCSV = () => {
    const headers = [
      "Date",
      "SOL Price",
      "Start Balance",
      "End Balance",
      "Volume",
      "TX Count",
      "Buys",
      "Sells",
      "Gas Fee",
      "Raydium Fee",
      "Slippage + PL",
      "LP Rewards",
      "Total Cost",
      "Net PnL",
    ];

    const csvContent = [
      headers.join(","),
      ...filteredAndSortedData.map((row) =>
        [
          row.date,
          `$${formatNumber(row.solanaAvgPrice, 2)}`,
          `${formatNumber(row.walletStartBalance)} SOL`,
          `${formatNumber(row.walletEndBalance)} SOL`,
          formatCurrency(row.totalVolume).replace(/,/g, ""),
          row.transactions,
          row.totalBuys,
          row.totalSells,
          `${formatNumber(row.totalGasFee)} SOL`,
          formatCurrency(row.totalRaydiumFee).replace(/,/g, ""),
          formatCurrency(row.slippagePL).replace(/,/g, ""),
          formatCurrency(row.lpRewards).replace(/,/g, ""),
          formatCurrency(row.totalCost).replace(/,/g, ""),
          formatCurrency(row.netCost).replace(/,/g, ""),
        ].join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `wallet_data_${new Date().toISOString().split("T")[0]}.csv`
    );
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setExportDropdownOpen(false);
  };

  const exportToExcel = () => {
    // For Excel export, we'll create a CSV with proper formatting that Excel can open
    const headers = [
      "Date",
      "SOL Price",
      "Start Balance",
      "End Balance",
      "Volume",
      "TX Count",
      "Buys",
      "Sells",
      "Gas Fee",
      "Raydium Fee",
      "Slippage + PL",
      "LP Rewards",
      "Total Cost",
      "Net PnL",
    ];

    const excelContent = [
      headers.join("\t"),
      ...filteredAndSortedData.map((row) =>
        [
          row.date,
          `$${formatNumber(row.solanaAvgPrice, 2)}`,
          `${formatNumber(row.walletStartBalance)} SOL`,
          `${formatNumber(row.walletEndBalance)} SOL`,
          formatCurrency(row.totalVolume).replace(/,/g, ""),
          row.transactions,
          row.totalBuys,
          row.totalSells,
          `${formatNumber(row.totalGasFee)} SOL`,
          formatCurrency(row.totalRaydiumFee).replace(/,/g, ""),
          formatCurrency(row.slippagePL).replace(/,/g, ""),
          formatCurrency(row.lpRewards).replace(/,/g, ""),
          formatCurrency(row.totalCost).replace(/,/g, ""),
          formatCurrency(row.netCost).replace(/,/g, ""),
        ].join("\t")
      ),
    ].join("\n");

    const blob = new Blob([excelContent], { type: "application/vnd.ms-excel" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `wallet_data_${new Date().toISOString().split("T")[0]}.xls`
    );
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setExportDropdownOpen(false);
  };

  // Pagination - use server-side pagination info
  const totalPages = paginationInfo.totalPages;

  // Generate pagination items
  const getPaginationItems = () => {
    const items = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        items.push(i);
      }
    } else {
      items.push(1);

      let start = Math.max(2, currentPage - 1);
      let end = Math.min(totalPages - 1, currentPage + 1);

      if (currentPage <= 3) {
        end = 4;
      }

      if (currentPage >= totalPages - 2) {
        start = totalPages - 3;
      }

      if (start > 2) {
        items.push("...");
      }

      for (let i = start; i <= end; i++) {
        items.push(i);
      }

      if (end < totalPages - 1) {
        items.push("...");
      }

      items.push(totalPages);
    }

    return items;
  };

  const handleSort = (key) => {
    setSortConfig((current) => ({
      key,
      direction:
        current.key === key && current.direction === "ascending"
          ? "descending"
          : "ascending",
    }));
  };

  const handleItemsPerPageChange = (value) => {
    const newLimit = Number(value);
    setItemsPerPage(newLimit);
    setCurrentPage(1); // Reset to first page
    // The useEffect will automatically trigger the API calls
  };

  // Handle page change
  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      // The useEffect will automatically trigger the API call
    }
  };

  const formatNumber = (num, decimals = 4) => {
    if (num === 0 || num === null || num === undefined) return "0.0000";
    return new Intl.NumberFormat("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(num);
  };

  const formatCurrency = (num) => {
    if (num === 0 || num === null || num === undefined) return "$0.00";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num);
  };

  const formatCompactNumber = (num) => {
    if (num === 0 || num === null || num === undefined) return "0";
    return new Intl.NumberFormat("en-US", {
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(num);
  };

  const getSortIcon = (key) => {
    if (sortConfig.key !== key)
      return <ArrowUpDown size={14} className="text-gray-400" />;
    return sortConfig.direction === "ascending" ? (
      <ChevronUp size={14} className="text-blue-600" />
    ) : (
      <ChevronDown size={14} className="text-blue-600" />
    );
  };

  const paginationItems = getPaginationItems();

  // Loading spinner
  if (loading) {
    return (
      <div className="flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 min-h-screen">
        <div className="text-center">
          <Loader className="h-12 w-12 animate-spin text-blue-500 mx-auto mb-4" />
          <p className="text-black font-semibold text-base sm:text-lg">
            Loading wallet data...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-2 sm:p-4 md:p-6 lg:p-8 bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Enhanced Background Elements - Responsive */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-20 -right-20 sm:-top-40 sm:-right-40 w-40 h-40 sm:w-80 sm:h-80 bg-gradient-to-r from-blue-200/30 to-purple-200/30 rounded-full blur-2xl sm:blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-20 -left-20 sm:-bottom-40 sm:-left-40 w-40 h-40 sm:w-80 sm:h-80 bg-gradient-to-r from-cyan-200/20 to-emerald-200/20 rounded-full blur-2xl sm:blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/4 left-1/4 sm:top-1/4 sm:left-1/3 w-32 h-32 sm:w-60 sm:h-60 bg-gradient-to-r from-amber-200/15 to-orange-200/15 rounded-full blur-xl sm:blur-2xl animate-pulse delay-500"></div>
      </div>

      <div className="relative z-10 mx-auto">
        {/* Back Button - Responsive */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1 sm:gap-2 px-3 py-2 sm:px-4 sm:py-3 mb-4 sm:mb-6 text-black hover:text-black transition-all duration-300 bg-white/80 backdrop-blur-xl rounded-lg sm:rounded-xl border border-white/40 shadow-lg hover:shadow-xl hover:scale-105 group w-full sm:w-auto justify-center sm:justify-start"
        >
          <ChevronLeft
            size={18}
            className="group-hover:-translate-x-1 transition-transform"
          />
          <span className="font-semibold text-sm sm:text-base">
            Back to Wallets
          </span>
        </button>
        {/* Enhanced Header - Responsive */}
        <div className="mb-6 sm:mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 sm:gap-6">
            <div className="text-center lg:text-left">
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-4 mb-4">
                <div>
                  <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-black tracking-tight text-gray-900 bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-600 bg-clip-text text-transparent">
                    {tokenDetails?.tokenName} Wallet Analytics
                  </h1>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-end gap-2 sm:gap-3 w-full sm:w-auto">
              <button
                onClick={resetFilters}
                className="flex items-center gap-1 sm:gap-2 px-3 py-2 sm:px-4 sm:py-3 bg-white/80 backdrop-blur-xl rounded-lg sm:rounded-xl border border-gray-200/60 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 group w-full sm:w-auto justify-center"
              >
                <RotateCcw
                  size={16}
                  className="text-black group-hover:text-blue-600 transition-colors"
                />
                <span className="text-xs sm:text-sm font-semibold text-black">
                  Reset Filters
                </span>
              </button>

              {/* Export Button with Dropdown */}
              <div className="relative" ref={exportDropdownRef}>
                <button
                  onClick={() => setExportDropdownOpen(!exportDropdownOpen)}
                  className="flex items-center gap-1 sm:gap-2 px-3 py-2 sm:px-4 sm:py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg sm:rounded-xl border border-blue-400 shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30 transition-all duration-300 hover:scale-105 group w-full sm:w-auto justify-center"
                >
                  <Download
                    size={16}
                    className="group-hover:scale-110 transition-transform"
                  />
                  <span className="text-xs sm:text-sm font-semibold">
                    Export Data
                  </span>
                  <ChevronDown
                    size={14}
                    className={`transition-transform duration-200 ${
                      exportDropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {/* Export Dropdown Menu */}
                {exportDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white/95 backdrop-blur-xl rounded-xl border border-white/40 shadow-2xl z-20 overflow-hidden">
                    <button
                      onClick={exportToCSV}
                      className="flex items-center gap-3 w-full px-4 py-3 text-sm font-semibold text-black hover:bg-blue-50/50 transition-all duration-200 hover:scale-105 group"
                    >
                      <FileText
                        size={16}
                        className="text-blue-600 group-hover:scale-110 transition-transform"
                      />
                      <span>Export as CSV</span>
                    </button>
                    <button
                      onClick={exportToExcel}
                      className="flex items-center gap-3 w-full px-4 py-3 text-sm font-semibold text-black hover:bg-green-50/50 transition-all duration-200 hover:scale-105 group"
                    >
                      <Table
                        size={16}
                        className="text-green-600 group-hover:scale-110 transition-transform"
                      />
                      <span>Export as Excel</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        {/* Enhanced Totals Cards Section - Modern Design */}
        {totalsData && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {/* Total Volume Card - Premium Glassmorphism */}
            <div className="group relative rounded-2xl p-4 border border-blue-300/40 shadow-lg hover:shadow-blue-400/30 hover:scale-105 hover:-translate-y-1 transition-all duration-300 bg-white/80 backdrop-blur-xl overflow-hidden flex flex-col justify-between min-h-[120px]">
              <div className="absolute -top-8 -left-8 w-24 h-24 bg-gradient-to-br from-blue-400/30 to-cyan-400/20 rounded-full blur-2xl animate-pulse z-0"></div>
              <div className="absolute -bottom-8 -right-8 w-24 h-24 bg-gradient-to-br from-cyan-400/30 to-blue-400/20 rounded-full blur-2xl animate-pulse z-0"></div>
              <div className="relative z-10">
                <div className="flex items-start justify-between mb-4">
                  <div className="p-2 bg-white/70 backdrop-blur rounded-xl border border-blue-200/40 shadow group-hover:scale-110 group-hover:shadow-blue-400/20 transition-all duration-200">
                    <DollarSign
                      size={20}
                      className="text-blue-700 drop-shadow group-hover:animate-bounce"
                    />
                  </div>
                  <div className="text-right">
                    <div className="inline-flex items-center px-2 py-1 bg-blue-500/20 rounded-full">
                      <TrendingUp size={14} className="text-blue-600 mr-1" />
                      <span className="text-xs font-bold text-blue-700">
                        VOLUME
                      </span>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-blue-900 tracking-wide mb-0.5">
                    Total Volume
                  </div>
                  <div className="text-xl font-extrabold text-gray-900 bg-gradient-to-r from-blue-700 to-cyan-600 bg-clip-text text-transparent drop-shadow leading-tight">
                    {formatCurrency(totalsData.totalVolume || 0)}
                  </div>
                  <div className="flex items-center text-xs text-gray-500 mt-1 font-medium">
                    <Activity size={12} className="mr-1" />
                    All-time trading volume
                  </div>
                </div>
              </div>
            </div>

            {/* Total LP Add Card - Premium Glassmorphism */}
            <div className="group relative rounded-2xl p-4 border border-emerald-300/40 shadow-lg hover:shadow-emerald-400/30 hover:scale-105 hover:-translate-y-1 transition-all duration-300 bg-white/80 backdrop-blur-xl overflow-hidden flex flex-col justify-between min-h-[120px]">
              <div className="absolute -top-8 -right-8 w-24 h-24 bg-gradient-to-br from-emerald-400/30 to-green-400/20 rounded-full blur-2xl animate-pulse z-0"></div>
              <div className="absolute -bottom-8 -left-8 w-24 h-24 bg-gradient-to-br from-green-400/30 to-emerald-400/20 rounded-full blur-2xl animate-pulse z-0"></div>
              <div className="relative z-10">
                <div className="flex items-start justify-between mb-4">
                  <div className="p-2 bg-white/70 backdrop-blur rounded-xl border border-emerald-200/40 shadow group-hover:scale-110 group-hover:shadow-emerald-400/20 transition-all duration-200">
                    <Zap
                      size={20}
                      className="text-emerald-700 drop-shadow group-hover:animate-bounce"
                    />
                  </div>
                  <div className="text-right">
                    <div className="inline-flex items-center px-2 py-1 bg-emerald-500/20 rounded-full">
                      <TrendingUp size={14} className="text-emerald-600 mr-1" />
                      <span className="text-xs font-bold text-emerald-700">
                        LIQUIDITY
                      </span>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-emerald-900 tracking-wide mb-0.5">
                    Total LP Add
                  </div>
                  <div className="text-xl font-extrabold text-gray-900 bg-gradient-to-r from-emerald-700 to-green-600 bg-clip-text text-transparent drop-shadow leading-tight">
                    {formatCurrency(totalsData.lpAdd || 0)}
                  </div>
                  <div className="flex items-center text-xs text-gray-500 mt-1 font-medium">
                    <Coins size={12} className="mr-1" />
                    Liquidity provided
                  </div>
                </div>
              </div>
            </div>

            {/* Transactions Grid Card - Premium Glassmorphism */}
            <div className="group relative rounded-2xl p-4 border border-purple-300/40 shadow-lg hover:shadow-purple-400/30 hover:scale-105 hover:-translate-y-1 transition-all duration-300 bg-white/80 backdrop-blur-xl overflow-hidden flex flex-col justify-between min-h-[120px]">
              <div className="absolute -top-8 -left-8 w-24 h-24 bg-gradient-to-br from-purple-400/30 to-pink-400/20 rounded-full blur-2xl animate-pulse z-0"></div>
              <div className="absolute -bottom-8 -right-8 w-24 h-24 bg-gradient-to-br from-pink-400/30 to-purple-400/20 rounded-full blur-2xl animate-pulse z-0"></div>
              <div className="relative z-10">
                <div className="flex items-start justify-between mb-4">
                  <div className="p-2 bg-white/70 backdrop-blur rounded-xl border border-purple-200/40 shadow group-hover:scale-110 group-hover:shadow-purple-400/20 transition-all duration-200">
                    <Users
                      size={20}
                      className="text-purple-700 drop-shadow group-hover:animate-bounce"
                    />
                  </div>
                  <div className="text-right">
                    <div className="inline-flex items-center px-2 py-1 bg-purple-500/20 rounded-full">
                      <Activity size={14} className="text-purple-600 mr-1" />
                      <span className="text-xs font-bold text-purple-700">
                        ACTIVITY
                      </span>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="text-xs font-semibold text-purple-900 tracking-wide mb-0.5">
                    Total Transactions
                  </div>
                  <div className="grid grid-cols-3 gap-2 mt-1">
                    {/* Total Transactions */}
                    <div className="text-center p-2 bg-white/80 backdrop-blur rounded-lg border border-white/30 flex flex-col items-center">
                      <div className="text-lg font-extrabold text-gray-900 drop-shadow-sm">
                        {formatCompactNumber(totalsData.totalTransactions || 0)}
                      </div>
                      <div className="text-[10px] font-medium text-gray-700 mt-0.5">
                        Total
                      </div>
                    </div>
                    {/* Buys */}
                    <div className="text-center p-2 bg-green-100/80 backdrop-blur rounded-lg border border-green-300/30 flex flex-col items-center">
                      <div className="text-lg font-extrabold text-green-700 drop-shadow-sm">
                        {formatCompactNumber(totalsData.buys || 0)}
                      </div>
                      <div className="text-[10px] font-medium text-green-700 mt-0.5">
                        Buys
                      </div>
                    </div>
                    {/* Sells */}
                    <div className="text-center p-2 bg-red-100/80 backdrop-blur rounded-lg border border-red-300/30 flex flex-col items-center">
                      <div className="text-lg font-extrabold text-red-700 drop-shadow-sm">
                        {formatCompactNumber(totalsData.sells || 0)}
                      </div>
                      <div className="text-[10px] font-medium text-red-700 mt-0.5">
                        Sells
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Total Cost Card - Premium Glassmorphism */}
            <div className="group relative rounded-2xl p-4 border border-amber-300/40 shadow-lg hover:shadow-amber-400/30 hover:scale-105 hover:-translate-y-1 transition-all duration-300 bg-white/80 backdrop-blur-xl overflow-hidden flex flex-col justify-between min-h-[120px]">
              <div className="absolute -top-8 -right-8 w-24 h-24 bg-gradient-to-br from-amber-400/30 to-orange-400/20 rounded-full blur-2xl animate-pulse z-0"></div>
              <div className="absolute -bottom-8 -left-8 w-24 h-24 bg-gradient-to-br from-orange-400/30 to-amber-400/20 rounded-full blur-2xl animate-pulse z-0"></div>
              <div className="relative z-10">
                <div className="flex items-start justify-between mb-4">
                  <div className="p-2 bg-white/70 backdrop-blur rounded-xl border border-amber-200/40 shadow group-hover:scale-110 group-hover:shadow-amber-400/20 transition-all duration-200">
                    <Wallet
                      size={20}
                      className="text-amber-700 drop-shadow group-hover:animate-bounce"
                    />
                  </div>
                  <div className="text-right">
                    <div className="inline-flex items-center px-2 py-1 bg-amber-500/20 rounded-full">
                      <BarChart3 size={14} className="text-amber-600 mr-1" />
                      <span className="text-xs font-bold text-amber-700">
                        PnL
                      </span>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-amber-900 tracking-wide mb-0.5">
                    Total Cost
                  </div>
                  <div
                    className={`text-xl font-extrabold leading-tight ${
                      (totalsData.totalCost || 0) >= 0
                        ? "text-green-700 bg-gradient-to-r from-green-700 to-emerald-600 bg-clip-text text-transparent"
                        : "text-red-700 bg-gradient-to-r from-red-700 to-orange-600 bg-clip-text text-transparent"
                    } drop-shadow`}
                  >
                    {formatCurrency(totalsData.totalCost || 0)}
                  </div>
                  <div className="flex items-center text-xs text-gray-500 mt-1 font-medium">
                    <Receipt size={12} className="mr-1" />
                    Net profit & loss
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        {/* Enhanced Filters Section - Responsive */}
        <div className="bg-white/80 backdrop-blur-xl rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-white/40 shadow-lg sm:shadow-xl mb-4 sm:mb-6">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-3 sm:gap-4">
            <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3 w-full sm:w-auto">
              <div className="flex items-center gap-2">
                <Calendar className="text-blue-600 w-4 h-4 sm:w-5 sm:h-5" />
                <span className="text-xs sm:text-sm font-semibold text-black whitespace-nowrap">
                  Date Filter
                </span>
              </div>
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="px-3 py-2 text-xs sm:text-sm rounded-lg sm:rounded-xl border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200/50 transition-all duration-300 bg-white/90 shadow-sm w-full sm:w-auto"
              />
            </div>

            <div className="flex items-center gap-3 sm:gap-4 w-full sm:w-auto justify-between sm:justify-end">
              <div className="flex items-center gap-2">
                <span className="text-xs sm:text-sm font-semibold text-black whitespace-nowrap">
                  Show
                </span>
                <div className="relative">
                  <select
                    value={itemsPerPage}
                    onChange={(e) => handleItemsPerPageChange(e.target.value)}
                    className="px-2 py-2 text-xs sm:text-sm rounded-lg sm:rounded-xl border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200/50 transition-all duration-300 bg-white/90 appearance-none pr-6 sm:pr-8 shadow-sm"
                  >
                    <option value="10">10 rows</option>
                    <option value="20">20 rows</option>
                    <option value="50">50 rows</option>
                    <option value="100">100 rows</option>
                  </select>
                  <ChevronDown className="absolute right-1 sm:right-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3 sm:w-4 sm:h-4" />
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Enhanced Table - Responsive with horizontal scrolling */}
        <div className="bg-white/80 backdrop-blur-xl rounded-xl sm:rounded-2xl border border-white/40 shadow-lg sm:shadow-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <div className="min-w-[1200px]">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200/60 bg-gradient-to-r from-blue-50/80 to-purple-50/80">
                    {[
                      { key: "actions", label: "View" },
                      { key: "date", label: "Date" },
                      { key: "solanaAvgPrice", label: "SOL Price" },
                      { key: "totalVolume", label: "Volume" },
                      { key: "transactions", label: "TX Count" },
                      { key: "totalBuys", label: "Buys" },
                      { key: "totalSells", label: "Sells" },
                      { key: "lpRewards", label: "LP Rewards" },
                      // { key: "netCost", label: "Net PnL" },
                    ].map(({ key, label }) => (
                      <th
                        key={key}
                        className="px-2 sm:px-3 md:px-4 py-3 sm:py-4 text-center text-xs sm:text-sm font-bold text-black uppercase tracking-wider cursor-pointer hover:bg-blue-100/50 transition-colors duration-200 whitespace-nowrap"
                        onClick={() => key !== "actions" && handleSort(key)}
                      >
                        <div className="flex items-center justify-center gap-1 sm:gap-2">
                          <span className="text-xs sm:text-sm">{label}</span>
                          {key !== "actions" && getSortIcon(key)}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200/60">
                  {filteredAndSortedData.length > 0 ? (
                    filteredAndSortedData.map((item, index) => (
                      <tr
                        key={`${item.date}-${index}`}
                        className="hover:bg-gradient-to-r hover:from-blue-50/30 hover:to-purple-50/30 transition-all duration-200 group"
                      >
                        <td className="px-2 sm:px-3 md:px-4 py-3">
                          <div className="flex justify-center">
                            <button
                              onClick={() => handleViewDetails(item)}
                              className="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 bg-transparent border border-gray-300 text-gray-500 rounded-lg sm:rounded-xl hover:bg-blue-50 hover:text-blue-600 hover:border-blue-300 transition-all duration-300 group"
                            >
                              <Eye
                                size={16}
                                className="group-hover:scale-110 transition-transform"
                              />
                            </button>
                          </div>
                        </td>
                        <td className="px-2 sm:px-3 md:px-4 py-3">
                          <div className="text-xs sm:text-sm font-semibold text-black bg-gray-50/60 px-2 py-1 sm:px-3 sm:py-2 rounded-md sm:rounded-lg border border-gray-100 whitespace-nowrap text-center">
                            {item.date}
                          </div>
                        </td>
                        {/* <td className="px-2 sm:px-3 md:px-4 py-3">
                          <div className="text-xs sm:text-sm font-bold text-blue-700 bg-blue-50/60 px-2 py-1 sm:px-3 sm:py-2 rounded-md sm:rounded-lg border border-blue-100 whitespace-nowrap text-center">
                            ${formatNumber(item.solanaAvgPrice, 2)}
                          </div>
                        </td> */}
                        <td className="px-2 sm:px-3 md:px-4 py-3">
                          <div
                            className="text-xs sm:text-sm font-semibold text-black 
  bg-gray-50/60 px-2 py-1 sm:px-3 sm:py-2 
  rounded-md sm:rounded-lg border border-gray-100 
  whitespace-nowrap text-center"
                          >
                            ${formatNumber(item.solanaAvgPrice, 2)}
                          </div>
                        </td>

                        {/* <td className="px-2 sm:px-3 md:px-4 py-3">
                          <div className="text-xs sm:text-sm font-bold text-purple-600 bg-purple-50/60 px-2 py-1 sm:px-3 sm:py-2 rounded-md sm:rounded-lg border border-purple-100 whitespace-nowrap text-center">
                            {formatCurrency(item.totalVolume)}
                          </div>
                        </td> */}

                        <td className="px-2 sm:px-3 md:px-4 py-3">
                          <div
                            className="text-xs sm:text-sm font-semibold text-black 
  bg-gray-50/60 px-2 py-1 sm:px-3 sm:py-2 
  rounded-md sm:rounded-lg border border-gray-100 
  whitespace-nowrap text-center"
                          >
                            {formatCurrency(item.totalVolume)}
                          </div>
                        </td>

                        {/* <td className="px-2 sm:px-3 md:px-4 py-3">
                          <div className="text-xs sm:text-sm font-semibold text-black bg-gray-50/60 px-2 py-1 sm:px-3 sm:py-2 rounded-md sm:rounded-lg border border-gray-100 whitespace-nowrap text-center">
                            {item.transactions.toLocaleString()}
                          </div>
                        </td> */}

                        <td className="px-2 sm:px-3 md:px-4 py-3">
                          <div
                            className="text-xs sm:text-sm font-semibold text-black 
  bg-gray-50/60 px-2 py-1 sm:px-3 sm:py-2 
  rounded-md sm:rounded-lg border border-gray-100 
  whitespace-nowrap text-center"
                          >
                            {item.transactions.toLocaleString()}
                          </div>
                        </td>

                        <td className="px-2 sm:px-3 md:px-4 py-3">
                          <div className="text-xs sm:text-sm font-bold text-green-600 bg-green-50/60 px-2 py-1 sm:px-3 sm:py-2 rounded-md sm:rounded-lg border border-green-100 whitespace-nowrap text-center">
                            {item.totalBuys.toLocaleString()}
                          </div>
                        </td>
                        <td className="px-2 sm:px-3 md:px-4 py-3">
                          <div className="text-xs sm:text-sm font-bold text-red-600 bg-red-50/60 px-2 py-1 sm:px-3 sm:py-2 rounded-md sm:rounded-lg border border-red-100 whitespace-nowrap text-center">
                            {item.totalSells.toLocaleString()}
                          </div>
                        </td>
                        <td className="px-2 sm:px-3 md:px-4 py-3">
                          <div className="text-xs sm:text-sm font-bold text-emerald-600 bg-emerald-50/60 px-2 py-1 sm:px-3 sm:py-2 rounded-md sm:rounded-lg border border-emerald-100 whitespace-nowrap text-center">
                            {formatCurrency(item.lpRewards)}
                          </div>
                        </td>
                        {/* <td className="px-2 sm:px-3 md:px-4 py-3">
                          <div
                            className={`text-xs sm:text-sm font-bold px-2 py-1 sm:px-3 sm:py-2 rounded-md sm:rounded-lg border whitespace-nowrap text-center ${
                              item.netCost >= 0
                                ? "text-green-600 bg-green-50/60 border-green-100"
                                : "text-red-600 bg-red-50/60 border-red-100"
                            }`}
                          >
                            {formatCurrency(item.netCost)}
                          </div>
                        </td> */}

                        {/* <td className="px-2 sm:px-3 md:px-4 py-3">
                          <div
                            className="text-xs sm:text-sm font-semibold text-black 
  bg-gray-50/60 px-2 py-1 sm:px-3 sm:py-2 
  rounded-md sm:rounded-lg border border-gray-100 
  whitespace-nowrap text-center"
                          >
                            {formatCurrency(item.netCost)}
                          </div>
                        </td> */}
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="9" className="px-4 py-6 sm:py-8 text-center">
                        <div className="text-black font-semibold text-sm sm:text-base">
                          No wallet data available
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Pagination Controls */}
        {totalPages > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 p-4 bg-white/80 backdrop-blur-xl rounded-xl border border-white/40 shadow-lg">
            {/* Show entries info */}
            <div className="text-sm text-gray-600">
              Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
              {Math.min(currentPage * itemsPerPage, paginationInfo.count)} of{" "}
              {paginationInfo.count} entries
            </div>

            {/* Pagination buttons */}
            <div className="flex items-center gap-2">
              {/* Previous button */}
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:scale-105"
              >
                <ChevronLeft size={16} />
                Previous
              </button>

              {/* Page numbers */}
              <div className="flex items-center gap-1">
                {paginationItems.map((item, index) => (
                  <button
                    key={index}
                    onClick={() =>
                      typeof item === "number" ? handlePageChange(item) : null
                    }
                    className={`min-w-[40px] h-10 flex items-center justify-center text-sm font-medium rounded-lg transition-all duration-200 ${
                      item === currentPage
                        ? "bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg shadow-blue-500/25"
                        : typeof item === "number"
                        ? "text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 hover:scale-105"
                        : "text-gray-400 cursor-default"
                    }`}
                    disabled={item === "..."}
                  >
                    {item}
                  </button>
                ))}
              </div>

              {/* Next button */}
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:scale-105"
              >
                Next
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Wallet Details Popup */}
      {showDetailsPopup && selectedReport && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-2xl border-2 border-gray-200 shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
            {/* Header - Modern Gradient */}
            <div className="bg-gradient-to-r from-blue-500 to-purple-500 p-5 flex-shrink-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                    <Receipt className="text-white w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white">
                      Transaction Details
                    </h2>
                    <p className="text-blue-100 text-sm font-medium mt-1">
                      {selectedReport.date} • Complete Activity Breakdown
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleCloseDetails}
                  className="p-2 hover:bg-white/20 rounded-xl transition-all duration-200 hover:scale-110"
                >
                  <X className="text-white w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Content - Scrollable with proper mobile handling */}
            <div className="flex-1 overflow-y-auto bg-white">
              {/* Key Metrics - Modern Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-6 bg-gradient-to-br from-blue-50 to-purple-50">
                {/* Volume Card */}
                <div className="bg-white/90 backdrop-blur-sm rounded-xl p-5 border border-blue-200 shadow-lg">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <BarChart3 className="text-blue-600 w-5 h-5" />
                    </div>
                    <h3 className="font-semibold text-gray-700">
                      Total Volume
                    </h3>
                  </div>
                  <p className="text-2xl font-bold text-blue-600 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent text-center">
                    {formatCurrency(selectedReport.totalVolume)}
                  </p>
                </div>

                {/* LP Rewards Card */}
                <div className="bg-white/90 backdrop-blur-sm rounded-xl p-5 border border-green-200 shadow-lg">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <Coins className="text-green-600 w-5 h-5" />
                    </div>
                    <h3 className="font-semibold text-gray-700">LP Rewards</h3>
                  </div>
                  <p className="text-2xl font-bold text-green-600 bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent text-center">
                    {formatCurrency(selectedReport.lpRewards)}
                  </p>
                </div>

                {/* Net PnL Card */}
                <div className="bg-white/90 backdrop-blur-sm rounded-xl p-5 border border-purple-200 shadow-lg">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <TrendingUp className="text-purple-600 w-5 h-5" />
                    </div>
                    <h3 className="font-semibold text-gray-700">Net P&L</h3>
                  </div>
                  <p
                    className={`text-2xl font-bold text-center ${
                      selectedReport.netCost >= 0
                        ? "text-green-600 bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent"
                        : "text-red-600 bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent"
                    }`}
                  >
                    {formatCurrency(selectedReport.netCost)}
                  </p>
                </div>
              </div>

              {/* Detailed Sections */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 p-6 bg-white">
                {/* Left Column */}
                <div className="space-y-6">
                  {/* Wallet Balance */}
                  <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-5 border border-blue-200 shadow-lg">
                    <h3 className="font-bold text-gray-800 text-lg mb-4 flex items-center gap-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <Wallet className="text-blue-600 w-5 h-5" />
                      </div>
                      Wallet Balance
                    </h3>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center py-2 border-b border-blue-200/40">
                        <span className="text-gray-600 font-medium">
                          Start Balance
                        </span>
                        <span className="text-gray-800 font-bold flex-1 text-right">
                          {formatNumber(selectedReport.walletStartBalance)} SOL
                        </span>
                      </div>
                      <div className="flex justify-between items-center py-2 border-b border-blue-200/40">
                        <span className="text-gray-600 font-medium">
                          End Balance
                        </span>
                        <span className="text-gray-800 font-bold flex-1 text-right">
                          {formatNumber(selectedReport.walletEndBalance)} SOL
                        </span>
                      </div>
                      <div className="flex justify-between items-center py-2">
                        <span className="text-gray-600 font-medium">
                          SOL Price
                        </span>
                        <span className="text-blue-600 font-bold flex-1 text-right">
                          ${formatNumber(selectedReport.solanaAvgPrice, 2)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Transaction Activity */}
                  <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-5 border border-green-200 shadow-lg">
                    <h3 className="font-bold text-gray-800 text-lg mb-4 flex items-center gap-3">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <Activity className="text-green-600 w-5 h-5" />
                      </div>
                      Transaction Activity
                    </h3>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center py-2 border-b border-green-200/40">
                        <span className="text-gray-600 font-medium">
                          Total Transactions
                        </span>
                        <span className="text-gray-800 font-bold flex-1 text-right">
                          {selectedReport.transactions.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between items-center py-2 border-b border-green-200/40">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                          <span className="text-green-600 font-medium">
                            Buys
                          </span>
                        </div>
                        <span className="text-green-600 font-bold flex-1 text-right">
                          {selectedReport.totalBuys.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between items-center py-2">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                          <span className="text-red-600 font-medium">
                            Sells
                          </span>
                        </div>
                        <span className="text-red-600 font-bold flex-1 text-right">
                          {selectedReport.totalSells.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column */}
                <div className="space-y-6">
                  {/* Fees & Costs */}
                  <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-5 border border-purple-200 shadow-lg">
                    <h3 className="font-bold text-gray-800 text-lg mb-4 flex items-center gap-3">
                      <div className="p-2 bg-purple-100 rounded-lg">
                        <DollarSign className="text-purple-600 w-5 h-5" />
                      </div>
                      Cost
                    </h3>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center py-2 border-b border-purple-200/40">
                        <span className="text-gray-600 font-medium">
                          Transaction Fee
                        </span>
                        <span className="text-gray-800 font-bold flex-1 text-right">
                          {formatNumber(selectedReport.totalGasFee)} SOL
                        </span>
                      </div>
                      <div className="flex justify-between items-center py-2 border-b border-purple-200/40">
                        <span className="text-gray-600 font-medium">
                          Platform Fee
                        </span>
                        <span className="text-gray-800 font-bold flex-1 text-right">
                          {formatCurrency(selectedReport.totalRaydiumFee)}
                        </span>
                      </div>
                      <div className="flex justify-between items-center py-2 border-b border-purple-200/40">
                        <span className="text-gray-600 font-medium">
                          Slippage + PL
                        </span>
                        <span className="text-gray-800 font-bold flex-1 text-right">
                          {formatCurrency(selectedReport.slippagePL)}
                        </span>
                      </div>
                      {/* <div className="flex justify-between items-center py-2 border-b border-purple-200/40">
                        <span className="text-gray-700 font-semibold">
                          User Revenue
                        </span>
                        <span className="text-gray-800 font-bold text-lg flex-1 text-right">
                          {formatCurrency(selectedReport.userRevenue)}
                        </span>
                      </div> */}
                      <div className="flex justify-between items-center py-2 bg-white/80 rounded-lg px-3">
                        <span className="text-gray-700 font-semibold">
                          Total Cost
                        </span>
                        <span className="text-gray-800 font-bold text-lg flex-1 text-right">
                          {formatCurrency(selectedReport.totalCost)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TokenWallet;
