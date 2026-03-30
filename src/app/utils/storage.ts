import { User, Post, Comment, Like } from '../types';

// Initialize mock data
const USERS_KEY = 'social_users';
const POSTS_KEY = 'social_posts';
const COMMENTS_KEY = 'social_comments';
const LIKES_KEY = 'social_likes';
const CURRENT_USER_KEY = 'social_current_user';

// Default users for demo
const defaultUsers: User[] = [
  {
    id: '1',
    username: 'johndoe',
    fullName: 'John Doe',
    email: 'john@example.com',
    password: 'password123',
    bio: 'Software developer and coffee enthusiast ☕',
    avatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=200&h=200&fit=crop',
    createdAt: new Date('2024-01-15').toISOString(),
  },
  {
    id: '2',
    username: 'janedoe',
    fullName: 'Jane Doe',
    email: 'jane@example.com',
    password: 'password123',
    bio: 'Designer | Traveler | Dog mom 🐕',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop',
    createdAt: new Date('2024-02-20').toISOString(),
  },
  {
    id: '3',
    username: 'alexsmith',
    fullName: 'Alex Smith',
    email: 'alex@example.com',
    password: 'password123',
    bio: 'Full-stack developer passionate about building great products',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
    createdAt: new Date('2024-03-10').toISOString(),
  },
];

const defaultPosts: Post[] = [
  {
    id: '1',
    userId: '1',
    content: 'Just launched my new portfolio website! Check it out and let me know what you think. 🚀',
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=500&fit=crop',
    createdAt: new Date('2024-03-20T10:30:00').toISOString(),
    updatedAt: new Date('2024-03-20T10:30:00').toISOString(),
  },
  {
    id: '2',
    userId: '2',
    content: 'Beautiful sunset from my hike today. Nature is the best designer! 🌅',
    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=500&fit=crop',
    createdAt: new Date('2024-03-22T18:45:00').toISOString(),
    updatedAt: new Date('2024-03-22T18:45:00').toISOString(),
  },
  {
    id: '3',
    userId: '3',
    content: 'Working on a new React project with TypeScript. Loving the developer experience!',
    createdAt: new Date('2024-03-23T14:20:00').toISOString(),
    updatedAt: new Date('2024-03-23T14:20:00').toISOString(),
  },
  {
    id: '4',
    userId: '1',
    content: 'Coffee and code - my favorite combination for a productive day!',
    image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&h=500&fit=crop',
    createdAt: new Date('2024-03-24T09:15:00').toISOString(),
    updatedAt: new Date('2024-03-24T09:15:00').toISOString(),
  },
];

const defaultComments: Comment[] = [
  {
    id: '1',
    postId: '1',
    userId: '2',
    content: 'Looks amazing! Great work! 🎉',
    createdAt: new Date('2024-03-20T11:00:00').toISOString(),
  },
  {
    id: '2',
    postId: '1',
    userId: '3',
    content: 'Very clean design. What tech stack did you use?',
    createdAt: new Date('2024-03-20T12:30:00').toISOString(),
  },
  {
    id: '3',
    postId: '2',
    userId: '1',
    content: 'Stunning view! Where is this?',
    createdAt: new Date('2024-03-22T19:00:00').toISOString(),
  },
];

const defaultLikes: Like[] = [
  {
    id: '1',
    postId: '1',
    userId: '2',
    createdAt: new Date('2024-03-20T11:00:00').toISOString(),
  },
  {
    id: '2',
    postId: '1',
    userId: '3',
    createdAt: new Date('2024-03-20T11:30:00').toISOString(),
  },
  {
    id: '3',
    postId: '2',
    userId: '1',
    createdAt: new Date('2024-03-22T19:00:00').toISOString(),
  },
  {
    id: '4',
    postId: '2',
    userId: '3',
    createdAt: new Date('2024-03-22T20:00:00').toISOString(),
  },
  {
    id: '5',
    postId: '3',
    userId: '2',
    createdAt: new Date('2024-03-23T15:00:00').toISOString(),
  },
];

// Initialize data if not exists
export function initializeData() {
  if (!localStorage.getItem(USERS_KEY)) {
    localStorage.setItem(USERS_KEY, JSON.stringify(defaultUsers));
  }
  if (!localStorage.getItem(POSTS_KEY)) {
    localStorage.setItem(POSTS_KEY, JSON.stringify(defaultPosts));
  }
  if (!localStorage.getItem(COMMENTS_KEY)) {
    localStorage.setItem(COMMENTS_KEY, JSON.stringify(defaultComments));
  }
  if (!localStorage.getItem(LIKES_KEY)) {
    localStorage.setItem(LIKES_KEY, JSON.stringify(defaultLikes));
  }
}

// User operations
export function getUsers(): User[] {
  const data = localStorage.getItem(USERS_KEY);
  return data ? JSON.parse(data) : [];
}

export function getUserById(id: string): User | null {
  const users = getUsers();
  return users.find(user => user.id === id) || null;
}

export function getUserByUsername(username: string): User | null {
  const users = getUsers();
  return users.find(user => user.username.toLowerCase() === username.toLowerCase()) || null;
}

export function createUser(user: Omit<User, 'id' | 'createdAt'>): User {
  const users = getUsers();
  const newUser: User = {
    ...user,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
  };
  users.push(newUser);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  return newUser;
}

export function updateUser(id: string, updates: Partial<User>): User | null {
  const users = getUsers();
  const index = users.findIndex(user => user.id === id);
  if (index === -1) return null;
  
  users[index] = { ...users[index], ...updates };
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  
  // Update current user if it's the same
  const currentUser = getCurrentUser();
  if (currentUser && currentUser.id === id) {
    setCurrentUser(users[index]);
  }
  
  return users[index];
}

// Auth operations
export function login(email: string, password: string): User | null {
  const users = getUsers();
  const user = users.find(u => u.email === email && u.password === password);
  if (user) {
    setCurrentUser(user);
    return user;
  }
  return null;
}

export function register(userData: Omit<User, 'id' | 'createdAt'>): User {
  const newUser = createUser(userData);
  setCurrentUser(newUser);
  return newUser;
}

export function logout() {
  localStorage.removeItem(CURRENT_USER_KEY);
}

export function getCurrentUser(): User | null {
  const data = localStorage.getItem(CURRENT_USER_KEY);
  return data ? JSON.parse(data) : null;
}

export function setCurrentUser(user: User) {
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
}

// Post operations
export function getPosts(): Post[] {
  const data = localStorage.getItem(POSTS_KEY);
  const posts = data ? JSON.parse(data) : [];
  return posts.sort((a: Post, b: Post) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function getPostById(id: string): Post | null {
  const posts = getPosts();
  return posts.find(post => post.id === id) || null;
}

export function getPostsByUserId(userId: string): Post[] {
  const posts = getPosts();
  return posts.filter(post => post.userId === userId);
}

export function createPost(post: Omit<Post, 'id' | 'createdAt' | 'updatedAt'>): Post {
  const posts = getPosts();
  const newPost: Post = {
    ...post,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  posts.push(newPost);
  localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
  return newPost;
}

export function updatePost(id: string, updates: Partial<Post>): Post | null {
  const posts = getPosts();
  const index = posts.findIndex(post => post.id === id);
  if (index === -1) return null;
  
  posts[index] = {
    ...posts[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
  return posts[index];
}

export function deletePost(id: string): boolean {
  const posts = getPosts();
  const filtered = posts.filter(post => post.id !== id);
  if (filtered.length === posts.length) return false;
  
  localStorage.setItem(POSTS_KEY, JSON.stringify(filtered));
  
  // Delete associated comments and likes
  const comments = getComments();
  const filteredComments = comments.filter(comment => comment.postId !== id);
  localStorage.setItem(COMMENTS_KEY, JSON.stringify(filteredComments));
  
  const likes = getLikes();
  const filteredLikes = likes.filter(like => like.postId !== id);
  localStorage.setItem(LIKES_KEY, JSON.stringify(filteredLikes));
  
  return true;
}

// Comment operations
export function getComments(): Comment[] {
  const data = localStorage.getItem(COMMENTS_KEY);
  return data ? JSON.parse(data) : [];
}

export function getCommentsByPostId(postId: string): Comment[] {
  const comments = getComments();
  return comments
    .filter(comment => comment.postId === postId)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
}

export function createComment(comment: Omit<Comment, 'id' | 'createdAt'>): Comment {
  const comments = getComments();
  const newComment: Comment = {
    ...comment,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
  };
  comments.push(newComment);
  localStorage.setItem(COMMENTS_KEY, JSON.stringify(comments));
  return newComment;
}

export function updateComment(id: string, content: string): Comment | null {
  const comments = getComments();
  const index = comments.findIndex(comment => comment.id === id);
  if (index === -1) return null;
  
  comments[index] = { ...comments[index], content };
  localStorage.setItem(COMMENTS_KEY, JSON.stringify(comments));
  return comments[index];
}

export function deleteComment(id: string): boolean {
  const comments = getComments();
  const filtered = comments.filter(comment => comment.id !== id);
  if (filtered.length === comments.length) return false;
  
  localStorage.setItem(COMMENTS_KEY, JSON.stringify(filtered));
  return true;
}

// Like operations
export function getLikes(): Like[] {
  const data = localStorage.getItem(LIKES_KEY);
  return data ? JSON.parse(data) : [];
}

export function getLikesByPostId(postId: string): Like[] {
  const likes = getLikes();
  return likes.filter(like => like.postId === postId);
}

export function toggleLike(postId: string, userId: string): boolean {
  const likes = getLikes();
  const existingLike = likes.find(
    like => like.postId === postId && like.userId === userId
  );
  
  if (existingLike) {
    // Unlike
    const filtered = likes.filter(like => like.id !== existingLike.id);
    localStorage.setItem(LIKES_KEY, JSON.stringify(filtered));
    return false;
  } else {
    // Like
    const newLike: Like = {
      id: Date.now().toString(),
      postId,
      userId,
      createdAt: new Date().toISOString(),
    };
    likes.push(newLike);
    localStorage.setItem(LIKES_KEY, JSON.stringify(likes));
    return true;
  }
}

export function isPostLikedByUser(postId: string, userId: string): boolean {
  const likes = getLikes();
  return likes.some(like => like.postId === postId && like.userId === userId);
}

// Search operations
export function searchUsers(query: string): User[] {
  if (!query.trim()) return [];
  
  const users = getUsers();
  const lowerQuery = query.toLowerCase();
  
  return users.filter(user =>
    user.username.toLowerCase().includes(lowerQuery) ||
    user.fullName.toLowerCase().includes(lowerQuery)
  );
}

export function searchPosts(query: string): Post[] {
  if (!query.trim()) return [];
  
  const posts = getPosts();
  const lowerQuery = query.toLowerCase();
  
  return posts.filter(post =>
    post.content.toLowerCase().includes(lowerQuery)
  );
}
