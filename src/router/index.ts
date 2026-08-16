import { createRouter, createWebHistory } from 'vue-router'
import { useStudentStore } from '../stores/student'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', redirect: () => {
      if (localStorage.getItem('dequis_teacher_token')) {
        const teacher = JSON.parse(localStorage.getItem('dequis_teacher') || 'null')
        return teacher?.role === 'SUPER_ADMIN' ? '/admin' : '/teacher'
      }
      if (localStorage.getItem('dequis_token')) return '/home'
      return '/login'
    } },
    {
      path: '/login',
      component: () => import('../layouts/AuthLayout.vue'),
      children: [{ path: '', name: 'login', component: () => import('../views/auth/LoginView.vue') }]
    },
    {
      path: '/',
      component: () => import('../layouts/StudentLayout.vue'),
      children: [
        {
          path: 'home',
          name: 'student-home',
          component: () => import('../views/student/HomeView.vue'),
          meta: { requiresAuth: true, requiresSubject: true }
        },
        {
          path: 'quiz/:id',
          name: 'quiz',
          component: () => import('../views/student/QuizView.vue'),
          meta: { requiresAuth: true }
        },
        {
          path: 'result/:attemptId',
          name: 'result',
          component: () => import('../views/student/ResultView.vue'),
          meta: { requiresAuth: true }
        },
        {
          path: 'ranking',
          name: 'ranking',
          component: () => import('../views/student/RankingView.vue'),
          meta: { requiresAuth: true }
        },
        {
          path: 'profile',
          name: 'profile',
          component: () => import('../views/student/StudentProfile.vue'),
          meta: { requiresAuth: true }
        }
      ]
    },
    {
      path: '/teacher',
      component: () => import('../layouts/TeacherLayout.vue'),
      meta: { requiresTeacher: true },
      children: [
        { path: '', name: 'teacher-dashboard', component: () => import('../views/teacher/DashboardPage.vue') },
        { path: 'students', name: 'teacher-students', component: () => import('../views/admin/StudentsPage.vue') },
        { path: 'classes', name: 'teacher-classes', component: () => import('../views/teacher/ClassesPage.vue') },
        { path: 'themes', name: 'teacher-themes', component: () => import('../views/teacher/ThemesPage.vue') },
        { path: 'subjects', name: 'teacher-subjects', component: () => import('../views/teacher/SubjectsPage.vue') },
        { path: 'quizzes', name: 'teacher-quizzes', component: () => import('../views/teacher/QuizzesPage.vue') },
        { path: 'results', name: 'teacher-results', component: () => import('../views/teacher/ResultsPage.vue') },
        { path: 'analytics', name: 'teacher-analytics', component: () => import('../views/teacher/AnalyticsPage.vue') },
        { path: 'question-bank', name: 'teacher-question-bank', component: () => import('../views/teacher/QuestionBankPage.vue') },
        { path: 'audit-logs', name: 'teacher-audit-logs', component: () => import('../views/teacher/AuditLogsPage.vue') },
        { path: 'badges', name: 'teacher-badges', component: () => import('../views/teacher/BadgesPage.vue') },
        { path: 'account', name: 'teacher-account', component: () => import('../views/teacher/AccountPage.vue') }
      ]
    },
    {
      path: '/admin',
      component: () => import('../layouts/AdminLayout.vue'),
      meta: { requiresTeacher: true, adminOnly: true },
      children: [
        { path: '', name: 'admin', component: () => import('../views/teacher/DashboardPage.vue') },
        { path: 'students', name: 'admin-students', component: () => import('../views/admin/StudentsPage.vue') },
        { path: 'classes', name: 'admin-classes', component: () => import('../views/teacher/ClassesPage.vue') },
        { path: 'themes', name: 'admin-themes', component: () => import('../views/teacher/ThemesPage.vue') },
        { path: 'subjects', name: 'admin-subjects', component: () => import('../views/teacher/SubjectsPage.vue') },
        { path: 'quizzes', name: 'admin-quizzes', component: () => import('../views/teacher/QuizzesPage.vue') },
        { path: 'results', name: 'admin-results', component: () => import('../views/teacher/ResultsPage.vue') },
        { path: 'analytics', name: 'admin-analytics', component: () => import('../views/teacher/AnalyticsPage.vue') },
        { path: 'question-bank', name: 'admin-question-bank', component: () => import('../views/teacher/QuestionBankPage.vue') },
        { path: 'audit-logs', name: 'admin-audit-logs', component: () => import('../views/teacher/AuditLogsPage.vue') },
        { path: 'badges', name: 'admin-badges', component: () => import('../views/teacher/BadgesPage.vue') },
        {
          path: 'teachers',
          name: 'admin-teachers',
          component: () => import('../views/admin/TeachersPage.vue')
        },
        {
          path: 'settings',
          name: 'admin-settings',
          component: () => import('../views/admin/SettingsPage.vue')
        },
        { path: 'account', name: 'admin-account', component: () => import('../views/teacher/AccountPage.vue') }
      ]
    },
    { path: '/error/:code', name: 'error', component: () => import('../views/ErrorPage.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/error/404' }
  ]
})

router.beforeEach((to) => {
  const store = useStudentStore()
  if (to.name === 'login') {
    if (store.isLoggedIn && store.currentSubjectId) return { name: 'student-home' }
    if (!store.isLoggedIn && localStorage.getItem('dequis_teacher_token')) {
      const teacher = JSON.parse(localStorage.getItem('dequis_teacher') || 'null')
      return teacher?.role === 'SUPER_ADMIN' ? { name: 'admin' } : { name: 'teacher-dashboard' }
    }
  }
  if (to.meta.requiresAuth && !store.isLoggedIn) {
    return { name: 'login' }
  }
  if (to.meta.requiresSubject && !store.currentSubjectId) {
    return { name: 'login' }
  }
  if (to.meta.requiresTeacher && !localStorage.getItem('dequis_teacher_token')) {
    return { name: 'login' }
  }
  if (to.meta.adminOnly) {
    const teacher = localStorage.getItem('dequis_teacher')
    if (teacher) {
      try {
        const parsed = JSON.parse(teacher)
        if (parsed.role !== 'SUPER_ADMIN') return { name: 'teacher-dashboard' }
      } catch {
        return { name: 'login' }
      }
    }
  }
})

export default router
