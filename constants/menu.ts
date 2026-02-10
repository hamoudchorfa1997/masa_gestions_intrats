import { LuBanknote, LuLayoutDashboard } from "react-icons/lu";
import { PiHandCoinsLight } from "react-icons/pi";
import { TbBrandCodesandbox } from "react-icons/tb";
import { PiShoppingCart } from "react-icons/pi";
import { GrDocumentPerformance } from "react-icons/gr";
import { TbReportAnalytics } from "react-icons/tb";
import { IoSettingsOutline } from "react-icons/io5";
import { FaRegMoneyBillAlt } from "react-icons/fa";
import { PERMISSIONS } from "./permissions";
import { Permission } from "@/types/permissions";

export interface ChildItem {
  id: string;
  label: string;
  href: string;
  permission?: Permission; // Optional permission required to view this item
}

export interface NavItem {
  id: string;
  label: string;
  icon: string;
  href?: string;
  children?: ChildItem[];
  permission: Permission; // Optional permission required to view this item
}

export const NAVBAR_ITEMS: NavItem[] = [
  {
    id: "dashboard",
    label: "navigation.dashboard",
    icon: "/icons/dashboard.svg",
    href: "/",
    permission: PERMISSIONS.USER.READ,
  },
  {
    id: "approvisionnement",
    label: "navigation.approvisionnement",
    icon: "/icons/approvisionnement.svg",
    permission: PERMISSIONS.BESOIN.READ,
    children: [
      {
        id: "besoins",
        label: "navigation.besoins",
        href: "/approvisionnement/besoins",
        permission: PERMISSIONS.BESOIN.READ,
      },
      {
        id: "consultations",
        label: "navigation.consultations",
        href: "/approvisionnement/consultations",
        permission: PERMISSIONS.CONSULTATION.READ,
      },
      {
        id: "lettres-de-credit",
        label: "navigation.lettres_de_credit",
        href: "/approvisionnement/lettre-credit",
        permission: PERMISSIONS.USER.READ,
      },
      {
        id: "receptions",
        label: "navigation.receptions",
        href: "/approvisionnement/receptions",
        permission: PERMISSIONS.RECEPTION.READ,
      },
    ],
  },
  {
    id: "stockage-logistique",
    label: "navigation.stockage-logistique",
    icon: "/icons/stockage_logistique.svg",
    href: "/stockage-logistique",
    permission: PERMISSIONS.STOCKAGE_LOGISTIQUE.READ,
  },
  {
    id: "commercialisation",
    label: "navigation.commercialisation",
    icon: "/icons/commercialisation.svg",
    permission: PERMISSIONS.BENEFICIAIRE.READ,
    children: [
      {
        id: "liste-beneficiaires",
        label: "navigation.beneficiaries_list",
        href: "/commercialisation/liste",
        permission: PERMISSIONS.BENEFICIAIRE.READ,
      },
      {
        id: "historique",
        label: "navigation.history",
        href: "/commercialisation/historique",
        permission: PERMISSIONS.HISTORIQUE.READ,
      },
    ],
  },
  {
    id: "recouvrement",
    label: "navigation.recouvrements",
    icon: "/icons/recouvrements.svg",
    permission: PERMISSIONS.RECOUVREMENT_STATISTIQUE.READ,
    children: [
      {
        id: "statists",
        label: "navigation.statists",
        href: "/recouvrement",
        permission: PERMISSIONS.USER.READ,
      },
      {
        id: "rapprochement",
        label: "navigation.rapprochement",
        href: "/recouvrement/rapprochement",
        permission: PERMISSIONS.RECOUVREMENT_RAPPROCHEMENT.READ,
      },
    ],
  },
  {
    id: "inventaire",
    label: "navigation.inventaire",
    icon: "/icons/inventaire.svg",
    permission: PERMISSIONS.INVENTAIRE.READ,
    children: [
      {
        id: "stock-valuation",
        label: "stockValuation.title",
        href: "/inventaire/stock-valuation",
        permission: PERMISSIONS.INVENTAIRE.READ,
      },
    ],
  },
  {
    id: "rapports",
    label: "navigation.rapports",
    icon: "/icons/rapports.svg",
    href: "/rapports",
    permission: PERMISSIONS.USER.READ,
  },
  {
    id: "ecarts",
    label: "navigation.ecarts",
    icon: "/icons/inventaire.svg",
    href: "/ecarts",
    permission: PERMISSIONS.ECARTS.READ,
  },
  {
    id: "settings",
    label: "navigation.settings",
    icon: "/icons/settings.svg",
    permission: PERMISSIONS.ROLE.READ,
    children: [
      {
        id: "campagnes",
        label: "navigation.campaigns",
        href: "/settings/campagnes",
        permission: PERMISSIONS.COMPAGNE.READ,
      },
      {
        id: "products",
        label: "navigation.products",
        href: "/settings/products",
        permission: PERMISSIONS.PRODUIT.READ,
      },
      {
        id: "warehouses",
        label: "navigation.warehouses",
        href: "/settings/warehouses",
        permission: PERMISSIONS.ENTREPOT.READ,
      },
      {
        id: "fournisseurs",
        label: "navigation.fournisseurs",
        href: "/settings/fournisseurs",
        permission: PERMISSIONS.FOURNISSEUR.READ,
      },
    ],
  },
  {
    id: "administration",
    label: "navigation.administration",
    icon: "/icons/admin.svg",
    permission: PERMISSIONS.ROLE.READ,
    children: [
      {
        id: "utilisateurs",
        label: "navigation.utilisateurs",
        href: "/administration/utilisateurs",
        permission: PERMISSIONS.USER.READ,
      },
      {
        id: "roles",
        label: "navigation.roles",
        href: "/administration/roles",
        permission: PERMISSIONS.ROLE.READ,
      },
      {
        id: "permissions",
        label: "navigation.permissions",
        href: "/administration/permissions",
        permission: PERMISSIONS.ROLE.READ,
      },
    ],
  },
];
