import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';
import { getApiError } from '../api/client.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import AuthLayout from '../components/AuthLayout.jsx';
import FormField from '../components/FormField.jsx';
import SubmitButton from '../components/SubmitButton.jsx';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  useDocumentTitle('Sign up');
  const [form, setForm] = useState({ email: '', fullName: '', username: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const update = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setFieldErrors({ ...fieldErrors, [e.target.name]: undefined }); // clear error as the user fixes it
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await register(form);
      navigate('/', { replace: true });
    } catch (err) {
      const { message, fields } = getApiError(err);
      setFieldErrors(fields);
      if (!Object.keys(fields).length) setError(message);
      setSubmitting(false);
    }
  }

  const fieldError = (name) => fieldErrors[name]?.[0];

  return (
    <AuthLayout
      subtitle="Sign up to share photos with your friends."
      footer={<>Have an account? <Link to="/login" className="font-semibold text-sky-600">Log in</Link></>}
    >
      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        <FormField label="Email" name="email" type="email" autoComplete="email"
          value={form.email} onChange={update} error={fieldError('email')} autoFocus />
        <FormField label="Full name (optional)" name="fullName" autoComplete="name"
          value={form.fullName} onChange={update} error={fieldError('fullName')} />
        <FormField label="Username" name="username" autoComplete="username"
          value={form.username} onChange={update} error={fieldError('username')} />
        <FormField label="Password (8+ characters)" name="password" type="password" autoComplete="new-password"
          value={form.password} onChange={update} error={fieldError('password')} />
        <SubmitButton loading={submitting} disabled={!form.email || !form.username || !form.password}>
          Sign up
        </SubmitButton>
        {error && <p role="alert" className="text-center text-sm text-red-600">{error}</p>}
      </form>
    </AuthLayout>
  );
}
