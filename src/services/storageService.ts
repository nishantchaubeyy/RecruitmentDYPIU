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
  InterviewEvaluation
} from '../types';
import {
  INITIAL_JOBS,
  INITIAL_APPLICATIONS,
  INITIAL_INTERVIEWS,
  INITIAL_AUDIT_LOGS,
  INITIAL_NOTIFICATIONS,
  INITIAL_USERS
} from '../data/mockData';

const STORAGE_KEYS = {
  JOBS: 'dypiu_portal_jobs_v1',
  APPLICATIONS: 'dypiu_portal_applications_v1',
  INTERVIEWS: 'dypiu_portal_interviews_v1',
  AUDIT_LOGS: 'dypiu_portal_audit_logs_v1',
  NOTIFICATIONS: 'dypiu_portal_notifications_v1',
  USERS: 'dypiu_portal_users_v1',
  CURRENT_USER: 'dypiu_portal_current_user_v1'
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
    const defaultUser = INITIAL_USERS[0]; // Super admin by default for smooth demonstration
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
      if (stored) return JSON.parse(stored);
    } catch {
      // fallback
    }
    return defaultUser;
  },

  setCurrentUser(user: User) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    this.logAction({
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: 'USER_LOGIN',
      resource: 'AUTH',
      resourceId: user.id,
      details: `User logged in with role ${user.role}`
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
    const num = (jobs.length + 1).toString().padStart(2, '0');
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
  }
};
