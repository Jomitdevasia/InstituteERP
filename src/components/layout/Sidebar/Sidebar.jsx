import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  IoHome, IoPeople, IoBook, IoPerson, IoCalendar, 
  IoSchool, IoWallet, IoChatbubbles, IoBarChart, 
  IoLogOut, IoMenu, IoClose, IoBusiness, IoSettings
} from 'react-icons/io5';
import { useAuth } from '../../../hooks/useAuth';
import './Sidebar.css';

const Sidebar = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const { user, logout } = useAuth();

  // Define all possible menu items with their permission keys
  const allMenuItems = [
    { path: '/dashboard', label: 'Dashboard', icon: <IoHome />, permKey: 'dashboard' },
    { path: '/students', label: 'Students', icon: <IoPeople />, permKey: 'students' },
    { path: '/courses', label: 'Courses', icon: <IoBook />, permKey: 'courses' },
    { path: '/teachers', label: 'Teachers', icon: <IoPerson />, permKey: 'teachers' },
    { path: '/schedule', label: 'Schedule', icon: <IoCalendar />, permKey: 'schedule' },
    { path: '/exams', label: 'Exams', icon: <IoSchool />, permKey: 'exams' },
    { path: '/fees', label: 'Student Fees', icon: <IoWallet />, permKey: 'fees' },
    { path: '/finance', label: 'Finance', icon: <IoWallet />, permKey: 'finance' },
    { path: '/communication', label: 'Communication', icon: <IoChatbubbles />, permKey: 'communication' },
    { path: '/reports', label: 'Reports', icon: <IoBarChart />, permKey: 'reports' },
    { path: '/profile', label: 'My Profile', icon: <IoPerson />, permKey: 'profile' },
    { path: '/settings', label: 'Settings', icon: <IoSettings />, permKey: 'settings' },
  ];

  const role = user?.role;
  const permissions = user?.permissions || {};

  // Helper: check if user has view permission for a given permKey
  const hasViewPermission = (permKey) => {
    const perm = permissions[permKey];
    if (!perm) return false;
    // Support both { view: true } and plain true (legacy)
    return perm === true || perm?.view === true;
  };

  // Filter menu items: admin sees everything (except profile if desired)
  const menuItems = allMenuItems.filter(item => {
    // Optionally hide "My Profile" for admin (change to false if you want profile for admin)
    // Hide Profile for admin, student, OR teacher
if (item.permKey === 'profile' && (role === 'admin' || role === 'student' || role === 'teacher')) return false;
    
    // Admin bypass: show all other items without checking permissions
    if (role === 'admin') return true;
    
    // Non-admin: check permission
    return hasViewPermission(item.permKey);
  });

  // Optional debug (remove after fixing)
  // console.log('Sidebar - role:', role, 'menuItems count:', menuItems.length);

  const toggleSidebar = () => setIsCollapsed(!isCollapsed);
  const toggleMobile = () => setIsMobileOpen(!isMobileOpen);

  return (
    <>
      {/* Mobile Menu Button */}
      <button className="mobile-menu-btn" onClick={toggleMobile}>
        {isMobileOpen ? <IoClose /> : <IoMenu />}
      </button>

      {/* Overlay for mobile */}
      {isMobileOpen && <div className="sidebar-overlay" onClick={toggleMobile}></div>}

      {/* Sidebar */}
      <aside className={`sidebar ${isCollapsed ? 'collapsed' : ''} ${isMobileOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-header">
          <div className="logo">
            <div className="logo-icon">
              <IoBusiness />
            </div>
            {!isCollapsed && (
              <div className="logo-text">
                <h2>ASSISI ERP</h2>
                <p>Language Institute</p>
              </div>
            )}
          </div>
          <button className="collapse-btn" onClick={toggleSidebar}>
            {isCollapsed ? '→' : '←'}
          </button>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => 
                `sidebar-link ${isActive ? 'active' : ''}`
              }
              onClick={() => setIsMobileOpen(false)}
            >
              <span className={item.permKey === 'settings' ? 'sidebar-icon settings-icon' : 'sidebar-icon'}>
                {item.icon}
              </span>
              {!isCollapsed && <span className="sidebar-label">{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button className="sidebar-link logout-btn" onClick={logout}>
            <span className="sidebar-icon"><IoLogOut /></span>
            {!isCollapsed && <span className="sidebar-label">Logout</span>}
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;