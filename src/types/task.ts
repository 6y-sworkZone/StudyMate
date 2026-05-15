export type Priority = 'high' | 'medium' | 'low';

export interface Task {
  id: string;
  name: string;
  description: string;
  deadline: string;
  completed: boolean;
  createdAt: string;
  type: 'homework' | 'study';
  priority: Priority;
}

export interface FormErrors {
  name?: string;
  deadline?: string;
}
