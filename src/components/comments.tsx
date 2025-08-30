"use client";

import { useState, useEffect } from "react";
import { useAuth } from "./providers";
import { db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp, query, orderBy, onSnapshot, doc, getDoc } from "firebase/firestore";
import type { Comment, UserProfile } from "@/lib/types";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormMessage } from "./ui/form";
import { Textarea } from "./ui/textarea";
import { Button } from "./ui/button";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { formatDistanceToNow } from "date-fns";

const commentSchema = z.object({
  text: z.string().min(1, "Comment cannot be empty.").max(1000, "Comment is too long."),
});

interface CommentsProps {
  postId: string;
}

export function Comments({ postId }: CommentsProps) {
  const { user, userProfile } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof commentSchema>>({
    resolver: zodResolver(commentSchema),
    defaultValues: { text: "" },
  });

  useEffect(() => {
    const q = query(collection(db, "posts", postId, "comments"), orderBy("createdAt", "asc"));

    const unsubscribe = onSnapshot(q, async (querySnapshot) => {
      const commentsData: Comment[] = [];
      for (const docSnapshot of querySnapshot.docs) {
        const commentData = docSnapshot.data() as Omit<Comment, 'id' | 'author'>;
        
        // Fetch author info for each comment
        const userDocRef = doc(db, "users", commentData.authorId);
        const userDoc = await getDoc(userDocRef);
        const author = userDoc.exists() ? userDoc.data() as UserProfile : { displayName: "Anonymous", photoURL: "", uid: 'anonymous', bio: '' };

        commentsData.push({
          id: docSnapshot.id,
          ...commentData,
          author,
        } as Comment);
      }
      setComments(commentsData);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [postId]);

  const onSubmit = async (values: z.infer<typeof commentSchema>) => {
    if (!user || !userProfile) {
      toast({ title: "Please log in", description: "You need to be logged in to comment." });
      return;
    }
    setIsSubmitting(true);
    try {
      await addDoc(collection(db, "posts", postId, "comments"), {
        text: values.text,
        authorId: user.uid,
        createdAt: serverTimestamp(),
      });
      form.reset();
    } catch (error: any) {
      toast({ title: "Error posting comment", description: error.message, variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getInitials = (name: string) => name ? name.charAt(0).toUpperCase() : '?';

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold">Comments ({comments.length})</h2>
      
      {user && (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex items-start space-x-4">
            <Avatar>
              <AvatarImage src={userProfile?.photoURL} />
              <AvatarFallback>{getInitials(userProfile?.displayName || '')}</AvatarFallback>
            </Avatar>
            <div className="flex-grow space-y-2">
              <FormField
                control={form.control}
                name="text"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Textarea placeholder="Add a comment..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Post Comment
              </Button>
            </div>
          </form>
        </Form>
      )}

      <div className="space-y-6">
        {isLoading ? (
          <p>Loading comments...</p>
        ) : comments.length > 0 ? (
          comments.map((comment) => (
            <div key={comment.id} className="flex items-start space-x-4">
              <Avatar>
                <AvatarImage src={comment.author.photoURL} />
                <AvatarFallback>{getInitials(comment.author.displayName)}</AvatarFallback>
              </Avatar>
              <div className="flex-grow">
                <div className="flex items-center space-x-2">
                  <span className="font-semibold">{comment.author.displayName}</span>
                  <span className="text-xs text-muted-foreground">
                    {comment.createdAt ? formatDistanceToNow(comment.createdAt.toDate(), { addSuffix: true }) : ''}
                  </span>
                </div>
                <p className="text-foreground/90">{comment.text}</p>
              </div>
            </div>
          ))
        ) : (
          <p className="text-muted-foreground">No comments yet. Be the first to comment!</p>
        )}
      </div>
    </div>
  );
}
