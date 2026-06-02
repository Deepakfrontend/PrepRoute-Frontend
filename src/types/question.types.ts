export interface Question {
  id: string;

  question: string;

  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;

  correctAnswer:
    | "A"
    | "B"
    | "C"
    | "D";

  solution: string;

  difficulty:
    | "easy"
    | "medium"
    | "difficult";

  topic: string;

  subTopic: string;
}
export interface QuestionDraft {
  id: string;
  type: "mcq";
  question: string;
  option1: string;
  option2: string;
  option3: string;
  option4: string;
  correct_option: "option1" | "option2" | "option3" | "option4";
  explanation?: string;
  difficulty?: "easy" | "medium" | "difficult";
  topic?: string;
  sub_topic?: string;
  media_url?: string;
}

export interface QuestionPayload extends Omit<QuestionDraft, "id"> {
  test_id: string;
}
