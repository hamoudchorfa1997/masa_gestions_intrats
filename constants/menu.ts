import { LuBanknote, LuLayoutDashboard } from "react-icons/lu";
import { PiHandCoinsLight } from "react-icons/pi";
import { TbBrandCodesandbox } from "react-icons/tb";
import { PiShoppingCart } from "react-icons/pi";
import { GrDocumentPerformance } from "react-icons/gr";
import { TbReportAnalytics } from "react-icons/tb";
import { IoSettingsOutline } from "react-icons/io5";
import { FaRegMoneyBillAlt } from "react-icons/fa";

export interface ChildItem {
  id: string;
  label: string;
  href: string;
}

export interface NavItem {
  id: string;
  label: string;
  icon: string;
  href?: string;
  children?: ChildItem[];
}

export const NAVBAR_ITEMS: NavItem[] = [
  {
    id: "dashboard",
    label: "navigation.dashboard",
    icon: "/icons/dashboard.svg",
    href: "/",
  },
  {
    id: "approvisionnement",
    label: "navigation.approvisionnement",
    icon: "/icons/approvisionnement.svg",
    children: [
      {
        id: "besoins",
        label: "navigation.besoins",
        href: "/approvisionnement/besoins",
      },
      {
        id: "consultations",
        label: "navigation.consultations",
        href: "/approvisionnement/consultations",
      },
      {
        id: "lettres-de-credit",
        label: "navigation.lettres_de_credit",
        href: "/approvisionnement/lettre-credit",
      },
      // {
      //   id: "beneficiaires",
      //   label: "navigation.beneficiaires",
      //   href: "/approvisionnement/beneficiaires",
      // },
      // {
      //   id: "fournisseurs",
      //   label: "navigation.fournisseurs",
      //   href: "/approvisionnement/fournisseurs",
      // },
      {
        id: "receptions",
        label: "navigation.receptions",
        href: "/approvisionnement/receptions",
      },
    ],
  },
  {
    id: "stockage-logistique",
    label: "navigation.stockage-logistique",
    icon: "/icons/stockage_logistique.svg",
    href: "/stockage-logistique",
  },
  {
    id: "commercialisation",
    label: "navigation.commercialisation",
    icon: "/icons/commercialisation.svg",
    children: [
      {
        id: "liste-beneficiaires",
        label: "navigation.beneficiaries_list",
        href: "/commercialisation/liste",
      },
      {
        id: "historique",
        label: "navigation.history",
        href: "/commercialisation/historique",
      },
    ],
  },
  {
    id: "recouvrement",
    label: "navigation.recouvrements",
    icon: "/icons/recouvrements.svg",
    children: [
      {
        id: "statists",
        label: "navigation.statists",
        href: "/recouvrement",
      },
      {
        id: "rapprochement",
        label: "navigation.rapprochement",
        href: "/recouvrement/rapprochement",
      },
    ],
  },
  {
    id: "inventaire",
    label: "navigation.inventaire",
    icon: "/icons/inventaire.svg",
    children: [
      {
        id: "stock-valuation",
        label: "stockValuation.title",
        href: "/inventaire/stock-valuation",
      },
    ],
  },
  {
    id: "rapports",
    label: "navigation.rapports",
    icon: "/icons/rapports.svg",
    href: "/rapports",
  },
  {
    id: "settings",
    label: "navigation.settings",
    icon: "/icons/settings.svg",
    children: [
      {
        id: "campagnes",
        label: "navigation.campaigns",
        href: "/settings/campagnes",
      },
      {
        id: "products",
        label: "navigation.products",
        href: "/settings/products",
      },
      {
        id: "warehouses",
        label: "navigation.warehouses",
        href: "/settings/warehouses",
      },
      {
        id: "fournisseurs",
        label: "navigation.fournisseurs",
        href: "/settings/fournisseurs",
      },
    ],
  },
  {
    id: "administration",
    label: "navigation.administration",
    icon: "/icons/admin.svg",
    children: [
      {
        id: "utilisateurs",
        label: "navigation.utilisateurs",
        href: "/administration/utilisateurs",
      },
      {
        id: "roles",
        label: "navigation.roles",
        href: "/administration/roles",
      },
      {
        id: "permissions",
        label: "navigation.permissions",
        href: "/administration/permissions",
      },
    ],
  },
];
