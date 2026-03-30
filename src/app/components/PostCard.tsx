import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Post, User, Comment } from '../types';
import { Card, CardContent, CardFooter, CardHeader } from '../components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '../components/ui/avatar';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Heart, MessageCircle, MoreVertical, Edit2, Trash2, Send } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu';
import { formatDistanceToNow } from 'date-fns';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface PostCardProps {
  post: Post;
  author: User;
  onEdit: (post: Post) => void;
  onDelete: (postId: string) => void;
  onUpdate: () => void;
}

// Safety helpers to handle missing names from the database
const getDisplayName = (person: any) => {
  return person?.fullName || person?.name || person?.username || 'Unknown User';
};

const getInitials = (person: any) => {
  const name = getDisplayName(person);
  return name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase();
};

export default function PostCard({ post, author, onEdit, onDelete, onUpdate }: PostCardProps) {
  const { user } = useAuth();
  
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [comments, setComments] = useState<(Comment & { author: User | null })[]>([]);
  const [commentText, setCommentText] = useState('');
  const [showComments, setShowComments] = useState(false);
  const [isInteractionsLoaded, setIsInteractionsLoaded] = useState(false);

  // Fetch likes and comments for this post from XAMPP DB
  const fetchInteractions = async () => {
    try {
      const userIdParam = user ? `&user_id=${user.id}` : '';
      const response = await fetch(`http://localhost/social-api/get_post_interactions.php?post_id=${post.id}${userIdParam}`);
      const text = await response.text();
      
      try {
        const data = JSON.parse(text);
        if (!data.error) {
          setLikesCount(data.likesCount || 0);
          setIsLiked(data.isLiked || false);
          setComments(data.comments || []);
        }
      } catch (err) {
        console.error("Failed to parse interactions:", text);
      }
    } catch (error) {
      console.error("Failed to load interactions:", error);
    } finally {
      setIsInteractionsLoaded(true);
    }
  };

  useEffect(() => {
    fetchInteractions();
  }, [post.id, user]);

  const handleLike = async () => {
    if (!user) return;
    
    // Optimistic UI update
    const newIsLiked = !isLiked;
    setIsLiked(newIsLiked);
    setLikesCount(prev => newIsLiked ? prev + 1 : prev - 1);

    try {
      const response = await fetch('http://localhost/social-api/toggle_like.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          postId: post.id
        })
      });
      
      const text = await response.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch (err) {
        throw new Error("PHP Error: " + text.substring(0, 100));
      }

      if (data.error) throw new Error(data.error);

    } catch (error: any) {
      // Revert if failed
      setIsLiked(!newIsLiked);
      setLikesCount(prev => !newIsLiked ? prev + 1 : prev - 1);
      toast.error(error.message || 'Failed to like post');
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !commentText.trim()) return;

    const content = commentText.trim();
    setCommentText(''); // clear input immediately

    try {
      const response = await fetch('http://localhost/social-api/add_comment.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          postId: post.id,
          content: content
        })
      });
      
      const text = await response.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch (err) {
        throw new Error("PHP Error: " + text.substring(0, 100));
      }
      
      if (data.error) throw new Error(data.error);
      
      toast.success('Comment added');
      fetchInteractions(); // Reload comments from DB to get real ID and dates
      setShowComments(true);
    } catch (error: any) {
      toast.error(error.message || 'Failed to add comment');
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    try {
      const response = await fetch('http://localhost/social-api/delete_comment.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: commentId })
      });
      
      const text = await response.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch (err) {
        throw new Error("PHP Error: " + text.substring(0, 100));
      }

      if (data.error) throw new Error(data.error);

      setComments(comments.filter(c => c.id !== commentId));
      toast.success('Comment deleted');
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete comment');
    }
  };

  const isOwnPost = String(user?.id) === String(post.userId);

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <Link to={`/profile/${author?.username || ''}`} className="flex items-center space-x-3">
            <Avatar>
              <AvatarImage src={author?.avatar} alt={getDisplayName(author)} />
              <AvatarFallback>
                {getInitials(author)}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold">{getDisplayName(author)}</p>
              <p className="text-sm text-gray-500">@{author?.username || 'user'}</p>
            </div>
          </Link>
          <div className="flex items-center space-x-2">
            <p className="text-sm text-gray-500 flex items-center">
              {formatDistanceToNow(new Date(post.createdAt || new Date()), { addSuffix: true })}
              {/* THIS IS THE NEW EDITED TAG! */}
              {post.isEdited && (
                <span className="ml-1 text-xs italic text-gray-400">(edited)</span>
              )}
            </p>
            {isOwnPost && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => onEdit(post)}>
                    <Edit2 className="w-4 h-4 mr-2" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => onDelete(post.id)}
                    className="text-red-600"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <p className="whitespace-pre-wrap">{post.content}</p>
        {post.image && (
          <ImageWithFallback
            src={post.image}
            alt="Post image"
            className="w-full rounded-lg object-cover max-h-96"
          />
        )}
      </CardContent>

      <CardFooter className="flex flex-col space-y-3">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLike}
              className={isLiked ? 'text-red-500' : ''}
              disabled={!isInteractionsLoaded}
            >
              <Heart className={`w-5 h-5 mr-1 ${isLiked ? 'fill-current' : ''}`} />
              {likesCount}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowComments(!showComments)}
              disabled={!isInteractionsLoaded}
            >
              <MessageCircle className="w-5 h-5 mr-1" />
              {comments.length}
            </Button>
          </div>
        </div>

        {showComments && (
          <div className="w-full space-y-3 border-t pt-3">
            {comments.map((comment) => (
              <div key={comment.id} className="flex space-x-2">
                <Link to={`/profile/${comment.author?.username}`}>
                  <Avatar className="w-8 h-8">
                    <AvatarImage src={comment.author?.avatar} alt={getDisplayName(comment.author)} />
                    <AvatarFallback>
                      {getInitials(comment.author)}
                    </AvatarFallback>
                  </Avatar>
                </Link>
                <div className="flex-1 bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <Link to={`/profile/${comment.author?.username}`}>
                      <p className="font-semibold text-sm">{getDisplayName(comment.author)}</p>
                    </Link>
                    <div className="flex items-center space-x-2">
                      <p className="text-xs text-gray-500">
                        {formatDistanceToNow(new Date(comment.createdAt || new Date()), { addSuffix: true })}
                      </p>
                      {String(user?.id) === String(comment.userId) && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => handleDeleteComment(comment.id)}
                        >
                          <Trash2 className="w-3 h-3 text-red-500" />
                        </Button>
                      )}
                    </div>
                  </div>
                  <p className="text-sm mt-1">{comment.content}</p>
                </div>
              </div>
            ))}

            <form onSubmit={handleAddComment} className="flex space-x-2">
              <Avatar className="w-8 h-8">
                <AvatarImage src={user?.avatar} alt={getDisplayName(user)} />
                <AvatarFallback>
                  {getInitials(user)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 flex space-x-2">
                <Input
                  placeholder="Write a comment..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                />
                <Button type="submit" size="icon" disabled={!commentText.trim()}>
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </form>
          </div>
        )}
      </CardFooter>
    </Card>
  );
}