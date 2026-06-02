import { create } from "zustand";
import type { QuestionDraft } from "../types/question.types";

export interface TestData {
  id?: string;
  testName: string;
  testType: string;
  subjectId: string;
  subjectName: string;
  topicIds: string[];
  topicNames: string[];
  subTopicIds: string[];
  subTopicNames: string[];
  duration: number;
  difficulty: string;
  totalQuestions: number;
  totalMarks: number;
  correctMarks: number;
  wrongMarks: number;
  unattemptedMarks: number;
  status?: string | null;
}

interface TestStore {
  testData: TestData | null;
  questions: QuestionDraft[];
  setTestData: (data: TestData) => void;
  addQuestion: (question: QuestionDraft) => void;
  updateQuestion: (question: QuestionDraft) => void;
  removeQuestion: (id: string) => void;
  setQuestions: (questions: QuestionDraft[]) => void;
  clearTest: () => void;
}

export const useTestStore =
  create<TestStore>((set) => ({
    testData: null,

    questions: [],

    setTestData: (data) =>
      set({
        testData: data,
      }),

    addQuestion: (question) =>
      set((state) => ({
        questions: [
          ...state.questions,
          question,
        ],
      })),

    updateQuestion: (question) =>
      set((state) => ({
        questions: state.questions.map((item) =>
          item.id === question.id ? question : item
        ),
      })),

    removeQuestion: (id) =>
      set((state) => ({
        questions: state.questions.filter((item) => item.id !== id),
      })),

    setQuestions: (questions) => set({ questions }),

    clearTest: () =>
      set({
        testData: null,
        questions: [],
      }),
  }));
