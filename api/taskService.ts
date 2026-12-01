import { AxiosError } from 'axios';
import { apiClient } from './api';
import type { Task } from '@/models/TaskBoardModel';

export interface CreateTaskPayload {
  title: string;
  description: string;
  expected_end_date: string;
  priority: number;
  status: string;
}

export interface CommentAuthor {
  id: string;
  email: string;
  job_title: string;
  [key: string]: any;
}

export interface Comment {
  id: string;
  task_id: string;
  author_id: string;
  author: CommentAuthor | null;
  text: string;
  date: string;
}

export interface CreateCommentPayload {
  text: string;
}

class TaskService {
  async createTask(payload: CreateTaskPayload): Promise<string> {
    try {
      const response = await apiClient.post<string>('/api/task/create', payload);
      return response.data;
    } catch (error) {
      console.error('Ошибка при создании задачи:', error);
      throw error;
    }
  }

  async getStatuses(): Promise<{ name: string; isDefault: boolean }[]> {
    try {
      const response = await apiClient.get<{ name: string; isDefault: boolean }[]>('/api/Status/get-all');
      return response.data;
    } catch (error) {
      console.error('Ошибка загрузки статусов:', error);
      throw new Error('Ошибка загрузки статусов');
    }
  }

  async getAllTasks(): Promise<Task[]> {
    try {
      const response = await apiClient.get<Task[]>('/api/task/get-tasks');
      return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
      console.error('Ошибка при получении задач:', error);
      throw error;
    }
  }

  async getTasksByCurrentUser(): Promise<Task[]> {
    try {
      const response = await apiClient.get<Task[]>('/api/task/get-tasks-by-current-user');
      return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
      console.error('Ошибка при получении задач:', error);
      throw error;
    }
  }

  async getAssignedTasks(): Promise<Task[]> {
    try {
      const response = await apiClient.get<Task[]>('/api/task/get-assigned-tasks');
      return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
      console.error('Ошибка при получении задач:', error);
      throw error;
    }
  }

  async getAuthorTasks(): Promise<Task[]> {
    try {
      const response = await apiClient.get<Task[]>('/api/task/get-author-tasks');
      return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
      console.error('Ошибка при получении задач:', error);
      throw error;
    }
  }

  async deleteTask(id: string): Promise<void> {
    try {
      await apiClient.delete(`/api/task/delete/${id}`);
    } catch (error) {
      console.error('Ошибка при удалении задач:', error);
      throw error;
    }
  }

  async getTaskById(id: string): Promise<Task> {
    try {
      const response = await apiClient.get<Task>(`/api/task/get-task/${id}`);
      return response.data;
    } catch (error) {
      console.error('[TaskService] Ошибка при получении задачи:', error);
      throw error;
    }
  }

  async updateTask(taskId: string, payload: CreateTaskPayload): Promise<void> {
    try {
      await apiClient.post(`/api/task/update/${taskId}`, payload);
    } catch (error) {
      const axiosError = error as AxiosError;
      if (axiosError.response) {
        const errorText = typeof axiosError.response.data === 'string'
            ? axiosError.response.data
            : JSON.stringify(axiosError.response.data);
        throw new Error(errorText || 'Ошибка при обновлении задачи');
      }
      throw error;
    }
  }

  async addComment(taskId: string, text: string): Promise<Comment> {
    try {
      const payload: CreateCommentPayload = { text };
      const response = await apiClient.post<Comment>(
          `/api/task/${taskId}/comment`,
          payload
      );
      return response.data;
    } catch (error) {
      console.error('[TaskService] Ошибка при добавлении комментария:', error);
      throw error;
    }
  }

  async deleteComment(commentId: string): Promise<void> {
    try {
      await apiClient.delete(`/api/task/comment/${commentId}`);
    } catch (error) {
      console.error('[TaskService] Ошибка при удалении комментария:', error);
      throw error;
    }
  }
}

export const taskService = new TaskService();
