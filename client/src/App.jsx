import { Routes, Route } from 'react-router';
import { AuthProvider } from './context/AuthContext.jsx';
import { ProtectedRoute, GuestRoute } from './components/RouteGuards.jsx';
import AppLayout from './components/layout/AppLayout.jsx';
import HomePage from './pages/HomePage.jsx';
import SearchPage from './pages/SearchPage.jsx';
import CreatePostPage from './pages/CreatePostPage.jsx';
import NotificationsPage from './pages/NotificationsPage.jsx';
import PostPage from './pages/PostPage.jsx';
import FollowListPage from './pages/FollowListPage.jsx';
import EditProfilePage from './pages/EditProfilePage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/create" element={<CreatePostPage />} />
            <Route path="/accounts/edit" element={<EditProfilePage />} />
            <Route path="/p/:postId" element={<PostPage />} />
            {/* Profiles live at /<username>. Fixed paths above win over this one,
                and those words are reserved so nobody can register them as usernames. */}
            <Route path="/:username" element={<ProfilePage />} />
            <Route path="/:username/followers" element={<FollowListPage list="followers" />} />
            <Route path="/:username/following" element={<FollowListPage list="following" />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Route>
      </Routes>
    </AuthProvider>
  );
}
