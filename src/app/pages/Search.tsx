import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router';
import Navbar from '../components/Navbar';
import PostCard from '../components/PostCard';
import CreatePostDialog from '../components/CreatePostDialog';
import EditPostDialog from '../components/EditPostDialog';
import { User, Post } from '../types';
import { Card, CardContent } from '../components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '../components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../components/ui/alert-dialog';

export default function Search() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [users, setUsers] = useState<User[]>([]);
  const [posts, setPosts] = useState<(Post & { author?: User })[]>([]);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingPostId, setDeletingPostId] = useState<string | null>(null);

  useEffect(() => {
    if (query) {
      fetchResults();
    }
  }, [query]);

  const fetchResults = async () => {
    try {
      const res = await fetch(`http://localhost/social-api/search.php?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      setUsers(data.users || []);
      setPosts(data.posts || []);
    } catch (error) {
      toast.error('Failed to load search results');
    }
  };

  const refreshPosts = () => {
    if (query) {
      fetchResults();
    }
  };

  const handleEdit = (post: Post) => {
    setEditingPost(post);
    setEditDialogOpen(true);
  };

  const handleDeleteClick = (postId: string) => {
    setDeletingPostId(postId);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (deletingPostId) {
      try {
        const response = await fetch('http://localhost/social-api/delete_post.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: deletingPostId })
        });
        
        const data = await response.json();
        if (data.error) throw new Error(data.error);

        toast.success('Post deleted successfully');
        refreshPosts();
      } catch (error: any) {
        toast.error(error.message || 'Failed to delete post');
      }
    }
    setDeleteDialogOpen(false);
    setDeletingPostId(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar onCreatePost={() => setCreateDialogOpen(true)} />

      <div className="max-w-4xl mx-auto py-8 px-4">
        <h1 className="text-2xl font-bold mb-6">
          Search results for "{query}"
        </h1>

        <Tabs defaultValue="users" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="users">Users ({users.length})</TabsTrigger>
            <TabsTrigger value="posts">Posts ({posts.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="users" className="space-y-4 mt-6">
            {users.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No users found</p>
            ) : (
              users.map((user) => (
                <Link to={`/profile/${user.username}`} key={user.id}>
                  <Card className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardContent className="pt-6">
                      <div className="flex items-center space-x-4">
                        <Avatar className="w-16 h-16">
                          <AvatarImage src={user.avatar} alt={user.fullName} />
                          <AvatarFallback>
                            {user.fullName.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="font-semibold text-lg">{user.fullName}</h3>
                          <p className="text-gray-500">@{user.username}</p>
                          {user.bio && (
                            <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                              {user.bio}
                            </p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))
            )}
          </TabsContent>

          <TabsContent value="posts" className="space-y-6 mt-6">
            {posts.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No posts found</p>
            ) : (
              posts.map((post) => {
                if (!post.author) return null;

                return (
                  <PostCard
                    key={post.id}
                    post={post}
                    author={post.author}
                    onEdit={handleEdit}
                    onDelete={handleDeleteClick}
                    onUpdate={refreshPosts}
                  />
                );
              })
            )}
          </TabsContent>
        </Tabs>
      </div>

      <CreatePostDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onPostCreated={refreshPosts}
      />

      <EditPostDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        post={editingPost}
        onPostUpdated={refreshPosts}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Post</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this post? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}