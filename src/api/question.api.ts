import { api } from "./axios";
import type { QuestionPayload } from "../types/question.types";

export const bulkCreateQuestions = async (questions: QuestionPayload[]) => {
  const response = await api.post<{ data: Array<{ id: string }> }>(
    "/questions/bulk",
    { questions }
  );

  return response.data.data;
};

export const fetchBulkQuestions = async (questionIds: string[]) => {
  const response = await api.post("/questions/fetchBulk", {
    question_ids: questionIds,
  });

  return response.data.data;
};
