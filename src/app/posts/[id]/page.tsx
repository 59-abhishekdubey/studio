import { db } from "@/lib/firebase";
import type { Post, UserProfile } from "@/lib/types";
import { doc, getDoc } from "firebase/firestore";
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { format } from 'date-fns';
import { PostView } from "@/components/post-view";
import { MarkdownRenderer } from "@/components/markdown-renderer";

async function getPost(id: string) {
    const postDocRef = doc(db, "posts", id);
    const postDoc = await getDoc(postDocRef);
  
    if (!postDoc.exists()) {
      return null;
    }
  
    const postData = postDoc.data() as Omit<Post, 'id' | 'author'>;
    const userDocRef = doc(db, "users", postData.authorId);
    const userDoc = await getDoc(userDocRef);
    const author = userDoc.exists() ? (userDoc.data() as UserProfile) : { displayName: "Anonymous", photoURL: "", uid: 'anonymous', bio: '' };
    
    return {
      ...postData,
      id: postDoc.id,
      author,
    } as Post;
}

export default async function PostPage({ params }: { params: { id: string } }) {
    const post = await getPost(params.id);

    if (!post) {
        notFound();
    }

    const getInitials = (name: string) => name ? name.charAt(0).toUpperCase() : '?';

    return (
        <article className="container mx-auto px-4 py-8 max-w-4xl">
            <header className="mb-8">
                <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-tight mb-4">{post.title}</h1>
                <div className="flex items-center space-x-4 text-muted-foreground">
                    <div className="flex items-center space-x-2">
                        <Avatar className="h-10 w-10">
                            <AvatarImage src={post.author.photoURL} />
                            <AvatarFallback>{getInitials(post.author.displayName)}</AvatarFallback>
                        </Avatar>
                        <div>
                            <p className="font-semibold text-foreground">{post.author.displayName}</p>
                            <time dateTime={post.createdAt.toDate().toISOString()}>
                                {format(post.createdAt.toDate(), 'MMMM d, yyyy')}
                            </time>
                        </div>
                    </div>
                </div>
            </header>

            {post.imageUrl && (
                <div className="mb-8 rounded-lg overflow-hidden shadow-lg">
                    <Image
                        src={post.imageUrl}
                        alt={post.title}
                        width={1200}
                        height={630}
                        className="w-full object-cover"
                        priority
                        data-ai-hint="blog banner"
                    />
                </div>
            )}
            
            <div className="mb-12">
              <MarkdownRenderer>{post.content}</MarkdownRenderer>
            </div>

            <PostView postId={post.id} postAuthorId={post.authorId} initialLikes={post.likes} postTitle={post.title} />
        </article>
    );
}
