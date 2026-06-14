'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase/client';

interface UserWithRole {
  user_id: string;
  email: string;
  role: 'admin' | 'user';
  created_at: string;
}

interface Property {
  id: string;
  title: string;
  location: string;
  price_value: number;
  price_label: string;
  status: 'FOR SALE' | 'FOR RENT';
  is_featured: boolean;
}

export default function AdminDashboard() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [users, setUsers] = useState<UserWithRole[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [activeTab, setActiveTab] = useState<'properties' | 'users'>('properties');
  
  // Loading & Error States
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingProperties, setLoadingProperties] = useState(true);
  const [usersError, setUsersError] = useState<string | null>(null);
  const [propertiesError, setPropertiesError] = useState<string | null>(null);
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);
  const [updatingPropertyId, setUpdatingPropertyId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Search filters
  const [propertySearch, setPropertySearch] = useState('');
  const [userSearch, setUserSearch] = useState('');

  useEffect(() => {
    // Get current authenticated user
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setCurrentUser(session?.user ?? null);
    };

    checkUser();
    fetchProperties();
    fetchUsers();
  }, []);

  // Show a temporary success/error toast
  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Fetch properties
  const fetchProperties = async () => {
    setLoadingProperties(true);
    setPropertiesError(null);
    try {
      const { data, error } = await supabase
        .from('properties')
        .select('id, title, location, price_value, price_label, status, is_featured')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProperties(data || []);
    } catch (err: any) {
      console.error('Error fetching properties:', err);
      setPropertiesError(err.message || 'Failed to load properties.');
    } finally {
      setLoadingProperties(false);
    }
  };

  // Fetch users & roles using RPC
  const fetchUsers = async () => {
    setLoadingUsers(true);
    setUsersError(null);
    try {
      const { data, error } = await (supabase as any).rpc('get_users_with_roles');
      if (error) throw error;
      setUsers(data || []);
    } catch (err: any) {
      console.error('Error fetching users:', err);
      setUsersError(err.message || 'Failed to load users and roles.');
    } finally {
      setLoadingUsers(false);
    }
  };

  // Toggle is_featured for a property
  const handleToggleFeatured = async (propertyId: string, currentVal: boolean) => {
    setUpdatingPropertyId(propertyId);
    try {
      const newVal = !currentVal;
      const { error } = await (supabase.from('properties') as any)
        .update({ is_featured: newVal })
        .eq('id', propertyId);

      if (error) throw error;

      // Update state locally
      setProperties(prev => 
        prev.map(p => p.id === propertyId ? { ...p, is_featured: newVal } : p)
      );
      showToast('Property featured status updated successfully.');
    } catch (err: any) {
      console.error('Error updating property:', err);
      showToast(err.message || 'Failed to update property status.', 'error');
    } finally {
      setUpdatingPropertyId(null);
    }
  };

  // Update user role using RPC
  const handleUpdateRole = async (targetUserId: string, newRole: 'admin' | 'user') => {
    // Self-demotion protection check
    if (targetUserId === currentUser?.id && newRole === 'user') {
      showToast('You cannot demote yourself from Administrator to prevent lockout.', 'error');
      return;
    }

    setUpdatingUserId(targetUserId);
    try {
      const { error } = await (supabase as any).rpc('update_user_role', {
        target_user_id: targetUserId,
        new_role: newRole
      });

      if (error) throw error;

      // Update state locally
      setUsers(prev => 
        prev.map(u => u.user_id === targetUserId ? { ...u, role: newRole } : u)
      );
      showToast(`User role updated to ${newRole} successfully.`);
    } catch (err: any) {
      console.error('Error updating user role:', err);
      showToast(err.message || 'Failed to update user role.', 'error');
    } finally {
      setUpdatingUserId(null);
    }
  };

  // Filters
  const filteredProperties = properties.filter(p => 
    p.title.toLowerCase().includes(propertySearch.toLowerCase()) ||
    p.location.toLowerCase().includes(propertySearch.toLowerCase())
  );

  const filteredUsers = users.filter(u => 
    u.email.toLowerCase().includes(userSearch.toLowerCase())
  );

  // Stats calculation
  const totalProperties = properties.length;
  const featuredCount = properties.filter(p => p.is_featured).length;
  const totalUsers = users.length;
  const adminCount = users.filter(u => u.role === 'admin').length;

  return (
    <div className="min-h-screen bg-background-light dark:bg-[#0c1816] text-[#19322F] dark:text-gray-100 flex flex-col antialiased">
      {/* Material Design Icons & Symbols */}
      <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@24,400,0,0" rel="stylesheet" />
      <link href="https://fonts.googleapis.com/icon?family=Material+Icons" rel="stylesheet" />

      {/* Header */}
      <header className="bg-white dark:bg-[#112623] border-b border-gray-100 dark:border-mosque/20 py-4 px-6 sm:px-8 flex items-center justify-between shadow-xs sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center justify-center w-10 h-10 bg-mosque rounded-lg text-white shadow-soft">
            <span className="material-symbols-rounded text-2xl">real_estate_agent</span>
          </Link>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-[#19322F] dark:text-white leading-none">LuxeEstate</h1>
            <span className="text-xs text-mosque font-semibold dark:text-hint-of-green">Admin Console</span>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          {currentUser && (
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-sm font-semibold truncate max-w-[180px]">{currentUser.email}</span>
              <span className="text-[10px] text-mosque font-bold uppercase tracking-wider dark:text-hint-of-green">Root Admin</span>
            </div>
          )}
          <Link href="/" className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-nordic-dark/10 hover:border-mosque rounded-full text-xs font-semibold hover:text-mosque transition-all bg-white/50 dark:bg-white/5 cursor-pointer">
            <span className="material-icons text-sm">home</span>
            Back to Site
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 sm:p-8 space-y-8">
        
        {/* Toast Notification */}
        {toastMessage && (
          <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3.5 rounded-xl shadow-lg border animate-slide-up ${
            toastMessage.type === 'success' 
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400' 
              : 'bg-red-500/10 border-red-500/20 text-red-600 dark:text-red-400'
          }`}>
            <span className="material-icons text-lg">
              {toastMessage.type === 'success' ? 'check_circle' : 'error'}
            </span>
            <span className="text-sm font-medium">{toastMessage.text}</span>
          </div>
        )}

        {/* Stats Section */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1 */}
          <div className="bg-white dark:bg-[#152e2a] border border-gray-100 dark:border-mosque/20 p-5 rounded-2xl shadow-soft flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-mosque/10 text-mosque flex items-center justify-center dark:bg-mosque/30 dark:text-white">
              <span className="material-symbols-rounded text-2xl">home_work</span>
            </div>
            <div>
              <p className="text-xs text-nordic-muted dark:text-gray-400 font-medium">Total Properties</p>
              <h3 className="text-2xl font-bold dark:text-white mt-0.5">{loadingProperties ? '...' : totalProperties}</h3>
            </div>
          </div>
          {/* Card 2 */}
          <div className="bg-white dark:bg-[#152e2a] border border-gray-100 dark:border-mosque/20 p-5 rounded-2xl shadow-soft flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center dark:bg-amber-500/20 dark:text-amber-400">
              <span className="material-symbols-rounded text-2xl">star_rate</span>
            </div>
            <div>
              <p className="text-xs text-nordic-muted dark:text-gray-400 font-medium">Featured Properties</p>
              <h3 className="text-2xl font-bold dark:text-white mt-0.5">{loadingProperties ? '...' : featuredCount}</h3>
            </div>
          </div>
          {/* Card 3 */}
          <div className="bg-white dark:bg-[#152e2a] border border-gray-100 dark:border-mosque/20 p-5 rounded-2xl shadow-soft flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center dark:bg-blue-500/20 dark:text-blue-400">
              <span className="material-symbols-rounded text-2xl">people</span>
            </div>
            <div>
              <p className="text-xs text-nordic-muted dark:text-gray-400 font-medium">Registered Users</p>
              <h3 className="text-2xl font-bold dark:text-white mt-0.5">{loadingUsers ? '...' : totalUsers}</h3>
            </div>
          </div>
          {/* Card 4 */}
          <div className="bg-white dark:bg-[#152e2a] border border-gray-100 dark:border-mosque/20 p-5 rounded-2xl shadow-soft flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center dark:bg-emerald-500/20 dark:text-emerald-400">
              <span className="material-symbols-rounded text-2xl">admin_panel_settings</span>
            </div>
            <div>
              <p className="text-xs text-nordic-muted dark:text-gray-400 font-medium">Administrators</p>
              <h3 className="text-2xl font-bold dark:text-white mt-0.5">{loadingUsers ? '...' : adminCount}</h3>
            </div>
          </div>
        </section>

        {/* Tab Controls */}
        <section className="bg-white dark:bg-[#152e2a] p-1.5 rounded-xl border border-gray-100 dark:border-mosque/20 shadow-soft inline-flex">
          <button
            onClick={() => setActiveTab('properties')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'properties'
                ? 'bg-mosque text-white shadow-sm'
                : 'text-nordic-muted hover:text-[#19322F] dark:hover:text-white'
            }`}
          >
            <span className="material-symbols-rounded text-lg">house</span>
            Properties Management
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'users'
                ? 'bg-mosque text-white shadow-sm'
                : 'text-nordic-muted hover:text-[#19322F] dark:hover:text-white'
            }`}
          >
            <span className="material-symbols-rounded text-lg">group</span>
            User Roles Management
          </button>
        </section>

        {/* Tab Content: Properties */}
        {activeTab === 'properties' && (
          <section className="bg-white dark:bg-[#152e2a] border border-gray-100 dark:border-mosque/20 rounded-2xl shadow-soft overflow-hidden">
            {/* Search header */}
            <div className="p-6 border-b border-gray-100 dark:border-mosque/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold">Properties Directory</h2>
                <p className="text-xs text-nordic-muted dark:text-gray-400 mt-0.5">Toggle is_featured and review property details.</p>
              </div>
              <div className="relative max-w-sm w-full">
                <span className="material-icons absolute left-3.5 top-1/2 -translate-y-1/2 text-nordic-muted text-lg">search</span>
                <input
                  type="text"
                  placeholder="Search by title or location..."
                  value={propertySearch}
                  onChange={(e) => setPropertySearch(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-[#1a3833] border border-gray-150 dark:border-mosque/30 rounded-xl py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-mosque transition-colors placeholder:text-gray-400 dark:placeholder:text-gray-500"
                />
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              {loadingProperties ? (
                <div className="p-12 text-center text-nordic-muted dark:text-gray-400">
                  <div className="animate-spin rounded-full h-8 w-8 border-4 border-mosque border-t-transparent mx-auto mb-3"></div>
                  Loading properties...
                </div>
              ) : propertiesError ? (
                <div className="p-8 text-center text-red-500">{propertiesError}</div>
              ) : filteredProperties.length === 0 ? (
                <div className="p-12 text-center text-nordic-muted dark:text-gray-400">No properties found.</div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50/50 dark:bg-mosque/5 border-b border-gray-100 dark:border-mosque/10">
                      <th className="p-4 pl-6 text-xs font-bold uppercase tracking-wider text-nordic-muted dark:text-gray-400">Property Details</th>
                      <th className="p-4 text-xs font-bold uppercase tracking-wider text-nordic-muted dark:text-gray-400">Price</th>
                      <th className="p-4 text-xs font-bold uppercase tracking-wider text-nordic-muted dark:text-gray-400">Status</th>
                      <th className="p-4 text-xs font-bold uppercase tracking-wider text-nordic-muted dark:text-gray-400 text-center">Featured status</th>
                      <th className="p-4 pr-6 text-xs font-bold uppercase tracking-wider text-nordic-muted dark:text-gray-400 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-mosque/10">
                    {filteredProperties.map((property) => (
                      <tr key={property.id} className="hover:bg-gray-50/20 dark:hover:bg-mosque/5 transition-colors">
                        <td className="p-4 pl-6 max-w-sm">
                          <div className="font-semibold text-sm truncate">{property.title}</div>
                          <div className="text-xs text-nordic-muted dark:text-gray-400 truncate mt-0.5">{property.location}</div>
                        </td>
                        <td className="p-4">
                          <div className="font-bold text-sm">{property.price_label}</div>
                        </td>
                        <td className="p-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${
                            property.status === 'FOR SALE' 
                              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' 
                              : 'bg-sky-500/10 text-sky-600 dark:text-sky-400'
                          }`}>
                            {property.status === 'FOR SALE' ? 'Buy' : 'Rent'}
                          </span>
                        </td>
                        <td className="p-4 text-center">
                          <button
                            onClick={() => handleToggleFeatured(property.id, property.is_featured)}
                            disabled={updatingPropertyId === property.id}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                              property.is_featured 
                                ? 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-400' 
                                : 'bg-gray-100 dark:bg-[#1a3833] hover:bg-gray-200 text-nordic-muted hover:text-nordic-dark dark:hover:text-white'
                            } disabled:opacity-50 disabled:cursor-not-allowed`}
                          >
                            <span className="material-icons text-sm">
                              {property.is_featured ? 'star' : 'star_border'}
                            </span>
                            {property.is_featured ? 'Featured' : 'Standard'}
                          </button>
                        </td>
                        <td className="p-4 pr-6 text-right">
                          <Link
                            href={`/properties/${property.id}`} // link to view/edit detail if slug/id dynamic route works
                            className="inline-flex items-center justify-center p-2 text-mosque hover:bg-mosque/10 rounded-lg transition-colors cursor-pointer"
                            title="View Property Page"
                          >
                            <span className="material-icons text-lg">visibility</span>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </section>
        )}

        {/* Tab Content: Users */}
        {activeTab === 'users' && (
          <section className="bg-white dark:bg-[#152e2a] border border-gray-100 dark:border-mosque/20 rounded-2xl shadow-soft overflow-hidden">
            {/* Search header */}
            <div className="p-6 border-b border-gray-100 dark:border-mosque/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold">Users Registry</h2>
                <p className="text-xs text-nordic-muted dark:text-gray-400 mt-0.5">Manage roles for authenticated users.</p>
              </div>
              <div className="relative max-w-sm w-full">
                <span className="material-icons absolute left-3.5 top-1/2 -translate-y-1/2 text-nordic-muted text-lg">search</span>
                <input
                  type="text"
                  placeholder="Search users by email..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-[#1a3833] border border-gray-150 dark:border-mosque/30 rounded-xl py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-mosque transition-colors placeholder:text-gray-400 dark:placeholder:text-gray-500"
                />
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              {loadingUsers ? (
                <div className="p-12 text-center text-nordic-muted dark:text-gray-400">
                  <div className="animate-spin rounded-full h-8 w-8 border-4 border-mosque border-t-transparent mx-auto mb-3"></div>
                  Loading users and roles...
                </div>
              ) : usersError ? (
                <div className="p-8 text-center text-red-500">{usersError}</div>
              ) : filteredUsers.length === 0 ? (
                <div className="p-12 text-center text-nordic-muted dark:text-gray-400">No users found.</div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50/50 dark:bg-mosque/5 border-b border-gray-100 dark:border-mosque/10">
                      <th className="p-4 pl-6 text-xs font-bold uppercase tracking-wider text-nordic-muted dark:text-gray-400">User Email</th>
                      <th className="p-4 text-xs font-bold uppercase tracking-wider text-nordic-muted dark:text-gray-400">User ID</th>
                      <th className="p-4 text-xs font-bold uppercase tracking-wider text-nordic-muted dark:text-gray-400">Signed Up Date</th>
                      <th className="p-4 text-xs font-bold uppercase tracking-wider text-nordic-muted dark:text-gray-400">Role Status</th>
                      <th className="p-4 pr-6 text-xs font-bold uppercase tracking-wider text-nordic-muted dark:text-gray-400 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-mosque/10">
                    {filteredUsers.map((user) => {
                      const isSelf = user.user_id === currentUser?.id;
                      return (
                        <tr key={user.user_id} className="hover:bg-gray-50/20 dark:hover:bg-mosque/5 transition-colors">
                          <td className="p-4 pl-6">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-sm">{user.email}</span>
                              {isSelf && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded bg-mosque text-white text-[9px] font-bold uppercase tracking-wider">
                                  You
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="p-4">
                            <code className="text-xs text-nordic-muted dark:text-gray-400 font-mono select-all bg-gray-100 dark:bg-[#1a3833] px-1.5 py-0.5 rounded">{user.user_id}</code>
                          </td>
                          <td className="p-4 text-sm text-nordic-muted dark:text-gray-400">
                            {new Date(user.created_at).toLocaleDateString(undefined, { 
                              year: 'numeric', 
                              month: 'short', 
                              day: 'numeric' 
                            })}
                          </td>
                          <td className="p-4">
                            <div className="relative inline-block w-40">
                              <select
                                value={user.role}
                                disabled={updatingUserId === user.user_id || isSelf}
                                onChange={(e) => handleUpdateRole(user.user_id, e.target.value as 'admin' | 'user')}
                                className="w-full bg-gray-50 dark:bg-[#1a3833] border border-gray-200 dark:border-mosque/30 rounded-xl px-3 py-1.5 text-xs font-semibold focus:outline-none focus:border-mosque transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed text-[#19322F] dark:text-white"
                              >
                                <option value="user">User</option>
                                <option value="admin">Administrator</option>
                              </select>
                            </div>
                          </td>
                          <td className="p-4 pr-6 text-right">
                            {updatingUserId === user.user_id && (
                              <div className="animate-spin rounded-full h-4 w-4 border-2 border-mosque border-t-transparent inline-block"></div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
