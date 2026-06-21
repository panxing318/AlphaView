import type { RouteObject } from "react-router-dom";
import Dashboard from "../pages/dashboard/page";
import AuthPage from "../pages/auth/page";
import ProPage from "../pages/pro/page";
import ASharePage from "../pages/a-share/page";
import IndexPage from "../pages/index-market/page";
import ETFPage from "../pages/etf/page";
import FundPage from "../pages/fund/page";
import USStockPage from "../pages/us-stock/page";
import GoldPage from "../pages/gold/page";
import HeatmapPage from "../pages/heatmap/page";

const routes: RouteObject[] = [
  {
    path: "/",
    element: <Dashboard />,
  },
  {
    path: "/auth",
    element: <AuthPage />,
  },
  {
    path: "/pro",
    element: <ProPage />,
  },
  {
    path: "/a-share",
    element: <ASharePage />,
  },
  {
    path: "/index",
    element: <IndexPage />,
  },
  {
    path: "/etf",
    element: <ETFPage />,
  },
  {
    path: "/fund",
    element: <FundPage />,
  },
  {
    path: "/us-stock",
    element: <USStockPage />,
  },
  {
    path: "/gold",
    element: <GoldPage />,
  },
  {
    path: "/heatmap",
    element: <HeatmapPage />,
  },
  {
    path: "*",
    element: <Dashboard />,
  },
];

export default routes;