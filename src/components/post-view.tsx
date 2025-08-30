"use client";

import { useAuth } from "./providers";
import { LikeButton } from "./like-button";
import { Comments } from "./comments";
import { Button } from "./ui/button";
import Link from "next/link";
import { Trash2, Edit } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { doc, deleteDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { Separator } from "./ui/separator";

interface PostViewProps {
  postId: string;
  postAuthorId: string;
  initialLikes: string[];
}

export function PostView({ postId, postAuthorId, initialLikes }: PostViewProps) {
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const isAuthor = user && user.uid === postAuthorId;

  const handleDelete = async () => {
    try {
      await deleteDoc(doc(db, "posts", postId));
      toast({ title: "Post Deleted", description: "Your post has been successfully deleted." });
      router.push("/");
    } catch (error: any) {
      toast({
        title: "Error deleting post",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  return (
    <div>
        <div className="flex items-center justify-between mb-8">
            <LikeButton postId={postId} initialLikes={initialLikes} />
            {isAuthor && (
                <div className="flex items-center space-x-2">
                    <Button asChild variant="outline" size="sm">
                        <Link href={`/posts/${postId}/edit`}>
                        <Edit className="mr-2 h-4 w-4" /> Edit
                        </Link>
                    </Button>
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button variant="destructive" size="sm">
                                <Trash2 className="mr-2 h-4 w-4" /> Delete
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete your post.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={handleDelete}>Continue</AlertDialogAction>
                        </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </div>
            )}
        </div>
        <Separator className="my-8" />
        <Comments postId={postId} />
    </div>
  );
}
