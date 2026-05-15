export type Priority = 'high' | 'medium' | 'low';
export type Theme = 'light' | 'dark';

export interface Task {
  id: string;
  name: string;
  description: string;
  deadline: string;
  completed: boolean;
  createdAt: string;
  type: 'homework' | 'study';
  priority: Priority;
  tags: string[];
  order: number;
}

export interface FormErrors {
  name?: string;
  deadline?: string;
}
