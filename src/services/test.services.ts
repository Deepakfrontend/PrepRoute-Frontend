import { api } from "../api/axios";
import type {
  Subject,
  SubTopic,
  Test,
  TestPayload,
  Topic,
} from "../types/test.type";

export const getTests = async () => {
  const response = await api.get<{ data: Test[] }>("/tests");
  return response.data.data;
};

export const getTestById = async (id: string) => {
  const response = await api.get<{ data: Test }>(`/tests/${id}`);
  return response.data.data;
};

export const deleteTest = async (id: string) => {
  const response = await api.delete(`/tests/${id}`);
  return response.data;
};

export const createTest = async (payload: TestPayload) => {
  const response = await api.post<{ data: Test }>("/tests", payload);
  return response.data.data;
};

export const updateTest = async (
  id: string,
  payload: object
) => {
  const response = await api.put<{ data: Test }>(`/tests/${id}`, payload);
  return response.data.data;
};

export const getSubjects = async () => {
  const response = await api.get<{ data: Subject[] }>("/subjects");
  return response.data.data;
};

export const getTopicsBySubject = async (subjectId: string) => {
  const response = await api.get<{ data: Topic[] }>(
    `/topics/subject/${subjectId}`
  );
  return response.data.data;
};

export const getSubTopicsByTopic = async (topicId: string) => {
  const response = await api.get<{ data: SubTopic[] }>(
    `/sub-topics/topic/${topicId}`
  );
  return response.data.data;
};
