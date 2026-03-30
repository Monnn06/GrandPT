import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import PostCard from '../components/PostCard';
import CreatePostDialog from '../components/CreatePostDialog';
import EditPostDialog from '../components/EditPostDialog';
import { User, Post } from '../types';
import { Avatar, AvatarImage, AvatarFallback } from '../components/ui/avatar';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Edit2, ImageIcon, X } from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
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

export default function Profile() {
  const { username } = useParams<{ username: string }>();
  const { user: currentUser, updateCurrentUser } = useAuth();
  
  const [profileUser, setProfileUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingPostId, setDeletingPostId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  
  // Profile Form States
  const [editForm, setEditForm] = useState({
    fullName: '',
    bio: '',
    avatarUrl: '', // Text URL
  });
  
  // Avatar Upload States
  const [selectedAvatarFile, setSelectedAvatarFile] = useState<File | null>(null);
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchProfileData = async () => {
    if (!username || username === 'undefined') return;
    try {
      setLoading(true);
      // USING get_user.php AS REQUESTED!
      const response = await fetch(`http://localhost/social-api/get_user.php?username=${username}`);
      const text = await response.text();
      
      try {
        const data = JSON.parse(text);
        if (response.ok && !data.error) {
          setProfileUser(data.user);
          setPosts(data.posts || []);
        } else {
          setProfileUser(null);
        }
      } catch (err) {
        toast.error("Server Error! Check console.");
        setProfileUser(null);
      }
    } catch (error) {
      toast.error("Could not connect to XAMPP");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, [username]);

  // Reset form when profile data loads or dialog opens
  useEffect(() => {
    if (profileUser) {
      setEditForm({
        fullName: profileUser.fullName,
        bio: profileUser.bio || '',
        avatarUrl: profileUser.avatar || '',
      });
      setAvatarPreviewUrl(profileUser.avatar || null);
      setSelectedAvatarFile(null);
    }
  }, [profileUser, editProfileOpen]);

  const refreshPosts = () => {
    fetchProfileData();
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
    if (!deletingPostId) return;
    setIsDeleting(true);

    try {
      const response = await fetch('http://localhost/social-api/delete_post.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: deletingPostId }),
      });

      const data = await response.json();
      if (data.error) throw new Error(data.error);

      toast.success('Post deleted successfully!');
      refreshPosts(); 
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete post');
    } finally {
      setIsDeleting(false);
      setDeleteDialogOpen(false);
      setDeletingPostId(null);
    }
  };

  // --- AVATAR UPLOAD HANDLERS ---
  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedAvatarFile(file);
      setAvatarPreviewUrl(URL.createObjectURL(file)); 
      setEditForm({ ...editForm, avatarUrl: '' }); // Clear text URL if file is chosen
    }
  };

  const handleAvatarUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const url = e.target.value;
    setEditForm({ ...editForm, avatarUrl: url });
    if (url) {
      setAvatarPreviewUrl(url); // Show preview for text URL too
      setSelectedAvatarFile(null); // Clear file if they type a URL
    } else {
      setAvatarPreviewUrl(null);
    }
  };

  const clearAvatarFile = () => {
    setSelectedAvatarFile(null);
    setEditForm({ ...editForm, avatarUrl: '' });
    setAvatarPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleEditProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileUser || !currentUser) return;
    setIsUpdatingProfile(true);

    try {
      // Use FormData to send both text fields AND the file!
      const formData = new FormData();
      formData.append('id', profileUser.id);
      formData.append('fullName', editForm.fullName);
      formData.append('bio', editForm.bio);

      if (selectedAvatarFile) {
        formData.append('avatar', selectedAvatarFile); // Send as File
      } else if (editForm.avatarUrl.trim()) {
        formData.append('avatarUrl', editForm.avatarUrl.trim()); // Send as Text
      }

      // Update this file name to match whatever your update script is called!
      const response = await fetch('http://localhost/social-api/update_profile.php', {
        method: 'POST',
        body: formData, 
      });

      const text = await response.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch (err) {
        throw new Error("Server returned an invalid response");
      }

      if (data.error) throw new Error(data.error);

      setProfileUser(data.user);
      
      // Update global context so navbar avatar changes instantly too
      if (String(currentUser.id) === String(data.user.id)) {
        updateCurrentUser({ ...currentUser, ...data.user });
      }
      
      setEditProfileOpen(false);
      toast.success('Profile updated successfully!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to update profile');
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar onCreatePost={() => setCreateDialogOpen(true)} />
        <div className="max-w-4xl mx-auto py-8 px-4 flex justify-center">
          <p className="text-gray-500">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!profileUser) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar onCreatePost={() => setCreateDialogOpen(true)} />
        <div className="max-w-4xl mx-auto py-8 px-4">
          <p className="text-center text-gray-500">User not found</p>
        </div>
      </div>
    );
  }

  const isOwnProfile = String(currentUser?.id) === String(profileUser.id);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar onCreatePost={() => setCreateDialogOpen(true)} />

      <div className="max-w-4xl mx-auto py-8 px-4">
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row items-center sm:items-start space-y-4 sm:space-y-0 sm:space-x-6">
              <Avatar className="w-24 h-24">
                <AvatarImage src={profileUser.avatar} alt={profileUser.fullName} />
                <AvatarFallback className="text-2xl">
                  {profileUser.fullName.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>

              <div className="flex-1 text-center sm:text-left">
                <div className="flex flex-col sm:flex-row items-center sm:items-start sm:justify-between mb-2">
                  <div>
                    <h1 className="text-2xl font-bold">{profileUser.fullName}</h1>
                    <p className="text-gray-500">@{profileUser.username}</p>
                  </div>
                  {isOwnProfile && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setEditProfileOpen(true)}
                      className="mt-2 sm:mt-0"
                    >
                      <Edit2 className="w-4 h-4 mr-2" />
                      Edit Profile
                    </Button>
                  )}
                </div>

                {profileUser.bio && (
                  <p className="text-gray-700 mb-4">{profileUser.bio}</p>
                )}

                <div className="flex justify-center sm:justify-start space-x-6 text-sm">
                  <div>
                    <span className="font-bold">{posts.length}</span>
                    <span className="text-gray-500 ml-1">Posts</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          {posts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">No posts yet</p>
            </div>
          ) : (
            posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                author={profileUser}
                onEdit={handleEdit}
                onDelete={handleDeleteClick}
                onUpdate={refreshPosts}
              />
            ))
          )}
        </div>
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

      {/* EDIT PROFILE DIALOG */}
      <Dialog open={editProfileOpen} onOpenChange={setEditProfileOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Profile</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEditProfile} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input
                id="fullName"
                value={editForm.fullName}
                onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio">Bio</Label>
              <Textarea
                id="bio"
                value={editForm.bio}
                onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                rows={3}
              />
            </div>

            <div className="space-y-4">
              <Label>Profile Picture</Label>
              
              <input
                type="file"
                accept="image/*"
                className="hidden"
                ref={fileInputRef}
                onChange={handleAvatarFileChange}
              />

              <div className="flex items-center space-x-4">
                <Avatar className="w-16 h-16 border-2 border-gray-100">
                  <AvatarImage src={avatarPreviewUrl || undefined} alt="Preview" />
                  <AvatarFallback>
                    <ImageIcon className="w-6 h-6 text-gray-400" />
                  </AvatarFallback>
                </Avatar>

                <div className="flex-1 space-y-3">
                  <Input
                    id="avatarUrl"
                    type="url"
                    placeholder="Paste Image URL here..."
                    value={editForm.avatarUrl}
                    onChange={handleAvatarUrlChange}
                  />
                  
                  <div className="relative flex items-center py-1">
                    <div className="flex-grow border-t border-gray-200"></div>
                    <span className="flex-shrink-0 mx-4 text-gray-400 text-xs">OR</span>
                    <div className="flex-grow border-t border-gray-200"></div>
                  </div>

                  <div className="flex space-x-2">
                    <Button
                      type="button"
                      variant="outline"
                      className="flex-1"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      Upload from Device
                    </Button>
                    {(selectedAvatarFile || editForm.avatarUrl) && (
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        onClick={clearAvatarFile}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditProfileOpen(false)}
                disabled={isUpdatingProfile}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isUpdatingProfile || !editForm.fullName.trim()}>
                {isUpdatingProfile ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Post</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this post? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteConfirm} 
              className="bg-red-600 hover:bg-red-700"
              disabled={isDeleting}
            >
              {isDeleting ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}