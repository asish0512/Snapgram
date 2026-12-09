import { useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';
import { getApiError } from '../api/client.js';
import { usersApi } from '../api/users.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { ACCEPTED_TYPES, getFileError } from '../hooks/useImagePicker.js';
import Avatar from '../components/Avatar.jsx';
import SubmitButton from '../components/SubmitButton.jsx';

const MAX_NAME = 60;
const MAX_BIO = 150;
const inputClass = `mt-1 w-full rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-sm outline-none
  transition focus:border-neutral-400 focus:bg-white`;

export default function EditProfilePage() {
  useDocumentTitle('Edit profile');
  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <h1 className="mb-6 text-xl font-semibold">Edit profile</h1>
      <AvatarEditor />
      <DetailsForm />
    </div>
  );
}

// Photo changes save straight away, separately from the form below.
function AvatarEditor() {
  const { user, setUser } = useAuth();
  const fileInput = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  async function save(request) {
    setError(null);
    setBusy(true);
    try {
      setUser(await request());
    } catch (err) {
      setError(getApiError(err).message);
    } finally {
      setBusy(false);
    }
  }

  function handleFile(e) {
    const file = e.target.files[0];
    e.target.value = ''; // so picking the same file again still fires onChange
    if (!file) return;
    const fileError = getFileError(file);
    if (fileError) setError(fileError);
    else save(() => usersApi.setAvatar(file));
  }

  return (
    <section aria-label="Profile photo" className="mb-8 rounded-xl bg-neutral-100 p-4">
      <div className="flex items-center gap-4">
        <Avatar user={user} size="md" />
        <p className="min-w-0 flex-1 truncate font-semibold">{user.username}</p>
        {user.avatarUrl && (
          <button type="button" disabled={busy} onClick={() => save(usersApi.removeAvatar)}
            className="text-sm font-semibold text-red-600 disabled:opacity-50">
            Remove
          </button>
        )}
        <button type="button" disabled={busy} onClick={() => fileInput.current.click()}
          className="rounded-lg bg-sky-500 px-4 py-1.5 text-sm font-semibold text-white hover:bg-sky-600 disabled:opacity-50">
          {busy ? 'Saving...' : 'Change photo'}
        </button>
        <input ref={fileInput} type="file" accept={ACCEPTED_TYPES.join(',')} hidden onChange={handleFile} />
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
    </section>
  );
}

function DetailsForm() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: user.fullName ?? '', bio: user.bio ?? '' });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      setUser(await usersApi.updateMe(form));
      navigate(`/${user.username}`);
    } catch (err) {
      const { message, fields } = getApiError(err);
      setError(fields.fullName?.[0] ?? fields.bio?.[0] ?? message);
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <label className="block text-sm font-semibold">
        Name
        <input name="fullName" autoComplete="name" maxLength={MAX_NAME} value={form.fullName} onChange={update}
          className={`${inputClass} font-normal`} />
      </label>
      <div>
        <label className="block text-sm font-semibold">
          Bio
          <textarea name="bio" rows={3} maxLength={MAX_BIO} value={form.bio} onChange={update}
            className={`${inputClass} resize-none font-normal`} />
        </label>
        <p className="text-right text-xs text-neutral-500">{form.bio.length}/{MAX_BIO}</p>
      </div>
      <SubmitButton loading={submitting}>Save</SubmitButton>
      {error && <p role="alert" className="text-center text-sm text-red-600">{error}</p>}
    </form>
  );
}
