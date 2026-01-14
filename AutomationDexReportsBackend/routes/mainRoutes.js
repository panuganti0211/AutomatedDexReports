const express = require("express");
const router = express.Router();
const {
  getLiveTokenData, getWalletSum, getWalletBalance, getTokenData, getAllActivities,
  tokenReportsTotal,
  walletReportsSingle,
  walletReportsTotal,
  getActiveNetworks,
  getActivePlatforms,
  getActiveTokens,
  getDailyTokenReport,
  getFilteredReports,
  tokenHoldersList,
  getholderDailydata,
  getPooledSolAndTokens,
  livePoolsData,
  getLiquidityPools,
  getDailyRWAPoolsReports,
  livePoolsNotRWA,
  saveLiquidityPools,
  getPaginatedTokens,
  getWalletsData,
  getSwapsData,
  getRwaReports,
  getPoolReports,
  calculateAndSavePoolReportsByAllWallets,
  SaveDailyWalletReportsAggregates,
  getDailyWalletReportsAggregates,
  walletAddDynamically



} = require("../controllers/mainController");


const {getAllWalletsData, processWallet, savePoolsByWallet, getAllCompoundWalletsData, saveCompoundPoolsByWallet } = require("../controllers/walletsRevenue");
router.get('/getAllWalletsData', getAllWalletsData);
router.post('/savePoolsByWallet', savePoolsByWallet);
router.get('/getAllCompoundWalletsData', getAllCompoundWalletsData);
router.post('/saveCompoundPoolsByWallet', saveCompoundPoolsByWallet);


router.get("/getLiveTokenData", getLiveTokenData);
router.get("/getAllActivities", getAllActivities);
router.get("/getTokenData", getTokenData);
router.get("/getWalletBalance", getWalletBalance);
router.get("/getWalletSum", getWalletSum);


router.get('/tokenReportsTotal', tokenReportsTotal);

// router.get('/walletReportsSingle/:walletAddress', walletReportsSingle);
router.get('/walletReportsTotal', walletReportsTotal);


router.get('/getActiveNetworks', getActiveNetworks);
router.get('/getActivePlatforms', getActivePlatforms);
router.get('/getActiveTokens', getActiveTokens);
router.get('/getDailyTokenReport', getDailyTokenReport);
router.get('/getFilteredReports', getFilteredReports);
router.get("/tokenHoldersList",tokenHoldersList);
router.get("/getholderDailydata",getholderDailydata);

router.get('/getPooledSolAndTokens', getPooledSolAndTokens);
router.post('/saveLiquidityPools', saveLiquidityPools);
router.get('/livePoolsNotRWA',livePoolsNotRWA)

router.get('/livePoolsData', livePoolsData);
router.get('/getLiquidityPools', getLiquidityPools);
router.get("/getPaginatedTokens", getPaginatedTokens);
router.get('/getDailyRWAPoolsReports', getDailyRWAPoolsReports);
router.get('/getWalletsData', getWalletsData);
router.get('/getSwapsData', getSwapsData);
router.post('/walletAddDynamically', walletAddDynamically);


router.get('/getRwaReports', getRwaReports);
router.get('/getPoolReports', getPoolReports);
router.get('/calculateAndSavePoolReportsByAllWallets', calculateAndSavePoolReportsByAllWallets);
router.get('/SaveDailyWalletReportsAggregates', SaveDailyWalletReportsAggregates);
router.get('/getDailyWalletReportsAggregates', getDailyWalletReportsAggregates);








module.exports = router;
