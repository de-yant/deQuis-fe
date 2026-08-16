import { defineStore } from 'pinia'
import { api, setToken } from '../services/api'

export interface StudentInfo {
  id: number
  nisn: string
  name: string
  nickname: string | null
  classId: number
  className: string | null
}

export interface Subject {
  id: number
  code: string
  name: string
  isActive: boolean
}

export interface RoadmapItem {
  id: number
  title: string
  topic: string | null
  description: string | null
  orderNumber: number
  duration: number
  points: number
  status: 'LOCKED' | 'AVAILABLE' | 'IN_PROGRESS' | 'COMPLETED' | 'EXPIRED'
  attemptId: number | null
}

export const useStudentStore = defineStore('student', {
  state: () => ({
    token: localStorage.getItem('dequis_token') || '',
    student: JSON.parse(localStorage.getItem('dequis_student') || 'null') as StudentInfo | null,
    currentSubjectId: Number(localStorage.getItem('dequis_subject_id')) || null,
    subjects: [] as Subject[],
    currentSubject: null as Subject | null,
    roadmap: [] as RoadmapItem[]
  }),
  getters: {
    isLoggedIn: (s) => !!s.token && !!s.student,
    displayName: (s) => s.student?.nickname?.trim() || s.student?.name || ''
  },
  actions: {
    async login(nisn: string) {
      const data = await api.post<{ token: string; student: StudentInfo }>('/student/login', { nisn })
      this.token = data.token
      this.student = data.student
      setToken(null, 'teacher')
      localStorage.removeItem('dequis_teacher')
      setToken(data.token, 'student')
      localStorage.setItem('dequis_student', JSON.stringify(data.student))
      return data.student
    },
    setCurrentSubject(subjectId: number) {
      this.currentSubjectId = subjectId
      localStorage.setItem('dequis_subject_id', String(subjectId))
    },
    logout() {
      this.token = ''
      this.student = null
      this.currentSubjectId = null
      this.currentSubject = null
      this.roadmap = []
      setToken(null, 'student')
      localStorage.removeItem('dequis_student')
      localStorage.removeItem('dequis_subject_id')
    },
    async loadSubjects() {
      const data = await api.get<{ subjects: Subject[] }>('/student/subjects')
      this.subjects = data.subjects
    },
    async loadRoadmap(subjectId: number) {
      const data = await api.get<{ subject: Subject; roadmap: RoadmapItem[] }>(`/student/roadmap?subjectId=${subjectId}`)
      this.currentSubject = data.subject
      this.roadmap = data.roadmap
    }
  }
})
