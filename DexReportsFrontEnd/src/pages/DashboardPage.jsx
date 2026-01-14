import { useEffect, useMemo, useState } from "react";
import { StatCard } from "../components/Cards/StatCard";
import VolumeChart from "../components/Charts/VolumeChart";
import LPAddedChart from "../components/Charts/LPAddedChart";
import VolumeDonutChart from "../components/Charts/VolumeDonutChart";
import LPAddedDonutChart from "../components/Charts/LPAddedDonutChart";
import { ADMIN_API } from "../services/ApiHandlers";

// Function to format date based on timeframe
const formatDate = (id, timeframe) => {
  if (timeframe === "daywise") {
    const dateStr = id.toString();
    const year = dateStr.substring(0, 4);
    const month = dateStr.substring(4, 6);
    const day = dateStr.substring(6, 8);
    return `${day}/${month}/${year}`;
  } else if (timeframe === "monthly") {
    const monthNames = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    return `${monthNames[parseInt(id.month) - 1]} ${id.year}`;
  } else if (timeframe === "yearly") {
    return id.toString();
  }
  return id;
};

// Map timeframe to API filter type
const getFilterType = (timeframe) => {
  const map = {
    daywise: "day",
    monthly: "month",
    yearly: "year",
  };
  return map[timeframe] || "day";
};

export default function DashboardPage() {
  const [selectedToken, setSelectedToken] = useState("");
  const [timeFrame, setTimeFrame] = useState("daywise");
  const [chartData, setChartData] = useState([]);
  const [chartLoading, setChartLoading] = useState(false);
  const [lastFetchedToken, setLastFetchedToken] = useState("");
  const [lastFetchedTimeFrame, setLastFetchedTimeFrame] = useState("");
  const [dashboardData, setDashboardData] = useState(null);

  const fetchDashboardData = async () => {
    const token = localStorage.getItem("authToken");

    if (!token) {
      console.log("No auth token found");
      return;
    }
    try {
      const response = await ADMIN_API.TOKEN_REPORTS_TOTAL();
      if (response.data?.grandTotals) {
        setDashboardData({
          totals: response.data.grandTotals,
          tokens: response.data.data,
          tokenCount: response.data.tokenCount,
        });
      }
    } catch (error) {
      console.error("Failed to preload dashboard data:", error);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Generate token options from tokenVolumeData
  const tokenOptions = useMemo(() => {
    if (!dashboardData?.tokens || !Array.isArray(dashboardData.tokens))
      return [];
    return dashboardData.tokens.map((token) => ({
      value: token.tokenAddress,
      label: token.tokenName,
    }));
  }, [dashboardData]);

  // Set initial selected token when tokenOptions are available
  useEffect(() => {
    if (tokenOptions.length > 0 && !selectedToken) {
      // Try to find IDLEMINe token first
      const idleMineToken = tokenOptions.find(
        (token) => token.label.toLowerCase() === "idlemine"
      );

      // Set IDLEMINe if found, otherwise use first token
      setSelectedToken(
        idleMineToken ? idleMineToken.value : tokenOptions[0].value
      );
    }
  }, [tokenOptions, selectedToken]);

  // Fetch filtered reports - optimized to avoid duplicate calls
  const fetchChartData = async (tokenAddress, filterType) => {
    if (!tokenAddress) return;

    // Check if we already have the data for this combination
    if (
      tokenAddress === lastFetchedToken &&
      filterType === getFilterType(lastFetchedTimeFrame)
    ) {
      return;
    }

    setChartLoading(true);
    try {
      const response = await ADMIN_API.GET_FILTERED_REPORTS({
        tokenAddress,
        filterType,
      });

      console.log("GET_FILTERED_REPORTS Response", response);

      if (response && response.status === 200) {
        // Transform API data to chart format
        const transformedData = response.data.data.map((item) => ({
          month: formatDate(item._id, timeFrame),
          volume: item.totalVolume || 0,
          lpAdd: item.LPadded || 0,
          rawData: item,
        }));

        setChartData(transformedData);
        setLastFetchedToken(tokenAddress);
        setLastFetchedTimeFrame(timeFrame);
      }
    } catch (error) {
      console.log("Error in fetchChartData:", error);
      setChartData([]);
    } finally {
      setChartLoading(false);
    }
  };

  // Fetch data when token or timeframe changes
  useEffect(() => {
    if (selectedToken) {
      const filterType = getFilterType(timeFrame);
      fetchChartData(selectedToken, filterType);
    }
  }, [selectedToken, timeFrame]);

  // Memoize stats to prevent recalculation
  const stats = useMemo(() => {
    if (!dashboardData || !dashboardData.totals) return [];

    const { totals, tokenCount } = dashboardData;
    return [
      {
        title: "Total Volume",
        value: totals.totalVolume || 0,
        variant: "primary",
      },
      {
        title: "LP Added",
        value: totals.totalLPadded || 0,
        variant: "blue",
      },
      {
        title: "Total Tokens",
        value: tokenCount || 0,
        variant: "green",
      },
      {
        title: "Total Transactions",
        value: totals.totalTransactions || 0,
        variant: "orange",
      },
    ];
  }, [dashboardData]);

  const isLoading = !dashboardData;

  if (isLoading) {
    return (
      <div className="p-4 sm:p-6 bg-gradient-to-br from-blue-50 via-white to-purple-50 min-h-screen">
        <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-200/10 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-200/10 rounded-full blur-3xl"></div>
        </div>

        <div className="relative z-10 mx-auto">
          {/* Header Skeleton */}
          <div className="mb-6">
            <div className="text-center lg:text-left">
              <div className="h-7 bg-gray-200 rounded-lg w-56 mx-auto lg:mx-0 mb-3 animate-pulse"></div>
              <div className="h-5 bg-gray-200 rounded w-40 mx-auto lg:mx-0 animate-pulse"></div>
            </div>
          </div>

          {/* Stats Grid Skeleton */}
          <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 mb-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-white rounded-xl p-4 h-28 border border-gray-200">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-8 h-8 bg-gray-300 rounded-xl"></div>
                    <div className="h-3 bg-gray-300 rounded w-16"></div>
                  </div>
                  <div className="h-6 bg-gray-300 rounded w-3/4"></div>
                </div>
              </div>
            ))}
          </div>

          {/* Bar Charts Row Skeleton */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 mb-4">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-white rounded-xl p-4 h-80 border border-gray-200">
                  <div className="h-5 bg-gray-300 rounded w-1/2 mb-3"></div>
                  <div className="h-64 bg-gray-200 rounded"></div>
                </div>
              </div>
            ))}
          </div>

          {/* Donut Charts Row Skeleton */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-white rounded-xl p-4 h-80 border border-gray-200">
                  <div className="h-5 bg-gray-300 rounded w-2/3 mb-3"></div>
                  <div className="h-64 bg-gray-200 rounded-xl"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 bg-gradient-to-br from-blue-50 via-white to-purple-50 min-h-screen">
      {/* Simplified background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-200/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-200/10 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="text-center lg:text-left">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
              Dashboard Analytics
            </h1>
            <p className="text-gray-600 text-sm">
              Real-time token and trading insights
            </p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 mb-6">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="transition-all duration-300 ease-out transform hover:scale-105"
            >
              <StatCard
                title={stat.title}
                value={stat.value}
                variant={stat.variant}
              />
            </div>
          ))}
        </div>

        {/* Bar Charts Row */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 mb-4">
          <VolumeChart
            chartData={chartData}
            loading={chartLoading}
            selectedToken={selectedToken}
            timeFrame={timeFrame}
            onTokenChange={setSelectedToken}
            onTimeFrameChange={setTimeFrame}
            tokenOptions={tokenOptions}
          />
          <LPAddedChart
            chartData={chartData}
            loading={chartLoading}
            selectedToken={selectedToken}
            timeFrame={timeFrame}
            onTokenChange={setSelectedToken}
            onTimeFrameChange={setTimeFrame}
            tokenOptions={tokenOptions}
          />
        </div>

        {/* Donut Charts Row */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <VolumeDonutChart tokenVolumeData={dashboardData.tokens || []} />
          <LPAddedDonutChart tokenVolumeData={dashboardData.tokens || []} />
        </div>
      </div>
    </div>
  );
}
