import Link from "next/link";
import Image from "next/image";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import type { Post } from "@/lib/types";
import { format } from 'date-fns';

interface PostCardProps {
  post: Post;
}

export function PostCard({ post }: PostCardProps) {
  const getInitials = (name: string) => name ? name.charAt(0).toUpperCase() : '?';

  return (
    <Card className="flex flex-col overflow-hidden transition-all hover:shadow-lg">
      {post.imageUrl && (
        <Link href={`/posts/${post.id}`} className="block">
          <Image
            src={post.imageUrl}
            alt={post.title}
            width={600}
            height={400}
            className="w-full h-48 object-cover"
            data-ai-hint="blog post"
          />
        </Link>
      )}
      <CardHeader>
        <CardTitle className="text-xl leading-snug">
          <Link href={`/posts/${post.id}`} className="hover:text-primary">
            {post.title}
          </Link>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-grow">
        <p className="text-muted-foreground line-clamp-3">
            {post.content}
        </p>
      </CardContent>
      <CardFooter className="flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <Avatar className="h-8 w-8">
            <AvatarImage src={post.author.photoURL} />
            <AvatarFallback>{getInitials(post.author.displayName)}</AvatarFallback>
          </Avatar>
          <div>
            <p className="text-sm font-medium">{post.author.displayName}</p>
            <p className="text-xs text-muted-foreground">
              {format(post.createdAt.toDate(), 'MMM d, yyyy')}
            </p>
          </div>
        </div>
        <Button asChild variant="secondary" size="sm">
          <Link href={`/posts/${post.id}`}>Read More</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
