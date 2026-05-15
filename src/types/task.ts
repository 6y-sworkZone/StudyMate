export interface Task {
  id: string;
  name: string;
  description: string;
  deadline: string;
  completed: boolean;
  createdAt: string;
  type: 'homework' | 'study';
}

export interface FormErrors {
  name?: string;
  deadline?: string;
}
