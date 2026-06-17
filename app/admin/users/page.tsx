'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';

interface UserWithRole {
  user_id: string;
  email: string;
  role: 'admin' | 'user';
  created_at: string;
}

const mockProfiles = [
  {
    name: 'Sarah Miller',
    roleName: 'Senior Broker',
    status: 'Active',
    properties: '24',
    performanceLabel: 'Sales (YTD)',
    performance: '$4.2M',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC56qX3A4ZIRCJqxha17327kptmQpANrrIT6CLj09DTQ7ZLjB0fF9cMlC1MCJKAs3hr5oUDilNrCcdzUdLAZtwX25YQblIBzVpUSa4XfyFc_WJDGvW0T1svVr884aNmze31Cl_2UkKik03EROGXyke1i6PuTAZaAtf8yMN8xLPJIAdQ5Gc1m_SqkCpADlwXPZ8fL-BWzj4Ck3PpZ1GjAGsyq9Ul9L3SmH_UnJzI-NbipFCmtQI2JJiB0TiUhogRjIBNn8TCUkubVhs'
  },
  {
    name: 'Marcus Chen',
    roleName: 'Agent',
    status: 'Away',
    properties: '8',
    performanceLabel: 'Sales (YTD)',
    performance: '$1.8M',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD6y5hdg1R7gLFSihyqty_LGTd8uQTZHpyo_det0XoV6ak0U5H9xxuTlfFTXPP3vX9dhpeIETDGBcowSSiDyHVTXQm_0Xv8KXRj-n2PLGHHBlmSsYSxlZPErAGQSycUYUlDT1FNqac9hxwpfwQ3MjO4tdj7q9Pmb8WHgzBaOMain4vzaZbThFi3Hg9-qkhofOnAi7hJ1JD3EgK6Zu5iWLE8NDph0Uhd8iHYZHNUfUzBfJN1E6NRB2EKwbx7MmgWloP-YysiRt4IfrE'
  },
  {
    name: 'Elias Thorne',
    roleName: 'Administrator',
    status: 'Active',
    properties: '-',
    performanceLabel: 'Access Level',
    performance: 'Level 5',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBxUenMO4Re0naHHGO3GB46gBwyGMA7GYH5XNQVi86xJtOVYUNoL1nn8Q65pwWZkyLQdR_vB2N8mOuxFtLT6blCwOerfNuVqSeqTpdrustLAO7-HYwjC_83sTmfBsuSmMXUPTAZub0b8Tgo2uGzoPZ2i98s_taTX232u4UPVO3NybNwYhzYw8FhvhRPAFvcI-QWnVtQO820Eex8lc8BoMd_fWRl3S6oU4opRnz9HCQOB15l5se_ousKRtbZcFE1JqcjKn1T1PrbGOE'
  },
  {
    name: 'Anna Koval',
    roleName: 'Viewer',
    status: 'Inactive',
    properties: '0',
    performanceLabel: 'Last Login',
    performance: '2mo ago',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB9R6zvnu8j58sG4eUwo-9f00NJRnaHJllOxtW7NfLtjJiAJS9xgpRhQlnDfEULT1ntyQ00kNW93vDfqmwYwX1RCQPYBbvhlrs2VOAtipQyTT3C6te7SH_slUUdDRloL7IVp9QUnB8Ivo76jM9GbGTSedRCNENz2EG_QljoMFfWvhKp0s43vQePPAzlx8RC8KtwYuwd8ToaZVZxa2XoxnstlCppJhDJRvw5Ou981GU62MElNMA1fzr6yjX_QN1QSgdX--GMTBTb22I'
  },
  {
    name: 'David O\'Conner',
    roleName: 'Agent',
    status: 'Active',
    properties: '14',
    performanceLabel: 'Sales (YTD)',
    performance: '$3.1M',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAg2jyeiLRo7sss3zX5bvvLWpJNUabZqBCz9HIWx2jcHtvG5KfoaquiQRmwZWTLpD4Rr3jS3iRzWjTa0VLibUkWK_MxV6fzcMISmS1SEsNldZilln2O3A6992ZnLgEiD8ASlQ1cFmc-XvY1X7sK_3pBGUWYHWWutX34hxrAZ-HsCMlmBgatcSpPiTXo4ICkrQ7uSf490A6Bxx60h1ac_QZQl46jo1CciIMS6fFu2O2ZozSmTaFlwiOWhN1vo5n4gXQ0gjh785OlBLQ'
  }
];

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserWithRole[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'All' | 'Agents' | 'Brokers' | 'Admins'>('All');

  useEffect(() => {
    checkCurrentUser();
    fetchUsers();
  }, []);

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  const checkCurrentUser = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    setCurrentUser(session?.user ?? null);
  };

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error } = await (supabase as any).rpc('get_users_with_roles');
      if (error) throw error;
      setUsers(data || []);
    } catch (err: any) {
      console.error('Error fetching users:', err);
      setError(err.message || 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRole = async (targetUserId: string, newRole: 'admin' | 'user') => {
    // Demotion check
    if (targetUserId === currentUser?.id && newRole === 'user') {
      showToast('You cannot demote yourself from Administrator to prevent lockout.', 'error');
      setOpenDropdownId(null);
      return;
    }

    setUpdatingUserId(targetUserId);
    setOpenDropdownId(null);
    try {
      const { error } = await (supabase as any).rpc('update_user_role', {
        target_user_id: targetUserId,
        new_role: newRole
      });

      if (error) throw error;

      setUsers(prev =>
        prev.map(u => u.user_id === targetUserId ? { ...u, role: newRole } : u)
      );
      showToast(`User role updated to ${newRole === 'admin' ? 'Administrator' : 'User'} successfully.`);
    } catch (err: any) {
      console.error('Error updating user role:', err);
      showToast(err.message || 'Failed to update user role.', 'error');
    } finally {
      setUpdatingUserId(null);
    }
  };

  const handleAddUserPlaceholder = () => {
    showToast('Add user functionality is under construction.', 'success');
  };

  const handleSuspendPlaceholder = (name: string) => {
    showToast(`Suspension of user "${name}" is restricted.`, 'error');
    setOpenDropdownId(null);
  };

  // Map database users to design mockups deterministically
  const mappedUsers = users.map(user => {
    const email = user.email || 'user@luxuryestates.com';
    
    // Deterministic match index
    const charSum = email.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const mockIndex = charSum % mockProfiles.length;
    const mock = mockProfiles[mockIndex];

    // Parse visual name from email
    const namePart = email.split('@')[0];
    const nameWords = namePart.split(/[._-]/);
    const formattedName = nameWords.map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

    // For seeded/known users or admin role, force alignment
    const finalRole = user.role === 'admin' ? 'Administrator' : mock.roleName === 'Administrator' ? 'Agent' : mock.roleName;

    return {
      ...user,
      displayName: formattedName || mock.name,
      visualRole: finalRole,
      status: mock.status,
      propertiesCount: user.role === 'admin' ? '-' : mock.properties,
      performanceVal: user.role === 'admin' ? 'Level 5' : mock.performance,
      performanceLabel: user.role === 'admin' ? 'Access Level' : mock.performanceLabel,
      avatar: mock.avatar
    };
  });

  // Filtered Users
  const filteredUsers = mappedUsers.filter(u => {
    const matchesSearch = 
      u.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase());
    
    let matchesTab = true;
    if (activeTab === 'Admins') {
      matchesTab = u.role === 'admin';
    } else if (activeTab === 'Agents') {
      matchesTab = u.role === 'user' && u.visualRole.toLowerCase().includes('agent');
    } else if (activeTab === 'Brokers') {
      matchesTab = u.role === 'user' && u.visualRole.toLowerCase().includes('broker');
    }

    return matchesSearch && matchesTab;
  });

  // Dynamic calculations
  const totalUsersCount = users.length;
  const adminCount = users.filter(u => u.role === 'admin').length;
  const userCount = users.filter(u => u.role === 'user').length;

  return (
    <main className="flex-grow px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full pb-12 py-10 flex flex-col">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3.5 rounded-xl shadow-lg border bg-white dark:bg-gray-800 animate-slide-up ${
          toastMessage.type === 'success' 
            ? 'border-emerald-500/20 text-emerald-605 dark:text-emerald-400' 
            : 'border-red-500/20 text-red-605 dark:text-red-400'
        }`}>
          <span className="material-icons text-lg">
            {toastMessage.type === 'success' ? 'check_circle' : 'error'}
          </span>
          <span className="text-sm font-medium">{toastMessage.text}</span>
        </div>
      )}

      {/* Route Indicator Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-nordic/50 dark:text-gray-500 mb-2">
        <span className="font-medium">Admin Console</span>
        <span className="material-icons text-[14px]">chevron_right</span>
        <span className="text-mosque dark:text-hint-green font-semibold">User Directory</span>
      </nav>

      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-nordic dark:text-white font-display">User Directory</h1>
          <p className="text-nordic/60 dark:text-gray-400 mt-1 text-sm">Manage user access and roles for your properties.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <div className="relative group w-full md:w-80">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className="material-icons text-nordic/40 group-focus-within:text-mosque text-xl">search</span>
            </div>
            <input 
              className="block w-full pl-10 pr-3 py-2.5 border-none rounded-lg bg-white dark:bg-gray-800 text-nordic dark:text-white shadow-soft placeholder-nordic/30 focus:ring-2 focus:ring-mosque focus:bg-white transition-all text-sm" 
              placeholder="Search by name, email..." 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button 
            onClick={handleAddUserPlaceholder}
            className="inline-flex items-center justify-center px-4 py-2.5 border border-mosque text-sm font-medium rounded-lg text-mosque bg-transparent hover:bg-mosque/5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-mosque transition-colors whitespace-nowrap cursor-pointer dark:text-hint-green dark:border-hint-green dark:hover:bg-hint-green/10"
          >
            <span className="material-icons text-lg mr-2">add</span>
            Add User
          </button>
        </div>
      </div>

      {/* Stats Counter Section (Optional enhancement aligned with mockup colors) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        <div className="bg-white dark:bg-[#152e2a] p-5 rounded-xl border border-mosque/10 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Users</p>
            <p className="text-2xl font-bold text-nordic dark:text-white mt-1">{loading ? '...' : totalUsersCount}</p>
          </div>
          <div className="h-10 w-10 rounded-full bg-mosque/10 flex items-center justify-center text-mosque dark:bg-mosque/20 dark:text-hint-green">
            <span className="material-icons">people</span>
          </div>
        </div>
        
        <div className="bg-white dark:bg-[#152e2a] p-5 rounded-xl border border-mosque/10 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Administrators</p>
            <p className="text-2xl font-bold text-nordic dark:text-white mt-1">{loading ? '...' : adminCount}</p>
          </div>
          <div className="h-10 w-10 rounded-full bg-hint-green flex items-center justify-center text-mosque">
            <span className="material-icons">admin_panel_settings</span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#152e2a] p-5 rounded-xl border border-mosque/10 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Agents & Brokers</p>
            <p className="text-2xl font-bold text-nordic dark:text-white mt-1">{loading ? '...' : userCount}</p>
          </div>
          <div className="h-10 w-10 rounded-full bg-sky-100 dark:bg-sky-950/20 flex items-center justify-center text-sky-600 dark:text-sky-400">
            <span className="material-icons">business_center</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex gap-6 border-b border-nordic/10 overflow-x-auto">
        <button 
          onClick={() => setActiveTab('All')}
          className={`pb-3 text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === 'All' ? 'text-mosque border-b-2 border-mosque' : 'text-nordic/60 hover:text-nordic dark:text-gray-400'
          }`}
        >
          All Users
        </button>
        <button 
          onClick={() => setActiveTab('Agents')}
          className={`pb-3 text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === 'Agents' ? 'text-mosque border-b-2 border-mosque' : 'text-nordic/60 hover:text-nordic dark:text-gray-400'
          }`}
        >
          Agents
        </button>
        <button 
          onClick={() => setActiveTab('Brokers')}
          className={`pb-3 text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === 'Brokers' ? 'text-mosque border-b-2 border-mosque' : 'text-nordic/60 hover:text-nordic dark:text-gray-400'
          }`}
        >
          Brokers
        </button>
        <button 
          onClick={() => setActiveTab('Admins')}
          className={`pb-3 text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === 'Admins' ? 'text-mosque border-b-2 border-mosque' : 'text-nordic/60 hover:text-nordic dark:text-gray-400'
          }`}
        >
          Admins
        </button>
      </div>

      {/* Table headers (hidden on mobile) */}
      <div className="hidden md:grid grid-cols-12 gap-4 px-6 text-xs font-semibold uppercase tracking-wider text-nordic/50 mb-2">
        <div className="col-span-4">User Details</div>
        <div className="col-span-3">Role &amp; Status</div>
        <div className="col-span-3">Performance</div>
        <div className="col-span-2 text-right">Actions</div>
      </div>

      {/* Users List */}
      <div className="space-y-4">
        {loading ? (
          <div className="p-12 text-center text-nordic/60 dark:text-gray-400">
            <div className="animate-spin rounded-full h-8 w-8 border-4 border-mosque border-t-transparent mx-auto mb-3"></div>
            Loading users...
          </div>
        ) : error ? (
          <div className="p-8 text-center text-red-500 bg-white dark:bg-gray-800 rounded-xl border border-red-100">{error}</div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-12 text-center text-gray-400 bg-white dark:bg-[#152e2a] rounded-xl border border-gray-100 dark:border-mosque/20">No users found in this directory.</div>
        ) : (
          filteredUsers.map((user) => {
            const isSelf = user.user_id === currentUser?.id;
            const isOpen = openDropdownId === user.user_id;

            return (
              <div 
                key={user.user_id} 
                className={`user-card group relative rounded-xl p-5 shadow-sm border border-transparent flex flex-col md:grid md:grid-cols-12 gap-4 items-center bg-white dark:bg-gray-800 hover:bg-active-green dark:hover:bg-mosque/20 hover:shadow-soft`}
              >
                
                {/* Details */}
                <div className="col-span-12 md:col-span-4 flex items-center w-full">
                  <div className="relative flex-shrink-0">
                    <img 
                      alt={user.displayName} 
                      className={`h-12 w-12 rounded-full object-cover border-2 border-white dark:border-mosque ${
                        user.status === 'Inactive' ? 'grayscale' : ''
                      }`} 
                      src={user.avatar}
                    />
                    {user.status === 'Active' && (
                      <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full bg-green-400 ring-2 ring-white"></span>
                    )}
                    {user.status === 'Away' && (
                      <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full bg-yellow-400 ring-2 ring-white"></span>
                    )}
                  </div>
                  
                  <div className="ml-4 overflow-hidden">
                    <div className="flex items-center gap-2">
                      <div className="text-sm font-bold text-nordic dark:text-white truncate">{user.displayName}</div>
                      {isSelf && (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-mosque text-white text-[9px] font-bold uppercase tracking-wider">
                          You
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-nordic/70 dark:text-gray-300 truncate">{user.email}</div>
                    <div className="mt-1 text-[10px] px-2 py-0.5 inline-block bg-gray-50 dark:bg-white/10 rounded text-nordic/60 dark:text-gray-400 group-hover:bg-white/50 transition-colors">
                      ID: #{user.user_id.slice(0, 8).toUpperCase()}
                    </div>
                  </div>
                </div>

                {/* Role & Status */}
                <div className="col-span-12 md:col-span-3 w-full flex items-center justify-between md:justify-start gap-4">
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold ${
                    user.role === 'admin'
                      ? 'bg-nordic text-white dark:bg-mosque'
                      : 'bg-mosque/10 text-mosque dark:bg-mosque/20 dark:text-hint-green'
                  }`}>
                    {user.visualRole}
                  </span>
                  
                  <div className="flex items-center text-xs text-nordic/60 dark:text-gray-450">
                    {user.status === 'Active' && (
                      <>
                        <span className="material-icons text-[14px] mr-1 text-mosque dark:text-hint-green">check_circle</span>
                        Active
                      </>
                    )}
                    {user.status === 'Away' && (
                      <>
                        <span className="material-icons text-[14px] mr-1 text-yellow-500">schedule</span>
                        Away
                      </>
                    )}
                    {user.status === 'Inactive' && (
                      <>
                        <span className="material-icons text-[14px] mr-1 text-gray-400">remove_circle_outline</span>
                        Inactive
                      </>
                    )}
                  </div>
                </div>

                {/* Performance */}
                <div className="col-span-12 md:col-span-3 w-full grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-nordic/50">Properties</div>
                    <div className="text-sm font-semibold text-nordic dark:text-white">{user.propertiesCount}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-nordic/50">{user.performanceLabel}</div>
                    <div className="text-sm font-semibold text-nordic dark:text-white">{user.performanceVal}</div>
                  </div>
                </div>

                {/* Change Role Button & Dropdown */}
                <div className="col-span-12 md:col-span-2 w-full flex justify-end relative">
                  <button 
                    onClick={() => setOpenDropdownId(isOpen ? null : user.user_id)}
                    disabled={updatingUserId === user.user_id}
                    className={`inline-flex items-center px-4 py-2 border border-nordic/10 bg-white dark:bg-gray-800 shadow-sm text-xs font-medium rounded-lg text-nordic dark:text-gray-300 hover:bg-nordic hover:text-white focus:outline-none transition-colors w-full md:w-auto justify-center cursor-pointer group-hover:bg-white group-hover:text-nordic dark:group-hover:bg-[#1a3833] dark:group-hover:text-white`}
                  >
                    Change Role
                    <span className="material-icons text-[16px] ml-2">expand_more</span>
                  </button>

                  {/* Dropdown Options List */}
                  {isOpen && (
                    <div className="absolute top-full right-0 mt-2 w-48 rounded-lg shadow-dropdown bg-mosque ring-1 ring-black ring-opacity-5 focus:outline-none overflow-hidden z-50 origin-top-right animate-fade-in-down border border-mosque/20">
                      <div className="py-1" role="menu">
                        <button 
                          onClick={() => handleUpdateRole(user.user_id, 'admin')}
                          className={`group flex items-center w-full px-4 py-3 text-xs text-left transition-colors cursor-pointer ${
                            user.role === 'admin' ? 'bg-white/10 text-white font-medium' : 'text-white/70 hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          <span className="material-icons text-sm mr-3 text-white/50 group-hover:text-white">shield</span>
                          Administrator
                        </button>
                        
                        <button 
                          onClick={() => handleUpdateRole(user.user_id, 'user')}
                          className={`group flex items-center w-full px-4 py-3 text-xs text-left transition-colors cursor-pointer ${
                            user.role === 'user' ? 'bg-white/10 text-white font-medium' : 'text-white/70 hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          <span className="material-icons text-sm mr-3 text-white/50 group-hover:text-white">business_center</span>
                          User (Agent/Broker)
                        </button>

                        <div className="border-t border-white/10 my-1"></div>
                        
                        <button 
                          onClick={() => handleSuspendPlaceholder(user.displayName)}
                          className="group flex items-center w-full px-4 py-3 text-xs text-left text-red-200 hover:bg-red-500/20 hover:text-red-100 transition-colors cursor-pointer"
                        >
                          <span className="material-icons text-sm mr-3 text-red-300 group-hover:text-red-100">block</span>
                          Suspend User
                        </button>
                      </div>
                    </div>
                  )}

                  {updatingUserId === user.user_id && (
                    <div className="absolute inset-0 bg-white/50 dark:bg-gray-800/50 flex items-center justify-center rounded-lg">
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-mosque border-t-transparent"></div>
                    </div>
                  )}
                </div>

              </div>
            );
          })
        )}
      </div>

      {/* Pagination Footer */}
      <footer className="mt-auto border-t border-nordic/5 bg-background-light dark:bg-background-dark py-6 flex items-center justify-between">
        <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-nordic/60 dark:text-gray-400">
              Showing <span className="font-medium text-nordic dark:text-white">1</span> to <span className="font-medium text-nordic dark:text-white">{filteredUsers.length}</span> of <span className="font-medium text-nordic dark:text-white">{totalUsersCount}</span> users
            </p>
          </div>
          <div>
            <nav aria-label="Pagination" className="relative z-0 inline-flex rounded-md shadow-none -space-x-px">
              <button disabled className="relative inline-flex items-center px-2 py-2 rounded-l-md text-sm font-medium text-nordic/50 hover:text-mosque transition-colors disabled:opacity-50 cursor-pointer">
                <span className="material-icons text-xl">chevron_left</span>
              </button>
              <button className="z-10 bg-mosque text-white relative inline-flex items-center px-4 py-2 text-sm font-medium rounded-md mx-1 shadow-sm cursor-pointer border border-transparent">
                1
              </button>
              <button disabled className="relative inline-flex items-center px-2 py-2 rounded-r-md text-sm font-medium text-nordic/50 hover:text-mosque transition-colors disabled:opacity-50 cursor-pointer">
                <span className="material-icons text-xl">chevron_right</span>
              </button>
            </nav>
          </div>
        </div>
      </footer>
    </main>
  );
}
