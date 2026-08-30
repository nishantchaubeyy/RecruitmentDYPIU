import {
  Job,
  Application,
  ApplicationStatus,
  Interview,
  AuditLog,
  NotificationItem,
  User,
  HRComment,
  StatusHistoryItem,
  InterviewEvaluation,
  ApplicationDocument
} from '../types';
import {
  INITIAL_JOBS,
  INITIAL_APPLICATIONS,
  INITIAL_INTERVIEWS,
  INITIAL_AUDIT_LOGS,
  INITIAL_NOTIFICATIONS,
  INITIAL_USERS,
  INITIAL_DOCUMENTS,
  GUEST_USER,
  verifyPassword
} from '../data/mockData';

// v2: users now carry password hashes / verification; current user defaults to guest.
const STORAGE_KEYS = {
  JOBS: 'dypiu_portal_jobs_v2',
  APPLICATIONS: 'dypiu_portal_applications_v2',
  INTERVIEWS: 'dypiu_portal_interviews_v2',
  AUDIT_LOGS: 'dypiu_portal_audit_logs_v2',
  NOTIFICATIONS: 'dypiu_portal_notifications_v2',
  USERS: 'dypiu_portal_users_v2',
  CURRENT_USER: 'dypiu_portal_current_user_v2',
  DOCUMENTS: 'dypiu_portal_documents_v2',
  SETTINGS: 'dypiu_portal_settings_v2'
};

export interface AdminSettings {
  retentionMonths: number;
  maxUploadSizeMB: number;
  autoCloseDeadlines: boolean;
  emailDigestFrequency: string;
}

const DEFAULT_SETTINGS: AdminSettings = {
  retentionMonths: 12,
  maxUploadSizeMB: 5,
  autoCloseDeadlines: true,
  emailDigestFrequency: 'Daily at 08:00 AM'
};

// Initialize Storage with fallback
function initStorage<T>(key: string, initialData: T): T {
  try {
    const existing = localStorage.getItem(key);
    if (!existing) {
      localStorage.setItem(key, JSON.stringify(initialData));
      return initialData;
    }
    return JSON.parse(existing);
  } catch (e) {
    console.error('Error reading localStorage', e);
    return initialData;
  }
}

export const StorageService = {
  // --- Initialization ---
  init() {
    initStorage(STORAGE_KEYS.JOBS, INITIAL_JOBS);
    initStorage(STORAGE_KEYS.APPLICATIONS, INITIAL_APPLICATIONS);
    initStorage(STORAGE_KEYS.INTERVIEWS, INITIAL_INTERVIEWS);
    initStorage(STORAGE_KEYS.AUDIT_LOGS, INITIAL_AUDIT_LOGS);
    initStorage(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
    initStorage(STORAGE_KEYS.USERS, INITIAL_USERS);
    initStorage(STORAGE_KEYS.DOCUMENTS, INITIAL_DOCUMENTS);
  },

  resetToDefaults() {
    localStorage.setItem(STORAGE_KEYS.JOBS, JSON.stringify(INITIAL_JOBS));
    localStorage.setItem(STORAGE_KEYS.APPLICATIONS, JSON.stringify(INITIAL_APPLICATIONS));
    localStorage.setItem(STORAGE_KEYS.INTERVIEWS, JSON.stringify(INITIAL_INTERVIEWS));
    localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(INITIAL_AUDIT_LOGS));
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(INITIAL_NOTIFICATIONS));
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(INITIAL_USERS));
  },

  // --- Auth / Current User ---
  getCurrentUser(): User {
    // Default is an unauthenticated guest — never a Super Admin.
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
      if (stored) return JSON.parse(stored);
    } catch {
      // fallback
    }
    return GUEST_USER;
  },

  // Persist the active user WITHOUT emitting a login audit event.
  // Use logLogin() only on genuine authentication.
  setCurrentUser(user: User) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
  },

  getUserByEmail(email: string): User | undefined {
    return this.getUsers().find(u => u.email.toLowerCase() === email.trim().toLowerCase());
  },

  // Validate credentials against the stored user record.
  authenticate(
    email: string,
    password: string
  ): { ok: true; user: User } | { ok: false; reason: string } {
    const user = this.getUserByEmail(email);
    if (!user) return { ok: false, reason: 'No account exists for this email address.' };
    if (user.status === 'Inactive') return { ok: false, reason: 'This account has been deactivated. Contact the administrator.' };
    if (!verifyPassword(password, user.passwordHash)) return { ok: false, reason: 'Incorrect email or password.' };
    return { ok: true, user };
  },

  logLogin(user: User) {
    this.logAction({
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: 'USER_LOGIN',
      resource: 'AUTH',
      resourceId: user.id,
      details: `User authenticated with role ${user.role}`
    });
  },

  logLogout(user: User) {
    if (user.isGuest) return;
    this.logAction({
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: 'USER_LOGOUT',
      resource: 'AUTH',
      resourceId: user.id,
      details: `User signed out`
    });
  },

  // --- Jobs ---
  getJobs(): Job[] {
    return initStorage<Job[]>(STORAGE_KEYS.JOBS, INITIAL_JOBS);
  },

  getJobById(id: string): Job | undefined {
    return this.getJobs().find(j => j.id === id);
  },

  createJob(jobData: Omit<Job, 'id' | 'referenceNumber' | 'postedDate' | 'applicationsCount'>, currentUser: User): Job {
    const jobs = this.getJobs();
    const prefix = jobData.category === 'Teaching' ? 'T' : 'NT';
    // Derive the next number from the highest existing suffix for this category
    // so numbering is per-category and cannot collide with an existing reference.
    const re = new RegExp(`/${prefix}-(\\d+)$`);
    const maxNum = jobs.reduce((max, j) => {
      const m = j.referenceNumber.match(re);
      return m ? Math.max(max, parseInt(m[1], 10)) : max;
    }, 0);
    const num = (maxNum + 1).toString().padStart(2, '0');
    const referenceNumber = `DYPIU/REC/2026/${prefix}-${num}`;
    
    const newJob: Job = {
      ...jobData,
      id: `job-${Date.now()}`,
      referenceNumber,
      postedDate: new Date().toISOString().split('T')[0],
      applicationsCount: 0
    };

    jobs.unshift(newJob);
    localStorage.setItem(STORAGE_KEYS.JOBS, JSON.stringify(jobs));

    this.logAction({
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentUser.role,
      action: 'VACANCY_CREATED',
      resource: 'JOB',
      resourceId: newJob.referenceNumber,
      details: `Created new vacancy "${newJob.title}" for ${newJob.department}`
    });

    return newJob;
  },

  updateJob(jobId: string, updates: Partial<Job>, currentUser: User): Job | undefined {
    const jobs = this.getJobs();
    const index = jobs.findIndex(j => j.id === jobId);
    if (index === -1) return undefined;

    jobs[index] = { ...jobs[index], ...updates };
    localStorage.setItem(STORAGE_KEYS.JOBS, JSON.stringify(jobs));

    this.logAction({
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentUser.role,
      action: 'VACANCY_UPDATED',
      resource: 'JOB',
      resourceId: jobs[index].referenceNumber,
      details: `Updated vacancy details for "${jobs[index].title}"`
    });

    return jobs[index];
  },

  duplicateJob(jobId: string, currentUser: User): Job | undefined {
    const target = this.getJobById(jobId);
    if (!target) return undefined;

    const { id, referenceNumber, applicationsCount, ...rest } = target;
    return this.createJob({
      ...rest,
      title: `${target.title} (Copy)`,
      status: 'Draft'
    }, currentUser);
  },

  // --- Applications ---
  getApplications(): Application[] {
    return initStorage<Application[]>(STORAGE_KEYS.APPLICATIONS, INITIAL_APPLICATIONS);
  },

  getApplicationById(id: string): Application | undefined {
    return this.getApplications().find(a => a.id === id);
  },

  getApplicationByRef(ref: string): Application | undefined {
    return this.getApplications().find(a => a.referenceNumber.toLowerCase() === ref.trim().toLowerCase());
  },

  checkDuplicate(jobId: string, email: string): boolean {
    const apps = this.getApplications();
    return apps.some(a => a.jobId === jobId && a.applicantEmail.toLowerCase() === email.toLowerCase());
  },

  createApplication(appData: Omit<Application, 'id' | 'referenceNumber' | 'appliedAt' | 'updatedAt' | 'status' | 'statusHistory' | 'comments'>): Application {
    const apps = this.getApplications();
    const jobs = this.getJobs();
    
    // Generate human-friendly reference e.g., APP-2026-000127
    const randomSuffix = Math.floor(100000 + Math.random() * 900000);
    const referenceNumber = `APP-2026-${randomSuffix}`;
    const now = new Date();
    const dateStr = now.toISOString().replace('T', ' ').substring(0, 16);

    const initialStatusHistory: StatusHistoryItem = {
      id: `sh-${Date.now()}`,
      fromStatus: 'Draft',
      toStatus: 'Submitted',
      updatedBy: appData.applicantId,
      updatedByName: appData.applicantName,
      updatedByRole: 'applicant',
      updatedAt: dateStr,
      note: `Application submitted successfully with reference number ${referenceNumber}.`,
      isCandidateVisible: true
    };

    const newApp: Application = {
      ...appData,
      id: `app-${Date.now()}`,
      referenceNumber,
      appliedAt: dateStr,
      updatedAt: dateStr,
      status: 'Submitted',
      statusHistory: [initialStatusHistory],
      comments: []
    };

    apps.unshift(newApp);
    localStorage.setItem(STORAGE_KEYS.APPLICATIONS, JSON.stringify(apps));

    // Update job application counter
    const jobIndex = jobs.findIndex(j => j.id === appData.jobId);
    if (jobIndex !== -1) {
      jobs[jobIndex].applicationsCount = (jobs[jobIndex].applicationsCount || 0) + 1;
      localStorage.setItem(STORAGE_KEYS.JOBS, JSON.stringify(jobs));
    }

    // Add candidate notification
    this.createNotification({
      userId: appData.applicantId,
      recipientRole: 'applicant',
      title: 'Application Submitted Successfully',
      message: `Your application for ${appData.jobTitle} (Ref: ${referenceNumber}) has been received.`,
      link: `/applicant/applications/${newApp.id}`,
      type: 'success'
    });

    // Add HR digest notification
    this.createNotification({
      userId: 'all',
      recipientRole: 'hr_admin',
      title: 'New Candidate Submission',
      message: `${appData.applicantName} applied for ${appData.jobTitle} at ${appData.institute}.`,
      link: `/admin/applications/${newApp.id}`,
      type: 'info'
    });

    this.logAction({
      userId: appData.applicantId,
      userName: appData.applicantName,
      userRole: 'applicant',
      action: 'APPLICATION_SUBMITTED',
      resource: 'APPLICATION',
      resourceId: referenceNumber,
      details: `Applicant submitted candidature for ${appData.jobTitle}`
    });

    return newApp;
  },

  // Validate allowed status transitions
  getAllowedNextStatuses(currentStatus: ApplicationStatus): ApplicationStatus[] {
    switch (currentStatus) {
      case 'Submitted':
        return ['Under Review', 'Shortlisted', 'Rejected'];
      case 'Under Review':
        return ['Shortlisted', 'Rejected'];
      case 'Shortlisted':
        return ['Interview Scheduled', 'Rejected'];
      case 'Interview Scheduled':
        return ['Interview Completed', 'Rejected'];
      case 'Interview Completed':
        return ['Selected', 'Waitlisted', 'Not Selected'];
      default:
        return [];
    }
  },

  updateApplicationStatus(
    appId: string,
    newStatus: ApplicationStatus,
    note: string,
    currentUser: User,
    isCandidateVisible: boolean = true
  ): Application | undefined {
    const apps = this.getApplications();
    const index = apps.findIndex(a => a.id === appId);
    if (index === -1) return undefined;

    const currentApp = apps[index];
    const oldStatus = currentApp.status;

    // Enforce the allowed state machine (no-op if already in the target status).
    if (newStatus !== oldStatus && !this.getAllowedNextStatuses(oldStatus).includes(newStatus)) {
      throw new Error(`Invalid status transition: "${oldStatus}" → "${newStatus}".`);
    }

    const now = new Date();
    const dateStr = now.toISOString().replace('T', ' ').substring(0, 16);

    const historyItem: StatusHistoryItem = {
      id: `sh-${Date.now()}`,
      fromStatus: oldStatus,
      toStatus: newStatus,
      updatedBy: currentUser.id,
      updatedByName: currentUser.name,
      updatedByRole: currentUser.role,
      updatedAt: dateStr,
      note: note || `Status updated from ${oldStatus} to ${newStatus}.`,
      isCandidateVisible
    };

    apps[index].status = newStatus;
    apps[index].updatedAt = dateStr;
    apps[index].statusHistory.push(historyItem);
    localStorage.setItem(STORAGE_KEYS.APPLICATIONS, JSON.stringify(apps));

    // Notify candidate if candidate visible
    if (isCandidateVisible) {
      this.createNotification({
        userId: currentApp.applicantId,
        recipientRole: 'applicant',
        title: `Status Updated: ${newStatus}`,
        message: `Your application for ${currentApp.jobTitle} (Ref: ${currentApp.referenceNumber}) is now ${newStatus}.`,
        link: `/applicant/applications/${currentApp.id}`,
        type: newStatus === 'Selected' || newStatus === 'Shortlisted' ? 'success' : newStatus === 'Rejected' ? 'error' : 'info'
      });
    }

    this.logAction({
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentUser.role,
      action: 'APPLICATION_STATUS_UPDATE',
      resource: 'APPLICATION',
      resourceId: currentApp.referenceNumber,
      details: `Changed status from "${oldStatus}" to "${newStatus}" (${note || 'No note'})`
    });

    return apps[index];
  },

  addHRComment(appId: string, text: string, currentUser: User): Application | undefined {
    const apps = this.getApplications();
    const index = apps.findIndex(a => a.id === appId);
    if (index === -1) return undefined;

    const newComment: HRComment = {
      id: `com-${Date.now()}`,
      authorId: currentUser.id,
      authorName: currentUser.name,
      authorRole: currentUser.role === 'super_admin' ? 'Super Admin' : currentUser.role === 'selection_committee' ? 'Selection Committee' : 'HR Admin',
      text,
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      isInternal: true
    };

    apps[index].comments.push(newComment);
    localStorage.setItem(STORAGE_KEYS.APPLICATIONS, JSON.stringify(apps));

    this.logAction({
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentUser.role,
      action: 'HR_COMMENT_ADDED',
      resource: 'APPLICATION',
      resourceId: apps[index].referenceNumber,
      details: `Added internal review comment on application`
    });

    return apps[index];
  },

  assignReviewer(appId: string, reviewerId: string, reviewerName: string, currentUser: User): Application | undefined {
    const apps = this.getApplications();
    const index = apps.findIndex(a => a.id === appId);
    if (index === -1) return undefined;

    apps[index].assignedReviewerId = reviewerId;
    apps[index].assignedReviewerName = reviewerName;
    localStorage.setItem(STORAGE_KEYS.APPLICATIONS, JSON.stringify(apps));

    this.logAction({
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentUser.role,
      action: 'REVIEWER_ASSIGNED',
      resource: 'APPLICATION',
      resourceId: apps[index].referenceNumber,
      details: `Assigned reviewer ${reviewerName} to candidate dossier`
    });

    return apps[index];
  },

  // --- Interviews ---
  getInterviews(): Interview[] {
    return initStorage<Interview[]>(STORAGE_KEYS.INTERVIEWS, INITIAL_INTERVIEWS);
  },

  scheduleInterview(
    interviewData: Omit<Interview, 'id' | 'status' | 'evaluations'>,
    currentUser: User
  ): Interview {
    const interviews = this.getInterviews();
    const newInterview: Interview = {
      ...interviewData,
      id: `int-${Date.now()}`,
      status: 'Scheduled',
      evaluations: []
    };

    interviews.unshift(newInterview);
    localStorage.setItem(STORAGE_KEYS.INTERVIEWS, JSON.stringify(interviews));

    // Update application status to Interview Scheduled
    this.updateApplicationStatus(
      interviewData.applicationId,
      'Interview Scheduled',
      `Interview scheduled for ${interviewData.scheduledDate} at ${interviewData.startTime} (${interviewData.mode} mode).`,
      currentUser,
      true
    );

    this.logAction({
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentUser.role,
      action: 'INTERVIEW_SCHEDULED',
      resource: 'INTERVIEW',
      resourceId: newInterview.id,
      details: `Scheduled interview for ${interviewData.candidateName} on ${interviewData.scheduledDate}`
    });

    return newInterview;
  },

  submitInterviewEvaluation(
    interviewId: string,
    evaluation: Omit<InterviewEvaluation, 'id' | 'submittedAt'>,
    currentUser: User
  ): Interview | undefined {
    const interviews = this.getInterviews();
    const index = interviews.findIndex(i => i.id === interviewId);
    if (index === -1) return undefined;

    const newEval: InterviewEvaluation = {
      ...evaluation,
      id: `eval-${Date.now()}`,
      submittedAt: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };

    interviews[index].evaluations.push(newEval);
    interviews[index].status = 'Completed';
    localStorage.setItem(STORAGE_KEYS.INTERVIEWS, JSON.stringify(interviews));

    // Update Application Status to Interview Completed
    this.updateApplicationStatus(
      interviews[index].applicationId,
      'Interview Completed',
      `Committee completed technical evaluation. Recommendation: ${evaluation.recommendation}.`,
      currentUser,
      false // Keep detailed rubric internal
    );

    this.logAction({
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentUser.role,
      action: 'INTERVIEW_EVALUATED',
      resource: 'INTERVIEW',
      resourceId: interviewId,
      details: `Submitted evaluation scorecard for ${interviews[index].candidateName}`
    });

    return interviews[index];
  },

  // --- Audit Logs ---
  getAuditLogs(): AuditLog[] {
    return initStorage<AuditLog[]>(STORAGE_KEYS.AUDIT_LOGS, INITIAL_AUDIT_LOGS);
  },

  logAction(entry: Omit<AuditLog, 'id' | 'timestamp' | 'ipAddress'>) {
    try {
      const logs = this.getAuditLogs();
      const now = new Date();
      const dateStr = now.toISOString().replace('T', ' ').substring(0, 19);
      
      const newLog: AuditLog = {
        ...entry,
        id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        timestamp: dateStr,
        ipAddress: '192.168.1.108'
      };

      logs.unshift(newLog);
      // Keep last 300 logs
      if (logs.length > 300) logs.pop();
      localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(logs));
    } catch (e) {
      console.error('Failed to log audit event', e);
    }
  },

  // --- Notifications ---
  getNotifications(): NotificationItem[] {
    return initStorage<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
  },

  createNotification(notif: Omit<NotificationItem, 'id' | 'createdAt' | 'isRead'>) {
    const list = this.getNotifications();
    const newNotif: NotificationItem = {
      ...notif,
      id: `notif-${Date.now()}`,
      isRead: false,
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };
    list.unshift(newNotif);
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(list));
  },

  markNotificationAsRead(id: string) {
    const list = this.getNotifications();
    const index = list.findIndex(n => n.id === id);
    if (index !== -1) {
      list[index].isRead = true;
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(list));
    }
  },

  markAllNotificationsAsRead() {
    const list = this.getNotifications();
    list.forEach(n => n.isRead = true);
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(list));
  },

  // --- Users ---
  getUsers(): User[] {
    return initStorage<User[]>(STORAGE_KEYS.USERS, INITIAL_USERS);
  },

  createUser(userData: Omit<User, 'id' | 'createdAt' | 'status'>, currentUser: User): User {
    const users = this.getUsers();
    const newUser: User = {
      ...userData,
      id: `usr-${Date.now()}`,
      status: 'Active',
      createdAt: new Date().toISOString().split('T')[0]
    };

    users.push(newUser);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

    this.logAction({
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentUser.role,
      action: 'USER_CREATED',
      resource: 'USER_MANAGEMENT',
      resourceId: newUser.id,
      details: `Created administrative user account for ${newUser.name} (${newUser.role})`
    });

    return newUser;
  },

  updateUserRole(userId: string, newRole: User['role'], currentUser: User): User | undefined {
    const users = this.getUsers();
    const index = users.findIndex(u => u.id === userId);
    if (index === -1) return undefined;

    users[index].role = newRole;
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

    this.logAction({
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentUser.role,
      action: 'ROLE_MODIFIED',
      resource: 'USER_MANAGEMENT',
      resourceId: userId,
      details: `Changed role of user ${users[index].name} to ${newRole}`
    });

    return users[index];
  },

  toggleUserStatus(userId: string, currentUser: User): User | undefined {
    const users = this.getUsers();
    const index = users.findIndex(u => u.id === userId);
    if (index === -1) return undefined;

    users[index].status = users[index].status === 'Active' ? 'Inactive' : 'Active';
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

    this.logAction({
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentUser.role,
      action: 'USER_STATUS_TOGGLED',
      resource: 'USER_MANAGEMENT',
      resourceId: userId,
      details: `Set status of user ${users[index].name} to ${users[index].status}`
    });

    return users[index];
  },

  updateUser(userId: string, updates: Partial<User>): User | undefined {
    const users = this.getUsers();
    const index = users.findIndex(u => u.id === userId);
    if (index === -1) return undefined;
    users[index] = { ...users[index], ...updates };
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    return users[index];
  },

  // --- Candidate Documents (per-user vault) ---
  getDocuments(userId: string): ApplicationDocument[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.DOCUMENTS);
      const map: Record<string, ApplicationDocument[]> = stored ? JSON.parse(stored) : {};
      return map[userId] || [];
    } catch {
      return [];
    }
  },

  saveDocuments(userId: string, docs: ApplicationDocument[]) {
    let map: Record<string, ApplicationDocument[]> = {};
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.DOCUMENTS);
      if (stored) map = JSON.parse(stored);
    } catch {
      map = {};
    }
    map[userId] = docs;
    localStorage.setItem(STORAGE_KEYS.DOCUMENTS, JSON.stringify(map));
  },

  // --- Admin Settings ---
  getSettings(): AdminSettings {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (stored) return { ...DEFAULT_SETTINGS, ...JSON.parse(stored) };
    } catch {
      // fallback
    }
    return { ...DEFAULT_SETTINGS };
  },

  saveSettings(settings: AdminSettings, currentUser: User) {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    this.logAction({
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentUser.role,
      action: 'SETTINGS_UPDATED',
      resource: 'SETTINGS',
      resourceId: 'portal',
      details: `Updated portal operational settings`
    });
  }
};
