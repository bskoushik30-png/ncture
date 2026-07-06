import {
  FiCheckSquare,
  FiFileText,
  FiPieChart,
  FiSettings,
  FiShield,
  FiUsers,
} from 'react-icons/fi';
import { MdDashboard, MdOutlineAssignment, MdOutlineAssessment } from 'react-icons/md';

export const navigationItems = [
  {
    label: 'Dashboard',
    path: '/dashboard',
    icon: MdDashboard,
    allowedRoles: ['Super Admin', 'Operations Manager', 'Risk Manager', 'Compliance Officer', 'Auditor'],
  },
  {
    label: 'Procurement',
    path: '/procurement',
    icon: MdOutlineAssignment,
    allowedRoles: ['Super Admin', 'Operations Manager'],
  },
  {
    label: 'Approval Workbench',
    path: '/approvals',
    icon: FiCheckSquare,
    allowedRoles: ['Super Admin', 'Operations Manager'],
  },
  {
    label: 'Vendor Governance',
    path: '/vendors',
    icon: FiUsers,
    allowedRoles: ['Super Admin', 'Operations Manager', 'Compliance Officer'],
  },
  {
    label: 'Risk Center',
    path: '/risk',
    icon: FiShield,
    allowedRoles: ['Super Admin', 'Risk Manager'],
  },
  {
    label: 'Compliance Center',
    path: '/compliance',
    icon: FiFileText,
    allowedRoles: ['Super Admin', 'Compliance Officer', 'Risk Manager'],
  },
  {
    label: 'Audit Center',
    path: '/audit',
    icon: MdOutlineAssessment,
    allowedRoles: ['Super Admin', 'Auditor'],
  },
  {
    label: 'Reporting Center',
    path: '/reports',
    icon: FiPieChart,
    allowedRoles: ['Super Admin', 'Operations Manager', 'Risk Manager', 'Compliance Officer', 'Auditor'],
  },
  {
    label: 'Settings',
    path: '/settings',
    icon: FiSettings,
    allowedRoles: ['Super Admin', 'Operations Manager', 'Risk Manager', 'Compliance Officer', 'Auditor'],
  },
];

export const breadcrumbLabels = {
  '/dashboard': 'Executive Dashboard',
  '/procurement': 'Procurement',
  '/approvals': 'Approval Workbench',
  '/vendors': 'Vendor Governance',
  '/risk': 'Risk Center',
  '/compliance': 'Compliance Center',
  '/audit': 'Audit Center',
  '/reports': 'Reporting Center',
  '/settings': 'Settings',
};

export const routeAliases = {
  '/procurement/': 'Procurement Details',
  '/vendors/': 'Vendor Details',
};
