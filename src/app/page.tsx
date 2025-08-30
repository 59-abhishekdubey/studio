import { PostCard } from "@/components/post-card";
import { db } from "@/lib/firebase";
import type { Post, UserProfile } from "@/lib/types";
import { collection, getDocs, doc, getDoc, query, orderBy, limit } from "firebase/firestore";
import Link from 'next/link';
import { Button } from '@/components/ui/button';

async function getPosts() {
  const postsQuery = query(collection(db, "posts"), orderBy("createdAt", "desc"), limit(20));
  const querySnapshot = await getDocs(postsQuery);
  const posts: Post[] = [];

  for (const docSnapshot of querySnapshot.docs) {
    const postData = docSnapshot.data() as Post;
    const userDocRef = doc(db, "users", postData.authorId);
    const userDoc = await getDoc(userDocRef);
    const author = userDoc.exists() ? (userDoc.data() as UserProfile) : { displayName: "Anonymous", photoURL: "" };
    
    posts.push({
      ...postData,
      id: docSnapshot.id,
      author,
    });
  }
  
  return posts;
}

export default async function Home() {
  const posts = await getPosts();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl md:text-6xl">
          Welcome to BlogSpace
        </h1>
        <Button asChild>
          <Link href="/posts/new">Create Post</Link>
        </Button>
      </div>
      <p className="text-lg text-muted-foreground mb-12">
        Discover amazing stories, ideas, and perspectives from our community.
      </p>
      
      {posts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <h2 className="text-2xl font-semibold mb-2">No posts yet</h2>
          <p className="text-muted-foreground">Be the first one to create a post!</p>
        </div>
      )}
    </div>
  );
}
