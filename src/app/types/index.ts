export interface User {
  id: string;
  username: string;
  fullName: string;
  email: string;
  password?: string; // Made optional since API doesn't return it for security
  bio: string;
  avatar: string;
  createdAt?: string; // Optional depending on the API endpoint
}

export interface Post {
  id: string;
  userId: string;
  content: string;
  image?: string;
  createdAt: string;
  updatedAt: string;
  author?: User; // Added this line so TypeScript knows an author might be attached!
  isEdited?: boolean; // <-- NEW
}

export interface Comment {
  id: string;
  postId: string;
  userId: string;
  content: string;
  createdAt: string;
}

export interface Like {
  id: string;
  postId: string;
  userId: string;
  createdAt: string;
}