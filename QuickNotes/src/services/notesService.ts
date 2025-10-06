interface Note {
  id: number;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

interface CreateNoteDto {
  title: string;
  content: string;
  tags: string[];
}

interface UpdateNoteDto {
  title?: string;
  content?: string;
  tags?: string[];
}

interface SearchNotesDto {
  search?: string;
  tags?: string[];
}

class NotesService {
  private baseUrl = "http://localhost:4000/notes";
  private token: string | null = null;

  constructor() {
    this.token = localStorage.getItem("token");
  }

  private getHeaders() {
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${this.token}`,
    };
  }

  private async handleResponse(response: Response) {
    if (!response.ok) {
      const errorData = await response
        .json()
        .catch(() => ({ message: "Unknown error" }));
      throw new Error(
        errorData.message || `HTTP error! status: ${response.status}`
      );
    }
    return response.json();
  }

  async createNote(noteData: CreateNoteDto): Promise<Note> {
    const response = await fetch(this.baseUrl, {
      method: "POST",
      headers: this.getHeaders(),
      body: JSON.stringify(noteData),
    });
    return this.handleResponse(response);
  }

  async getNotes(searchParams?: SearchNotesDto): Promise<Note[]> {
    const queryParams = new URLSearchParams();

    if (searchParams?.search) {
      queryParams.append("search", searchParams.search);
    }

    if (searchParams?.tags && searchParams.tags.length > 0) {
      searchParams.tags.forEach((tag) => queryParams.append("tags", tag));
    }

    const url = queryParams.toString()
      ? `${this.baseUrl}?${queryParams.toString()}`
      : this.baseUrl;

    const response = await fetch(url, {
      method: "GET",
      headers: this.getHeaders(),
    });
    return this.handleResponse(response);
  }

  async getNote(id: number): Promise<Note> {
    const response = await fetch(`${this.baseUrl}/${id}`, {
      method: "GET",
      headers: this.getHeaders(),
    });
    return this.handleResponse(response);
  }

  async updateNote(id: number, noteData: UpdateNoteDto): Promise<Note> {
    const response = await fetch(`${this.baseUrl}/${id}`, {
      method: "PATCH",
      headers: this.getHeaders(),
      body: JSON.stringify(noteData),
    });
    return this.handleResponse(response);
  }

  async deleteNote(id: number): Promise<void> {
    const response = await fetch(`${this.baseUrl}/${id}`, {
      method: "DELETE",
      headers: this.getHeaders(),
    });
    await this.handleResponse(response);
  }

  async getTags(): Promise<string[]> {
    const response = await fetch(`${this.baseUrl}/tags`, {
      method: "GET",
      headers: this.getHeaders(),
    });
    return this.handleResponse(response);
  }

  updateToken(token: string) {
    this.token = token;
  }
}

export const notesService = new NotesService();
export type { Note, CreateNoteDto, UpdateNoteDto, SearchNotesDto };
