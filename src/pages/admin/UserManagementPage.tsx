import React, { useState, useEffect } from 'react';
import { StorageService } from '../../services/storageService';
import { User, UserRole } from '../../types';
import { hashPassword } from '../../data/mockData';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Modal } from '../../components/common/Modal';
import { INSTITUTES_AND_DEPARTMENTS } from '../../data/mockData';
import {
  Users,
  UserPlus,
  ShieldCheck,
  Lock,
  KeyRound,
  CheckCircle2,
  XCircle,
  Building,
  Mail,
  ShieldAlert
} from 'lucide-react';

export const UserManagementPage: React.FC = () => {
  const { currentUser, updateCurrentUser } = useAuth();
  const { showToast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [createUserModalOpen, setCreateUserModalOpen] = useState(false);

  // New user form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('hr_admin');
  const [institute, setInstitute] = useState('School of Engineering & Technology');
  const [department, setDepartment] = useState('Computer Science & Engineering');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = () => {
    setUsers(StorageService.getUsers());
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) {
      showToast('Please provide name and email', 'error');
      return;
    }

    StorageService.createUser({
      name,
      email,
      role,
      institute,
      department,
      // TODO(backend): email a one-time password / invite instead of a default.
      passwordHash: hashPassword('ChangeMe@2026'),
      emailVerified: true
    } as Omit<User, 'id' | 'createdAt' | 'status'>, currentUser);

    showToast(`Account created for ${name}. Temporary password: ChangeMe@2026`, 'success');
    setCreateUserModalOpen(false);
    setName('');
    setEmail('');
    loadUsers();
  };

  const activeSuperAdmins = () =>
    StorageService.getUsers().filter(u => u.role === 'super_admin' && u.status === 'Active');

  const handleToggleStatus = (userId: string, userName: string) => {
    if (userId === currentUser.id) {
      showToast('You cannot deactivate your own account.', 'error');
      return;
    }
    const target = StorageService.getUsers().find(u => u.id === userId);
    if (target?.role === 'super_admin' && target.status === 'Active' && activeSuperAdmins().length <= 1) {
      showToast('Cannot deactivate the last active Super Administrator.', 'error');
      return;
    }
    StorageService.toggleUserStatus(userId, currentUser);
    showToast(`Account status updated for ${userName}`, 'info');
    loadUsers();
  };

  const handleChangeRole = (userId: string, newRole: UserRole) => {
    const target = StorageService.getUsers().find(u => u.id === userId);
    // Protect the last active super admin from being demoted.
    if (target?.role === 'super_admin' && newRole !== 'super_admin' && activeSuperAdmins().length <= 1) {
      showToast('Cannot change the role of the last active Super Administrator.', 'error');
      return;
    }
    StorageService.updateUserRole(userId, newRole, currentUser);
    // Keep the live session in sync if an admin changed their own role.
    if (userId === currentUser.id) {
      updateCurrentUser({ role: newRole });
    }
    showToast('User role updated successfully', 'success');
    loadUsers();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white p-6 rounded-xl border border-[#DCE3EA] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-purple-700">
            Super Administrator Control
          </div>
          <h1 className="text-xl font-bold text-[#123A63]">User & Role Management</h1>
          <p className="text-xs text-[#5F6B7A] mt-0.5">
            Provision internal accounts for HR officers and Department Selection Committee members.
          </p>
        </div>

        <button
          onClick={() => setCreateUserModalOpen(true)}
          className="btn-primary text-xs py-2 px-3.5 flex items-center gap-1.5 shadow-sm self-start sm:self-auto font-bold"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>Provision New User</span>
        </button>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-xl border border-[#DCE3EA] shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F7F9FC] text-[#5F6B7A] uppercase text-[10px] font-bold border-b border-[#DCE3EA]">
              <tr>
                <th className="px-6 py-3">Staff Name & Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Department / School</th>
                <th className="px-4 py-3">Account Status</th>
                <th className="px-4 py-3">Last Login</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE3EA]">
              {users.map(u => (
                <tr key={u.id} className="hover:bg-[#F0F5FA]/40 transition">
                  <td className="px-6 py-3.5">
                    <div className="font-bold text-[#123A63]">{u.name}</div>
                    <div className="text-[10px] text-[#5F6B7A]">{u.email}</div>
                  </td>
                  <td className="px-4 py-3.5">
                    <select
                      value={u.role}
                      onChange={e => handleChangeRole(u.id, e.target.value as UserRole)}
                      className="text-xs font-semibold bg-gray-50 border border-gray-200 rounded px-2 py-1 text-[#123A63]"
                    >
                      <option value="super_admin">Super Admin</option>
                      <option value="hr_admin">HR Admin</option>
                      <option value="selection_committee">Selection Committee</option>
                      <option value="applicant">Applicant</option>
                    </select>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="text-[#172033]">{u.department || 'Central HR'}</div>
                    <div className="text-[10px] text-[#5F6B7A]">{u.institute}</div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded ${
                        u.status === 'Active'
                          ? 'bg-emerald-50 text-[#279B63] border border-emerald-200'
                          : 'bg-red-50 text-[#C94949] border border-red-200'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${u.status === 'Active' ? 'bg-[#279B63]' : 'bg-[#C94949]'}`} />
                      {u.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-[#5F6B7A]">
                    {u.lastLogin || 'Never'}
                  </td>
                  <td className="px-6 py-3.5 text-right space-x-2">
                    <button
                      onClick={() => handleToggleStatus(u.id, u.name)}
                      className="text-[11px] font-semibold text-[#007D82] hover:underline"
                    >
                      {u.status === 'Active' ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Provision User Modal */}
      <Modal
        isOpen={createUserModalOpen}
        onClose={() => setCreateUserModalOpen(false)}
        title="Provision Internal Administrative User"
        subtitle="Assign role-based access for university recruitment operations"
      >
        <form onSubmit={handleCreateUser} className="space-y-4 text-xs">
          <div>
            <label className="form-label">Full Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Dr. Ramesh Joshi"
              className="form-input text-xs"
            />
          </div>

          <div>
            <label className="form-label">University Email Address *</label>
            <input
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="staff.name@dypiu.ac.in"
              className="form-input text-xs"
            />
          </div>

          <div>
            <label className="form-label">Assigned Role *</label>
            <select
              value={role}
              onChange={e => setRole(e.target.value as UserRole)}
              className="form-input text-xs font-semibold text-[#123A63]"
            >
              <option value="hr_admin">HR Recruitment Admin (Manage Vacancies & Screening)</option>
              <option value="selection_committee">Selection Committee (Technical Evaluation Only)</option>
              <option value="super_admin">Super Administrator (Full System & Audit Access)</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="form-label">Institute / School</label>
              <select
                value={institute}
                onChange={e => {
                  setInstitute(e.target.value);
                  const deps = INSTITUTES_AND_DEPARTMENTS[e.target.value] || [];
                  if (deps.length > 0) setDepartment(deps[0]);
                }}
                className="form-input text-xs"
              >
                {Object.keys(INSTITUTES_AND_DEPARTMENTS).map(inst => (
                  <option key={inst} value={inst}>{inst}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label">Department / Office</label>
              <select
                value={department}
                onChange={e => setDepartment(e.target.value)}
                className="form-input text-xs"
              >
                {(INSTITUTES_AND_DEPARTMENTS[institute] || []).map(dep => (
                  <option key={dep} value={dep}>{dep}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-3 border-t border-[#DCE3EA] flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCreateUserModalOpen(false)}
              className="btn-secondary text-xs py-2 px-4"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary text-xs py-2 px-5 font-bold"
            >
              Create Account
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
