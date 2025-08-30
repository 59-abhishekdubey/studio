import { PostCard } from "@/components/post-card";
import { db } from "@/lib/firebase";
import type { Post, UserProfile } from "@/lib/types";
import { collection, getDocs, doc, getDoc, query, orderBy, limit, Timestamp } from "firebase/firestore";
import Link from 'next/link';
import { Button } from '@/components/ui/button';

const getSamplePosts = (): Post[] => {
  const sampleAuthor: UserProfile = {
    uid: 'sample-author-id',
    displayName: 'Jane Doe',
    email: 'jane@example.com',
    photoURL: 'https://picsum.photos/100/100',
    bio: 'A passionate writer and tech enthusiast.'
  };

  return [
    {
      id: '1',
      title: 'The Future of AI in Web Development',
      content: 'Artificial Intelligence is rapidly changing the landscape of web development. From AI-powered code assistants to automated testing, we explore the exciting possibilities that lie ahead.',
      author: sampleAuthor,
      authorId: sampleAuthor.uid,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
      likes: [],
      imageUrl: 'https://picsum.photos/600/400?random=1',
      keywords: ['AI', 'Web Development', 'Future Tech']
    },
    {
      id: '2',
      title: 'A Deep Dive into Modern CSS',
      content: 'CSS has evolved significantly over the years. This post covers modern techniques like Grid, Flexbox, and custom properties that will level up your styling game.',
      author: sampleAuthor,
      authorId: sampleAuthor.uid,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
      likes: [],
      imageUrl: 'https://picsum.photos/600/400?random=2',
      keywords: ['CSS', 'Frontend', 'Web Design']
    },
    {
      id: '3',
      title: 'Mastering Productivity for Remote Work',
      content: 'Working from home comes with its own set of challenges. Discover proven strategies and tools to stay focused, organized, and maintain a healthy work-life balance.',
      author: sampleAuthor,
      authorId: sampleAuthor.uid,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
      likes: [],
      imageUrl: 'https://picsum.photos/600/400?random=3',
      keywords: ['Productivity', 'Remote Work', 'Lifestyle']
    }
  ];
};


async function getPosts() {
  try {
    const postsQuery = query(collection(db, "posts"), orderBy("createdAt", "desc"), limit(20));
    const querySnapshot = await getDocs(postsQuery);
    
    if (querySnapshot.empty) {
      // No posts in the database, return sample posts for a better first-run experience.
      return getSamplePosts();
    }

    const posts: Post[] = [];

    for (const docSnapshot of querySnapshot.docs) {
      const postData = docSnapshot.data() as Omit<Post, 'id' | 'author'>;
      const userDocRef = doc(db, "users", postData.authorId);
      const userDoc = await getDoc(userDocRef);
      const author = userDoc.exists() ? (userDoc.data() as UserProfile) : { displayName: "Anonymous", photoURL: "", uid: postData.authorId, bio: '', email: '' };
      
      posts.push({
        ...postData,
        id: docSnapshot.id,
        author,
      } as Post);
    }
    
    return posts;
  } catch (error) {
    console.error("Error fetching posts, returning sample posts as a fallback:", error);
    // This catch block handles cases where Firestore is unreachable (e.g., security rules, network issues)
    return getSamplePosts();
  }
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
