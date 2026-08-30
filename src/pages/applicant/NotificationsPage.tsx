import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { StorageService } from '../../services/storageService';
import { NotificationItem } from '../../types';
import { useToast } from '../../context/ToastContext';
import {
  Bell,
  CheckCheck,
  Info,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  ExternalLink
} from 'lucide-react';

export const NotificationsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  useEffect(() => {
    loadNotifications();
  }, [currentUser]);

  const loadNotifications = () => {
    const isAdmin = currentUser.role !== 'applicant';
    const list = StorageService.getNotifications().filter(n => {
      if (isAdmin) {
        // Admin portal: HR/committee-directed items only (incl. 'all' broadcasts to staff).
        const adminRoles = ['hr_admin', 'super_admin', 'selection_committee'];
        return n.userId === 'all' || (n.recipientRole ? adminRoles.includes(n.recipientRole) : false);
      }
      // Applicant portal: only notifications addressed to THIS applicant.
      return n.userId === currentUser.id && n.recipientRole === 'applicant';
    });
    setNotifications(list);
  };

  const handleMarkAllRead = () => {
    StorageService.markAllNotificationsAsRead();
    loadNotifications();
    showToast('All notifications marked as read', 'success');
  };

  const handleMarkRead = (id: string) => {
    StorageService.markNotificationAsRead(id);
    loadNotifications();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white p-6 rounded-xl border border-[#DCE3EA] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#123A63]">Recruitment Notifications</h1>
          <p className="text-xs text-[#5F6B7A] mt-0.5">
            Real-time updates regarding status transitions, interview calls, and recruitment announcements.
          </p>
        </div>
        {notifications.some(n => !n.isRead) && (
          <button
            onClick={handleMarkAllRead}
            className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5 self-start sm:self-auto"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            <span>Mark All as Read</span>
          </button>
        )}
      </div>

      {/* List */}
      <div className="bg-white rounded-xl border border-[#DCE3EA] shadow-card overflow-hidden">
        {notifications.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <Bell className="w-10 h-10 text-gray-300 mx-auto" />
            <h3 className="text-sm font-bold text-[#123A63]">No notifications yet</h3>
            <p className="text-xs text-[#5F6B7A]">You will receive real-time alerts when your application progresses.</p>
          </div>
        ) : (
          <div className="divide-y divide-[#DCE3EA]">
            {notifications.map(notif => {
              let Icon = Info;
              let iconBg = 'bg-blue-50 text-[#123A63] border-blue-200';

              if (notif.type === 'success') {
                Icon = CheckCircle2;
                iconBg = 'bg-emerald-50 text-[#279B63] border-emerald-200';
              } else if (notif.type === 'warning') {
                Icon = AlertTriangle;
                iconBg = 'bg-orange-50 text-[#E8892E] border-orange-200';
              } else if (notif.type === 'error') {
                Icon = AlertCircle;
                iconBg = 'bg-red-50 text-[#C94949] border-red-200';
              }

              return (
                <div
                  key={notif.id}
                  onClick={() => handleMarkRead(notif.id)}
                  className={`p-4 sm:p-5 transition flex items-start justify-between gap-4 cursor-pointer ${
                    !notif.isRead ? 'bg-[#F0F5FA]/60 font-semibold' : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div className={`w-9 h-9 rounded-lg border flex items-center justify-center flex-shrink-0 mt-0.5 ${iconBg}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-bold text-[#123A63]">{notif.title}</h4>
                        {!notif.isRead && (
                          <span className="w-2 h-2 rounded-full bg-[#007D82]"></span>
                        )}
                      </div>
                      <p className="text-xs text-[#172033] font-normal leading-relaxed">
                        {notif.message}
                      </p>
                      <div className="text-[10px] text-[#5F6B7A]">
                        {notif.createdAt}
                      </div>
                    </div>
                  </div>

                  {notif.link && (
                    <Link
                      to={notif.link}
                      className="text-xs font-semibold text-[#007D82] hover:underline flex items-center gap-1 flex-shrink-0"
                    >
                      <span>View</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
