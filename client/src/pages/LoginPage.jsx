import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';
import { getApiError } from '../api/client.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import AuthLayout from '../components/AuthLayout.jsx';
import FormField from '../components/FormField.jsx';
import SubmitButton from '../components/SubmitButton.jsx';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  useDocumentTitle('Log in');
  const location = useLocation();
  const [form, setForm] = useState({ identifier: '', password: '' });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(form.identifier, form.password);
      navigate(location.state?.from?.pathname ?? '/', { replace: true });
    } catch (err) {
      setError(getApiError(err).message);
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      subtitle="Log in to see photos from your friends."
      footer={<>Don&apos;t have an account? <Link to="/register" className="font-semibold text-sky-600">Sign up</Link></>}
    >
      <form onSubmit={handleSubmit} className="space-y-3">
        <FormField label="Username or email" name="identifier" autoComplete="username"
          value={form.identifier} onChange={update} autoFocus />
        <FormField label="Password" name="password" type="password" autoComplete="current-password"
          value={form.password} onChange={update} />
        <SubmitButton loading={submitting} disabled={!form.identifier || !form.password}>Log in</SubmitButton>
        {error && <p role="alert" className="text-center text-sm text-red-600">{error}</p>}
      </form>
    </AuthLayout>
  );
}
