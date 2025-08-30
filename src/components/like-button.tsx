"use client";

import { useState } from "react";
import { useAuth } from "./providers";
import { Button } from "./ui/button";
import { Heart } from "lucide-react";
import { doc, updateDoc, arrayUnion, arrayRemove } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";

interface LikeButtonProps {
  postId: string;
  initialLikes: string[];
}

export function LikeButton({ postId, initialLikes }: LikeButtonProps) {
  const { user } = useAuth();
  const [likes, setLikes] = useState(initialLikes.length);
  const [isLiked, setIsLiked] = useState(user ? initialLikes.includes(user.uid) : false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleLike = async () => {
    if (!user) {
      toast({
        title: "Please log in",
        description: "You need to be logged in to like a post.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    const postRef = doc(db, "posts", postId);

    try {
      if (isLiked) {
        await updateDoc(postRef, {
          likes: arrayRemove(user.uid),
        });
        setLikes((prev) => prev - 1);
        setIsLiked(false);
      } else {
        await updateDoc(postRef, {
          likes: arrayUnion(user.uid),
        });
        setLikes((prev) => prev + 1);
        setIsLiked(true);
      }
    } catch (error: any) {
      toast({
        title: "An error occurred",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button variant="outline" onClick={handleLike} disabled={isLoading}>
      <Heart className={`mr-2 h-4 w-4 ${isLiked ? 'fill-red-500 text-red-500' : ''}`} />
      {likes} {likes === 1 ? 'Like' : 'Likes'}
    </Button>
  );
}
