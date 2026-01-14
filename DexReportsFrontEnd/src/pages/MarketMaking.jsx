import { ExternalLink } from "lucide-react";

const MarketMaking = () => {
  const handleRedirect = () => {
    window.location.href = "https://dexmm.stringonchain.io/login";
  };

  return (
    <div className="w-full h-screen flex items-center justify-center">
      <button
        onClick={handleRedirect}
        className="inline-flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300 hover:shadow-lg hover:scale-105"
      >
        Open Market Making Portal
        <ExternalLink size={18} />
      </button>
    </div>
  );
};

export default MarketMaking;
