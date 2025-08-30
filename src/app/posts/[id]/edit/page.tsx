import { PostForm } from "@/components/post-form";
import { db } from "@/lib/firebase";
import { Post } from "@/lib/types";
import { doc, getDoc } from "firebase/firestore";
import { notFound } from "next/navigation";

async function getPost(id: string) {
    const postDocRef = doc(db, "posts", id);
    const postDoc = await getDoc(postDocRef);
  
    if (!postDoc.exists()) {
      return null;
    }
  
    return { id: postDoc.id, ...postDoc.data() } as Post;
}

export default async function EditPostPage({ params }: { params: { id: string } }) {
  const post = await getPost(params.id);

  if (!post) {
      notFound();
  }

  return (
    <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold mb-8">Edit Post</h1>
        <PostForm post={post} />
    </div>
  );
}
