import { useEffect, useMemo, useState } from 'react';
import {
  AppBar,
  Avatar,
  Badge,
  Box,
  Breadcrumbs,
  Button,
  Divider,
  Drawer,
  IconButton,
  Link,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  Toolbar,
  Tooltip,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import {
  FiBell,
  FiChevronLeft,
  FiChevronRight,
  FiHome,
  FiLogOut,
  FiMenu,
  FiMoon,
  FiSearch,
  FiSun,
  FiUser,
} from 'react-icons/fi';
import { useDispatch, useSelector } from 'react-redux';
import { Link as RouterLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { logout } from '../features/auth/authSlice';
import { breadcrumbLabels, navigationItems, routeAliases } from '../config/navigation';
import { initialsFromName } from '../utils/formatters';
import {
  closeNotificationDrawer,
  markAllNotificationsRead,
  markNotificationRead,
  toggleNotificationDrawer,
} from '../store/notificationSlice';
import { setSidebarOpen, toggleMode, toggleSidebar } from '../store/uiSlice';
import SearchBar from '../components/common/SearchBar';
import { setDashboardSearch } from '../store/dashboardSlice';
import { setProcurementSearch } from '../store/procurementSlice';
import { setVendorSearch } from '../store/vendorSlice';

const drawerWidth = 304;

function BreadcrumbTrail() {
  const location = useLocation();
  const path = location.pathname;
  const baseLabel = breadcrumbLabels[path] || routeAliases[Object.keys(routeAliases).find((prefix) => path.startsWith(prefix))] || 'Workspace';

  return (
    <Breadcrumbs aria-label="breadcrumb" sx={{ mt: 0.5 }}>
      <Link
        component={RouterLink}
        underline="hover"
        color="inherit"
        to="/dashboard"
        sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}
      >
        <FiHome size={14} />
        Home
      </Link>
      {path !== '/dashboard' ? <Typography color="text.primary">{baseLabel}</Typography> : null}
    </Breadcrumbs>
  );
}

function NotificationPanel({ open, onClose }) {
  const dispatch = useDispatch();
  const { items, unreadCount } = useSelector((state) => state.notifications);

  return (
    <Drawer anchor="right" open={open} onClose={onClose}>
      <Box sx={{ width: 380, maxWidth: '100vw', p: 3, display: 'flex', flexDirection: 'column', height: '100%' }}>
        <Stack spacing={1.5} sx={{ pb: 2 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="h6" fontWeight={800}>
              Notifications
            </Typography>
            <Badge color="primary" badgeContent={unreadCount} aria-label={`${unreadCount} unread notifications`} />
          </Stack>
          <Stack direction="row" spacing={1}>
            <Button size="small" variant="contained" onClick={() => dispatch(markAllNotificationsRead())} disabled={!unreadCount}>
              Mark all read
            </Button>
            <Button size="small" variant="outlined" onClick={onClose}>
              Close
            </Button>
          </Stack>
        </Stack>
        <Divider />
        <Box sx={{ flex: 1, overflowY: 'auto', py: 2 }}>
          <Stack spacing={1.5}>
            {items.map((notification) => (
              <Box
                key={notification.id}
                sx={{
                  p: 2,
                  borderRadius: 3,
                  border: '1px solid',
                  borderColor: notification.read ? 'divider' : 'primary.main',
                  bgcolor: notification.read ? 'background.paper' : 'action.hover',
                  cursor: 'pointer',
                }}
                onClick={() => dispatch(markNotificationRead(notification.id))}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    dispatch(markNotificationRead(notification.id));
                  }
                }}
              >
                <Stack spacing={0.5}>
                  <Typography fontWeight={700}>{notification.title}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {notification.message}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {notification.time}
                  </Typography>
                </Stack>
              </Box>
            ))}
          </Stack>
        </Box>
      </Box>
    </Drawer>
  );
}

export default function EnterpriseLayout() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);
  const { sidebarOpen, mode } = useSelector((state) => state.ui);
  const { unreadCount, drawerOpen } = useSelector((state) => state.notifications);
  const [anchorEl, setAnchorEl] = useState(null);

  const searchVal = useSelector((state) => {
    if (location.pathname === '/dashboard') return state.dashboard.filters.search;
    if (location.pathname === '/procurement') return state.procurement.filters.search;
    if (location.pathname === '/vendors') return state.vendors.filters.search;
    return '';
  });

  const handleGlobalSearchChange = (e) => {
    const val = e.target.value;
    if (location.pathname === '/dashboard') {
      dispatch(setDashboardSearch(val));
    } else if (location.pathname === '/procurement') {
      dispatch(setProcurementSearch(val));
    } else if (location.pathname === '/vendors') {
      dispatch(setVendorSearch(val));
    }
  };

  useEffect(() => {
    dispatch(setSidebarOpen(!isMobile));
  }, [dispatch, isMobile]);

  const visibleNavItems = useMemo(
    () => navigationItems.filter((item) => item.allowedRoles.includes(user?.role)),
    [user?.role],
  );

  const selectedPath = useMemo(() => {
    const match = visibleNavItems.find((item) => location.pathname === item.path || location.pathname.startsWith(`${item.path}/`));
    return match?.path || '/dashboard';
  }, [location.pathname, visibleNavItems]);

  const openProfileMenu = Boolean(anchorEl);
  const handleProfileClick = (event) => setAnchorEl(event.currentTarget);
  const handleProfileClose = () => setAnchorEl(null);
  const handleLogout = () => {
    dispatch(logout());
    handleProfileClose();
    navigate('/login');
  };

  const handleNavClick = (path) => {
    navigate(path);
    if (isMobile) {
      dispatch(setSidebarOpen(false));
    }
  };

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ p: 3 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Box>
            <Typography variant="h6" fontWeight={800} letterSpacing={0.2}>
              e-GRCP
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Governance command center
            </Typography>
          </Box>
          <IconButton aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'} onClick={() => dispatch(toggleSidebar())}>
            {sidebarOpen ? <FiChevronLeft /> : <FiChevronRight />}
          </IconButton>
        </Stack>
      </Box>
      <Divider />
      <List sx={{ px: 2, py: 1, flex: 1 }}>
        {visibleNavItems.map((item) => {
          const Icon = item.icon;
          return (
            <ListItemButton
              key={item.label}
              onClick={() => handleNavClick(item.path)}
              selected={selectedPath === item.path}
              sx={{
                borderRadius: 3,
                mb: 1,
                minHeight: 48,
                '&.Mui-selected': {
                  bgcolor: 'primary.main',
                  color: 'common.white',
                  '&:hover': { bgcolor: 'primary.dark' },
                  '& .MuiListItemIcon-root': { color: 'common.white' },
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 40, color: 'text.secondary' }}>
                <Icon size={20} />
              </ListItemIcon>
              <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: 600 }} />
            </ListItemButton>
          );
        })}
      </List>
      <Box sx={{ p: 3 }}>
        <Stack direction="row" spacing={2} alignItems="center">
          <Avatar sx={{ bgcolor: 'primary.main' }}>{initialsFromName(user?.name)}</Avatar>
          <Box>
            <Typography fontWeight={700}>{user?.name || 'System User'}</Typography>
            <Typography variant="body2" color="text.secondary">
              {user?.role || 'Platform Administrator'}
            </Typography>
          </Box>
        </Stack>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          width: { md: `calc(100% - ${sidebarOpen ? drawerWidth : 0}px)` },
          ml: { md: `${sidebarOpen ? drawerWidth : 0}px` },
          backdropFilter: 'blur(18px)',
          backgroundColor: mode === 'dark' ? 'rgba(7, 17, 31, 0.78)' : 'rgba(255, 255, 255, 0.82)',
          borderBottom: '1px solid rgba(148, 163, 184, 0.15)',
        }}
      >
        <Toolbar sx={{ gap: 2, justifyContent: 'space-between' }}>
          <Stack spacing={0.25} sx={{ flex: 1, minWidth: 0 }}>
            <Stack direction="row" alignItems="center" spacing={1.2}>
              <IconButton
                color="inherit"
                edge="start"
                onClick={() => dispatch(toggleSidebar())}
                sx={{ display: { xs: 'inline-flex', md: sidebarOpen ? 'none' : 'inline-flex' } }}
                aria-label={sidebarOpen ? 'Open navigation menu' : 'Show sidebar'}
              >
                {sidebarOpen ? <FiMenu /> : <FiChevronRight />}
              </IconButton>
              <Typography variant="subtitle1" fontWeight={800} noWrap>
                {breadcrumbLabels[location.pathname] || 'Workspace'}
              </Typography>
            </Stack>
            <BreadcrumbTrail />
          </Stack>
          <Stack direction="row" spacing={1} alignItems="center">
            {['/dashboard', '/procurement', '/vendors'].includes(location.pathname) ? (
              <Box sx={{ display: { xs: 'none', md: 'block' } }}>
                <SearchBar
                  value={searchVal}
                  onChange={handleGlobalSearchChange}
                  placeholder={
                    location.pathname === '/dashboard'
                      ? 'Search activities...'
                      : location.pathname === '/procurement'
                        ? 'Search requests...'
                        : 'Search vendors...'
                  }
                />
              </Box>
            ) : (
              <Tooltip title="Search dashboard activities">
                <IconButton aria-label="Search dashboard" onClick={() => navigate('/dashboard', { state: { focusActivitySearch: true } })}>
                  <FiSearch />
                </IconButton>
              </Tooltip>
            )}
            <Tooltip title="Notifications">
              <IconButton aria-label={`${unreadCount} unread notifications`} onClick={() => dispatch(toggleNotificationDrawer())}>
                <Badge color="secondary" badgeContent={unreadCount}>
                  <FiBell />
                </Badge>
              </IconButton>
            </Tooltip>
            <Tooltip title="Toggle theme">
              <IconButton aria-label={`Switch to ${mode === 'light' ? 'dark' : 'light'} mode`} onClick={() => dispatch(toggleMode())}>
                {mode === 'light' ? <FiMoon /> : <FiSun />}
              </IconButton>
            </Tooltip>
            <Tooltip title="Profile">
              <IconButton aria-label="Profile menu" onClick={handleProfileClick}>
                <Avatar sx={{ width: 34, height: 34, bgcolor: 'secondary.main' }}>{initialsFromName(user?.name)}</Avatar>
              </IconButton>
            </Tooltip>
          </Stack>
        </Toolbar>
      </AppBar>
      <Box component="nav" sx={{ width: { md: sidebarOpen ? drawerWidth : 0 }, flexShrink: { md: 0 } }}>
        <Drawer
          variant={isMobile ? 'temporary' : 'persistent'}
          open={sidebarOpen}
          onClose={() => dispatch(setSidebarOpen(false))}
          ModalProps={{ keepMounted: true }}
          sx={{
            '& .MuiDrawer-paper': {
              width: drawerWidth,
              boxSizing: 'border-box',
              borderRight: '1px solid rgba(148, 163, 184, 0.15)',
              background:
                mode === 'dark'
                  ? 'linear-gradient(180deg, rgba(8,15,27,0.96) 0%, rgba(10,18,31,0.94) 100%)'
                  : 'linear-gradient(180deg, rgba(255,255,255,0.94) 0%, rgba(247,250,255,0.92) 100%)',
            },
          }}
        >
          {drawerContent}
        </Drawer>
      </Box>
      <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, md: 3 }, width: '100%' }}>
        <Toolbar />
        <Outlet />
        <Box
          component="footer"
          sx={{
            mt: 4,
            py: 2,
            px: 1,
            color: 'text.secondary',
            display: 'flex',
            justifyContent: 'space-between',
            gap: 2,
            flexWrap: 'wrap',
          }}
        >
          <Typography variant="body2">© 2026 e-GRCP Platform</Typography>
          <Typography variant="body2">Enterprise Governance, Risk, Compliance & Procurement</Typography>
        </Box>
      </Box>
      <Menu anchorEl={anchorEl} open={openProfileMenu} onClose={handleProfileClose}>
        <MenuItem onClick={handleProfileClose}>
          <ListItemIcon>
            <FiUser />
          </ListItemIcon>
          Profile
        </MenuItem>
        <MenuItem onClick={handleLogout}>
          <ListItemIcon>
            <FiLogOut />
          </ListItemIcon>
          Logout
        </MenuItem>
      </Menu>
      <NotificationPanel open={drawerOpen} onClose={() => dispatch(closeNotificationDrawer())} />
    </Box>
  );
}


