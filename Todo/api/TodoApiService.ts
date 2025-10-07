import { BaseApiClient, ApiResponse } from './BaseApiClient';
import { debugLog } from '../config';

// Todo-related interfaces
export interface Todo {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
  userId: string;
  tags?: string[];
  category?: string;
}

export interface CreateTodoRequest {
  title: string;
  description?: string;
  priority?: 'low' | 'medium' | 'high';
  dueDate?: string;
  tags?: string[];
  category?: string;
}

export interface UpdateTodoRequest {
  title?: string;
  description?: string;
  completed?: boolean;
  priority?: 'low' | 'medium' | 'high';
  dueDate?: string;
  tags?: string[];
  category?: string;
}

export interface TodoListQuery {
  page?: number;
  limit?: number;
  completed?: boolean;
  priority?: 'low' | 'medium' | 'high';
  category?: string;
  search?: string;
  sortBy?: 'createdAt' | 'updatedAt' | 'dueDate' | 'priority' | 'title';
  sortOrder?: 'asc' | 'desc';
}

export interface TodoListResponse {
  todos: Todo[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface TodoStats {
  total: number;
  completed: number;
  pending: number;
  overdue: number;
  byPriority: {
    low: number;
    medium: number;
    high: number;
  };
  byCategory: Record<string, number>;
}

// Todo API Service Class
export class TodoApiService extends BaseApiClient {
  private readonly endpoint = '/todos';

  constructor() {
    super();
  }

  // Get all todos with optional filtering and pagination
  async getTodos(query?: TodoListQuery): Promise<ApiResponse<TodoListResponse>> {
    try {
      debugLog('Todo API: Getting todos', query);

      const response = await this.get<TodoListResponse>(this.endpoint, query);
      
      debugLog('Todo API: Todos response received', {
        count: response.data?.todos?.length || 0,
        total: response.data?.pagination?.total || 0,
      });

      return response;
    } catch (error) {
      debugLog('Todo API: Get todos error', error);
      throw error;
    }
  }

  // Get a specific todo by ID
  async getTodoById(id: string): Promise<ApiResponse<Todo>> {
    try {
      debugLog('Todo API: Getting todo by ID', { id });

      const response = await this.get<Todo>(`${this.endpoint}/${id}`);
      
      debugLog('Todo API: Todo by ID response received');
      return response;
    } catch (error) {
      debugLog('Todo API: Get todo by ID error', error);
      throw error;
    }
  }

  // Create a new todo
  async createTodo(todoData: CreateTodoRequest): Promise<ApiResponse<Todo>> {
    try {
      debugLog('Todo API: Creating todo', { title: todoData.title });

      const response = await this.post<Todo>(this.endpoint, todoData);
      
      debugLog('Todo API: Create todo response received');
      return response;
    } catch (error) {
      debugLog('Todo API: Create todo error', error);
      throw error;
    }
  }

  // Update an existing todo
  async updateTodo(id: string, todoData: UpdateTodoRequest): Promise<ApiResponse<Todo>> {
    try {
      debugLog('Todo API: Updating todo', { id, ...todoData });

      const response = await this.put<Todo>(`${this.endpoint}/${id}`, todoData);
      
      debugLog('Todo API: Update todo response received');
      return response;
    } catch (error) {
      debugLog('Todo API: Update todo error', error);
      throw error;
    }
  }

  // Delete a todo
  async deleteTodo(id: string): Promise<ApiResponse<any>> {
    try {
      debugLog('Todo API: Deleting todo', { id });

      const response = await this.delete(`${this.endpoint}/${id}`);
      
      debugLog('Todo API: Delete todo response received');
      return response;
    } catch (error) {
      debugLog('Todo API: Delete todo error', error);
      throw error;
    }
  }

  // Toggle todo completion status
  async toggleTodoCompletion(id: string): Promise<ApiResponse<Todo>> {
    try {
      debugLog('Todo API: Toggling todo completion', { id });

      const response = await this.put<Todo>(`${this.endpoint}/${id}/toggle`);
      
      debugLog('Todo API: Toggle completion response received');
      return response;
    } catch (error) {
      debugLog('Todo API: Toggle completion error', error);
      throw error;
    }
  }

  // Bulk operations
  async bulkUpdateTodos(ids: string[], updates: UpdateTodoRequest): Promise<ApiResponse<Todo[]>> {
    try {
      debugLog('Todo API: Bulk updating todos', { count: ids.length });

      const response = await this.put<Todo[]>(`${this.endpoint}/bulk`, {
        ids,
        updates,
      });
      
      debugLog('Todo API: Bulk update response received');
      return response;
    } catch (error) {
      debugLog('Todo API: Bulk update error', error);
      throw error;
    }
  }

  async bulkDeleteTodos(ids: string[]): Promise<ApiResponse<any>> {
    try {
      debugLog('Todo API: Bulk deleting todos', { count: ids.length });

      const response = await this.delete(`${this.endpoint}/bulk`);
      
      debugLog('Todo API: Bulk delete response received');
      return response;
    } catch (error) {
      debugLog('Todo API: Bulk delete error', error);
      throw error;
    }
  }

  // Get todo statistics
  async getTodoStats(): Promise<ApiResponse<TodoStats>> {
    try {
      debugLog('Todo API: Getting todo statistics');

      const response = await this.get<TodoStats>(`${this.endpoint}/stats`);
      
      debugLog('Todo API: Todo stats response received');
      return response;
    } catch (error) {
      debugLog('Todo API: Get todo stats error', error);
      throw error;
    }
  }

  // Search todos
  async searchTodos(query: string, filters?: Partial<TodoListQuery>): Promise<ApiResponse<TodoListResponse>> {
    try {
      debugLog('Todo API: Searching todos', { query });

      const searchParams = {
        search: query,
        ...filters,
      };

      const response = await this.get<TodoListResponse>(`${this.endpoint}/search`, searchParams);
      
      debugLog('Todo API: Search todos response received');
      return response;
    } catch (error) {
      debugLog('Todo API: Search todos error', error);
      throw error;
    }
  }

  // Get categories
  async getCategories(): Promise<ApiResponse<string[]>> {
    try {
      debugLog('Todo API: Getting categories');

      const response = await this.get<string[]>(`${this.endpoint}/categories`);
      
      debugLog('Todo API: Categories response received');
      return response;
    } catch (error) {
      debugLog('Todo API: Get categories error', error);
      throw error;
    }
  }

  // Get todos by category
  async getTodosByCategory(category: string, query?: TodoListQuery): Promise<ApiResponse<TodoListResponse>> {
    try {
      debugLog('Todo API: Getting todos by category', { category });

      const response = await this.get<TodoListResponse>(`${this.endpoint}/category/${category}`, query);
      
      debugLog('Todo API: Todos by category response received');
      return response;
    } catch (error) {
      debugLog('Todo API: Get todos by category error', error);
      throw error;
    }
  }

  // Export todos
  async exportTodos(format: 'json' | 'csv' = 'json'): Promise<ApiResponse<any>> {
    try {
      debugLog('Todo API: Exporting todos', { format });

      const response = await this.get(`${this.endpoint}/export`, { format });
      
      debugLog('Todo API: Export todos response received');
      return response;
    } catch (error) {
      debugLog('Todo API: Export todos error', error);
      throw error;
    }
  }

  // Import todos
  async importTodos(data: CreateTodoRequest[]): Promise<ApiResponse<{ imported: number; failed: number; errors?: any[] }>> {
    try {
      debugLog('Todo API: Importing todos', { count: data.length });

      const response = await this.post<{ imported: number; failed: number; errors?: any[] }>(
        `${this.endpoint}/import`,
        { todos: data }
      );
      
      debugLog('Todo API: Import todos response received');
      return response;
    } catch (error) {
      debugLog('Todo API: Import todos error', error);
      throw error;
    }
  }
}

// Export singleton instance
export const todoApiService = new TodoApiService();
export default TodoApiService;