"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { useState, useRef } from "react";
import { Loader2, Upload, X } from "lucide-react";
import { useAuth } from "@/components/providers";
import { Timestamp, addDoc, collection, serverTimestamp, doc, updateDoc } from "firebase/firestore";
import { db, storage } from "@/lib/firebase";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import type { Post } from "@/lib/types";
import Image from "next/image";

const formSchema = z.object({
  title: z.string().min(5, { message: "Title must be at least 5 characters." }),
  content: z.string().min(20, { message: "Content must be at least 20 characters." }),
  keywords: z.string().optional(),
});

interface PostFormProps {
    post?: Post;
}

export function PostForm({ post }: PostFormProps) {
  const { toast } = useToast();
  const router = useRouter();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(post?.imageUrl || null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: post?.title || "",
      content: post?.content || "",
      keywords: post?.keywords?.join(', ') || '',
    },
  });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
      setImageFile(null);
      setImagePreview(null);
      if(fileInputRef.current) {
          fileInputRef.current.value = "";
      }
  }

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) {
      toast({ title: "Authentication Error", description: "You must be logged in to create a post.", variant: "destructive" });
      return;
    }
    setIsLoading(true);

    try {
      let imageUrl = post?.imageUrl || "";
      if (imageFile) {
        const storageRef = ref(storage, `posts/${user.uid}/${Date.now()}_${imageFile.name}`);
        const snapshot = await uploadBytes(storageRef, imageFile);
        imageUrl = await getDownloadURL(snapshot.ref);
      } else if (!imagePreview) {
          imageUrl = "";
      }

      const keywords = values.keywords?.split(',').map(k => k.trim()).filter(Boolean) || [];

      const postData = {
        ...values,
        keywords,
        imageUrl,
        updatedAt: serverTimestamp() as Timestamp,
      };

      if (post && post.id) {
          const postRef = doc(db, 'posts', post.id);
          await updateDoc(postRef, postData);
          toast({ title: "Post Updated", description: "Your post has been successfully updated." });
          router.push(`/posts/${post.id}`);

      } else {
        const docRef = await addDoc(collection(db, "posts"), {
            ...postData,
            authorId: user.uid,
            createdAt: serverTimestamp() as Timestamp,
            likes: [],
        });
        toast({ title: "Post Created", description: "Your post has been successfully published." });
        router.push(`/posts/${docRef.id}`);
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
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-lg">Title</FormLabel>
              <FormControl>
                <Input placeholder="Your amazing post title" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
            control={form.control}
            name="keywords"
            render={({ field }) => (
                <FormItem>
                <FormLabel className="text-lg">Keywords</FormLabel>
                <FormControl>
                    <Input placeholder="Enter keywords (e.g., education, startups, tech)" {...field} />
                </FormControl>
                <FormDescription>
                    Enter 1-3 keywords to help with SEO.
                </FormDescription>
                <FormMessage />
                </FormItem>
            )}
        />
        
        <FormItem>
            <FormLabel className="text-lg">Featured Image</FormLabel>
            <FormControl>
                <div className="relative border-2 border-dashed border-muted rounded-lg p-6 text-center hover:border-primary transition-colors">
                    <Input type="file" className="hidden" ref={fileInputRef} onChange={handleImageChange} accept="image/*" id="image-upload" />
                    {imagePreview ? (
                        <div className="relative group">
                            <Image src={imagePreview} alt="Image preview" width={800} height={400} className="rounded-md w-full max-h-96 object-contain"/>
                            <Button variant="destructive" size="icon" className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity" onClick={removeImage}>
                                <X className="h-4 w-4"/>
                            </Button>
                        </div>
                    ) : (
                        <label htmlFor="image-upload" className="cursor-pointer">
                            <div className="flex flex-col items-center space-y-2 text-muted-foreground">
                                <Upload className="h-8 w-8" />
                                <p>Click to upload or drag and drop</p>
                                <p className="text-xs">PNG, JPG, GIF up to 10MB</p>
                            </div>
                        </label>
                    )}
                </div>
            </FormControl>
        </FormItem>
        <Controller
          control={form.control}
          name="content"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-lg">Content</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Write your story here... Markdown is supported."
                  className="min-h-[400px] text-base"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <Button type="submit" className="w-full sm:w-auto" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {post ? "Update Post" : "Publish Post"}
        </Button>
      </form>
    </Form>
  );
}
