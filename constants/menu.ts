import { LuLayoutDashboard } from "react-icons/lu";
import { PiHandCoinsLight } from "react-icons/pi";
import { TbBrandCodesandbox } from "react-icons/tb";
import { PiShoppingCart } from "react-icons/pi";
import { GrDocumentPerformance } from "react-icons/gr";
import { TbReportAnalytics } from "react-icons/tb";
import { IoSettingsOutline } from "react-icons/io5";

export const NAVBAR_ITEMS = [
  {
    id: "dashboard",
    label: "navigation.dashboard",
    icon: LuLayoutDashboard,
    href: "/",
  },
  {
    id: "approvisionnement",
    label: "navigation.approvisionnement",
    icon: PiHandCoinsLight,
    href: "/approvisionnement",
    children: [
      {
        id: "beneficiaires",
        label: "navigation.beneficiaires",
        href: "/approvisionnement/beneficiaires",
      },
      {
        id: "fournisseurs",
        label: "navigation.fournisseurs",
        href: "/approvisionnement/fournisseurs",
      },
    ],
  },
  {
    id: "stockage-logistique",
    label: "navigation.stockage-logistique",
    icon: TbBrandCodesandbox,
    href: "/stockage-logistique",
  },
  {
    id: "commercialisation",
    label: "navigation.commercialisation",
    icon: PiShoppingCart,
    href: "/commercialisation",
  },
  {
    id: "inventaire",
    label: "navigation.inventaire",
    icon: GrDocumentPerformance,
    href: "/inventaire",
  },
  {
    id: "rapports",
    label: "navigation.rapports",
    icon: TbReportAnalytics,
    href: "/rapports",
  },
  {
    id: "administration",
    label: "navigation.administration",
    icon: IoSettingsOutline,
    href: "/administration",
  },
];
