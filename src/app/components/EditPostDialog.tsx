import { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { ImageIcon, X } from 'lucide-react';
import { toast } from 'sonner';
import { Post } from '../types';
import { useAuth } from '../context/AuthContext';

interface EditPostDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  post: Post | null;
  onPostUpdated: () => void;
}

export default function EditPostDialog({ open, onOpenChange, post, onPostUpdated }: EditPostDialogProps) {
  const { user } = useAuth();
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState(''); // Text URL
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (post && open) {
      setContent(post.content);
      setImageUrl(post.image || '');
      setPreviewUrl(post.image || null);
      setSelectedFile(null);
    }
  }, [post, open]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setImageUrl(''); // Clear text URL if a file is uploaded
    }
  };

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const url = e.target.value;
    setImageUrl(url);
    if (url) {
      setPreviewUrl(url);
      setSelectedFile(null); // Clear file if a URL is pasted
    } else {
      setPreviewUrl(null);
    }
  };

  const clearImage = () => {
    setSelectedFile(null);
    setImageUrl('');
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!post || !user || !content.trim()) return;

    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append('id', post.id);
      formData.append('userId', user.id); // Send User ID for security
      formData.append('content', content.trim());
      
      if (selectedFile) {
        formData.append('imageFile', selectedFile);
      } else if (imageUrl.trim()) {
        formData.append('imageUrl', imageUrl.trim());
      } else {
        // Tell PHP the user intentionally removed the image
        formData.append('clearImage', 'true'); 
      }

      const response = await fetch('http://localhost/social-api/update_post.php', {
        method: 'POST',
        body: formData, // Notice: No Content-Type header needed for FormData!
      });

      const data = await response.json();
      if (data.error) throw new Error(data.error);

      toast.success('Post updated successfully!');
      onOpenChange(false);
      onPostUpdated();
    } catch (error: any) {
      toast.error(error.message || 'Failed to update post');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit Post</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="content">Content</Label>
            <Textarea
              id="content"
              placeholder="Share your thoughts..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={4}
              required
            />
          </div>

          <div className="space-y-3 p-4 bg-gray-50 rounded-lg border border-gray-100">
            <Label className="text-sm font-medium">Attach Image</Label>
            
            <input
              type="file"
              accept="image/*"
              className="hidden"
              ref={fileInputRef}
              onChange={handleFileChange}
            />

            <div className="flex space-x-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 bg-white hover:bg-gray-100 border border-gray-200"
              >
                <ImageIcon className="w-4 h-4 mr-2" />
                Upload File
              </Button>
            </div>

            <div className="relative flex items-center py-2">
              <div className="flex-grow border-t border-gray-200"></div>
              <span className="flex-shrink-0 mx-4 text-gray-400 text-xs">OR PASTE URL</span>
              <div className="flex-grow border-t border-gray-200"></div>
            </div>

            <Input
              type="url"
              placeholder="https://example.com/image.jpg"
              value={imageUrl}
              onChange={handleUrlChange}
              className="bg-white"
            />

            {previewUrl && (
              <div className="relative mt-4 rounded-lg overflow-hidden border border-gray-200 bg-white group">
                <img 
                  src={previewUrl} 
                  alt="Preview" 
                  className="w-full h-48 object-cover"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                  onClick={clearImage}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>

          <div className="flex justify-end space-x-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={!content.trim() || isLoading}>
              {isLoading ? 'Updating...' : 'Update'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}