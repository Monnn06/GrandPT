import { Link, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Avatar, AvatarImage, AvatarFallback } from '../components/ui/avatar';
import { Home, Search, User, LogOut, PlusCircle, Clock, X } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { User as UserType, Post } from '../types';
import { Card } from './ui/card';

interface NavbarProps {
  onCreatePost: () => void;
}

// Recent searches helper functions (Safe to keep in localStorage since it's just history)
const RECENT_SEARCHES_KEY = 'recentSearches';
const MAX_RECENT_SEARCHES = 5;

const getRecentSearches = (): string[] => {
  try {
    const searches = localStorage.getItem(RECENT_SEARCHES_KEY);
    return searches ? JSON.parse(searches) : [];
  } catch {
    return [];
  }
};

const addRecentSearch = (query: string) => {
  const searches = getRecentSearches();
  const filtered = searches.filter(s => s.toLowerCase() !== query.toLowerCase());
  const updated = [query, ...filtered].slice(0, MAX_RECENT_SEARCHES);
  localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
};

const removeRecentSearch = (query: string) => {
  const searches = getRecentSearches();
  const updated = searches.filter(s => s !== query);
  localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
};

const clearRecentSearches = () => {
  localStorage.removeItem(RECENT_SEARCHES_KEY);
};

export default function Navbar({ onCreatePost }: NavbarProps) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [searchResults, setSearchResults] = useState<{
    users: UserType[];
    posts: (Post & { author?: UserType })[];
  }>({ users: [], posts: [] });
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const searchRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    setRecentSearches(getRecentSearches());
  }, []);

  // Fetch from the API when user types
  useEffect(() => {
    let active = true;

    const fetchResults = async () => {
      if (searchQuery.trim().length > 0) {
        try {
          const res = await fetch(`http://localhost/social-api/search.php?q=${encodeURIComponent(searchQuery)}`);
          const data = await res.json();
          if (active) {
            setSearchResults({
              users: data.users || [],
              posts: data.posts || []
            });
            setShowResults(true);
          }
        } catch (error) {
          console.error("Failed to search:", error);
        }
      } else {
        if (active) setSearchResults({ users: [], posts: [] });
      }
    };

    // Small debounce to avoid spamming the API
    const timeoutId = setTimeout(fetchResults, 300);
    return () => {
      active = false;
      clearTimeout(timeoutId);
    };
  }, [searchQuery]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      addRecentSearch(searchQuery.trim());
      setRecentSearches(getRecentSearches());
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setShowResults(false);
      setSearchQuery('');
    }
  };

  const handleUserClick = (username: string) => {
    navigate(`/profile/${username}`);
    setShowResults(false);
    setSearchQuery('');
  };

  const handlePostClick = (post: any) => {
    if (post.author) {
      navigate(`/profile/${post.author.username}`);
      setShowResults(false);
      setSearchQuery('');
    }
  };

  const handleRecentSearchClick = (query: string) => {
    setSearchQuery(query);
    navigate(`/search?q=${encodeURIComponent(query)}`);
    setShowResults(false);
    setSearchQuery('');
  };

  const handleRemoveRecentSearch = (e: React.MouseEvent, query: string) => {
    e.stopPropagation();
    removeRecentSearch(query);
    setRecentSearches(getRecentSearches());
  };

  const handleClearAllRecent = () => {
    clearRecentSearches();
    setRecentSearches([]);
  };

  const handleViewAllResults = () => {
    if (searchQuery.trim()) {
      addRecentSearch(searchQuery.trim());
      setRecentSearches(getRecentSearches());
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setShowResults(false);
      setSearchQuery('');
    }
  };

  const handleFocus = () => {
    if (searchQuery.trim().length > 0) {
      setShowResults(true);
    } else if (recentSearches.length > 0) {
      setShowResults(true);
    }
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 bg-white border-b shadow-sm">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">S</span>
            </div>
            <span className="font-bold text-xl hidden sm:inline">Social</span>
          </Link>

          <form onSubmit={handleSearch} className="flex-1 max-w-md mx-4 relative" ref={searchRef}>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 z-10" />
              <Input
                type="text"
                placeholder="Search users or posts..."
                className="pl-10 pr-4"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={handleFocus}
              />
            </div>

            {showResults && (
              <Card className="absolute top-full mt-2 w-full max-h-96 overflow-y-auto shadow-lg z-50">
                <div className="p-2">
                  {searchQuery.trim().length === 0 && recentSearches.length > 0 && (
                    <div className="mb-2">
                      <div className="flex items-center justify-between px-3 py-2">
                        <div className="text-xs font-semibold text-gray-500 uppercase">
                          Recent Searches
                        </div>
                        <button
                          type="button"
                          onClick={handleClearAllRecent}
                          className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                        >
                          Clear all
                        </button>
                      </div>
                      {recentSearches.map((recentQuery, index) => (
                        <div
                          key={index}
                          onClick={() => handleRecentSearchClick(recentQuery)}
                          className="flex items-center justify-between p-3 hover:bg-gray-100 rounded-lg cursor-pointer transition-colors group"
                        >
                          <div className="flex items-center space-x-3 flex-1">
                            <Clock className="w-4 h-4 text-gray-400" />
                            <span className="text-sm">{recentQuery}</span>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => handleRemoveRecentSearch(e, recentQuery)}
                            className="opacity-0 group-hover:opacity-100 p-1 hover:bg-gray-200 rounded transition-opacity"
                            title="Remove"
                          >
                            <X className="w-4 h-4 text-gray-500" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {searchResults.users.length > 0 && (
                    <div className="mb-2">
                      <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase">
                        Users
                      </div>
                      {searchResults.users.map((searchUser) => (
                        <div
                          key={searchUser.id}
                          onClick={() => handleUserClick(searchUser.username)}
                          className="flex items-center space-x-3 p-3 hover:bg-gray-100 rounded-lg cursor-pointer transition-colors"
                        >
                          <Avatar className="w-10 h-10">
                            <AvatarImage src={searchUser.avatar} alt={searchUser.fullName} />
                            <AvatarFallback>
                              {searchUser.fullName.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-sm truncate">{searchUser.fullName}</p>
                            <p className="text-xs text-gray-500 truncate">@{searchUser.username}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {searchResults.posts.length > 0 && (
                    <div>
                      <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase">
                        Posts
                      </div>
                      {searchResults.posts.map((post) => (
                        <div
                          key={post.id}
                          onClick={() => handlePostClick(post)}
                          className="p-3 hover:bg-gray-100 rounded-lg cursor-pointer transition-colors"
                        >
                          <div className="flex items-center space-x-2 mb-1">
                            {post.author && (
                              <>
                                <Avatar className="w-6 h-6">
                                  <AvatarImage src={post.author.avatar} alt={post.author.fullName} />
                                  <AvatarFallback className="text-xs">
                                    {post.author.fullName.split(' ').map(n => n[0]).join('')}
                                  </AvatarFallback>
                                </Avatar>
                                <span className="text-xs font-medium text-gray-700">
                                  {post.author.fullName}
                                </span>
                              </>
                            )}
                          </div>
                          <p className="text-sm line-clamp-2 text-gray-600">{post.content}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {searchQuery.trim().length > 0 && searchResults.users.length === 0 && searchResults.posts.length === 0 && (
                    <div className="p-4 text-center text-gray-500 text-sm">
                      No results found
                    </div>
                  )}

                  {(searchResults.users.length > 0 || searchResults.posts.length > 0) && (
                    <div className="border-t mt-2 pt-2">
                      <button
                        type="button"
                        onClick={handleViewAllResults}
                        className="w-full p-2 text-sm text-blue-600 hover:bg-blue-50 rounded-lg font-medium transition-colors"
                      >
                        View all results for "{searchQuery}"
                      </button>
                    </div>
                  )}
                </div>
              </Card>
            )}
          </form>

          <div className="flex items-center space-x-2">
            <Button variant={isActive('/') ? 'default' : 'ghost'} size="icon" asChild>
              <Link to="/"><Home className="w-5 h-5" /></Link>
            </Button>
            <Button variant="ghost" size="icon" onClick={onCreatePost}>
              <PlusCircle className="w-5 h-5" />
            </Button>
            <Button variant={isActive(`/profile/${user?.username}`) ? 'default' : 'ghost'} size="icon" asChild>
              <Link to={`/profile/${user?.username}`}><User className="w-5 h-5" /></Link>
            </Button>
            <Button variant="ghost" size="icon" onClick={logout} title="Logout">
              <LogOut className="w-5 h-5" />
            </Button>
            <Link to={`/profile/${user?.username}`}>
              <Avatar className="w-8 h-8 cursor-pointer">
                <AvatarImage src={user?.avatar} alt={user?.fullName} />
                <AvatarFallback>{user?.fullName?.split(' ').map(n => n[0]).join('')}</AvatarFallback>
              </Avatar>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}