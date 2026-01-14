import { LayoutDashboard, TrendingUp } from "lucide-react";

export const sidebarMenu = [
  {
    title: "Dashboard",
    icon: <LayoutDashboard size={20} />,
    path: "/",
  },
  // {
  //   title: "Pools",
  //   icon: <LayoutDashboard size={20} />,
  //   path: "/pool",
  // },
  // {
  //   title: "RWA",
  //   icon: <LayoutDashboard size={20} />,
  //   path: "/rwa",
  // },
  {
    title: "CPMM Pools",
    icon: <LayoutDashboard size={20} />,
    path: "/pool",
  },
  {
    title: "CLMM Pools",
    icon: <LayoutDashboard size={20} />,
    path: "/rwa",
  },
  {
    title: "Market Making",
    icon: <TrendingUp size={20} />,
    externalUrl: "https://dexmm.stringonchain.io/login",
  },
];
