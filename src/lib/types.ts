import type { Timestamp } from "firebase/firestore";

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  bio: string;
  photoURL: string;
}

export interface Post {
  id: string;
  title: string;
  content: string;
  imageUrl?: string;
  authorId: string;
  author: UserProfile;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  likes: string[];
  keywords?: string[];
}

export interface Comment {
  id: string;
  text: string;
  authorId: string;
  author: UserProfile;
  createdAt: Timestamp;
}
