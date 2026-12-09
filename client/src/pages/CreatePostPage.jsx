import { useRef, useState } from 'react';
import { Link } from 'react-router';
import { CircleCheck, ImagePlus, Plus, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { getApiError } from '../api/client.js';
import { postsApi } from '../api/posts.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { ACCEPTED_TYPES, MAX_IMAGES, useImagePicker } from '../hooks/useImagePicker.js';
import Avatar from '../components/Avatar.jsx';
import ImageCarousel from '../components/ImageCarousel.jsx';
import SubmitButton from '../components/SubmitButton.jsx';

const MAX_CAPTION = 2200;

export default function CreatePostPage() {
  useDocumentTitle('Create');
  const { user } = useAuth();
  const { images, error: pickerError, add, remove, clear } = useImagePicker();
  const fileInput = useRef(null);
  const [index, setIndex] = useState(0);
  const [caption, setCaption] = useState('');
  const [dragging, setDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [sharedPost, setSharedPost] = useState(null);

  const error = pickerError ?? submitError;

  function addFiles(files) {
    setSubmitError(null);
    add(files);
  }

  function removeImage(id) {
    const removed = images.findIndex((image) => image.id === id);
    // Keep the same photo showing, or the new last one if the last was removed.
    setIndex(Math.max(0, removed < index ? index - 1 : Math.min(index, images.length - 2)));
    remove(id);
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragging(false);
    if (!submitting) addFiles(e.dataTransfer.files);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError(null);
    setSubmitting(true);
    try {
      const post = await postsApi.create({ files: images.map((image) => image.file), caption });
      clear();
      setCaption('');
      setIndex(0);
      setSharedPost(post);
    } catch (err) {
      const { message, fields } = getApiError(err);
      setSubmitError(fields.caption?.[0] ?? message);
    } finally {
      setSubmitting(false);
    }
  }

  if (sharedPost) {
    return <SharedPost post={sharedPost} onCreateAnother={() => setSharedPost(null)} />;
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8"
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget) && setDragging(false)}
      onDrop={handleDrop}>
      <h1 className="mb-6 text-xl font-semibold">Create a post</h1>
      <input ref={fileInput} type="file" accept={ACCEPTED_TYPES.join(',')} multiple hidden
        onChange={(e) => {
          addFiles(e.target.files);
          e.target.value = ''; // so picking the same file again still fires onChange
        }} />

      {images.length === 0 ? (
        <>
          <button type="button" onClick={() => fileInput.current.click()}
            className={`flex w-full flex-col items-center gap-3 rounded-xl border-2 border-dashed px-6 py-24 transition
              ${dragging ? 'border-sky-500 bg-sky-50' : 'border-neutral-300 hover:bg-neutral-50'}`}>
            <ImagePlus className="size-12" strokeWidth={1.25} />
            <span className="text-lg">Drag photos here, or click to choose</span>
            <span className="text-sm text-neutral-500">Up to {MAX_IMAGES} photos, 10 MB each</span>
          </button>
          {error && <p role="alert" className="mt-4 text-center text-sm text-red-600">{error}</p>}
        </>
      ) : (
        <form onSubmit={handleSubmit} className="grid gap-6 md:grid-cols-[3fr_2fr]">
          <fieldset disabled={submitting} className="min-w-0">
            <legend className="sr-only">Photos</legend>
            <ImageCarousel images={images} index={index} onIndexChange={setIndex} alt="Selected photo" />
            <div className="mt-3 flex flex-wrap gap-2">
              {images.map((image, i) => (
                <div key={image.id} className="relative">
                  <button type="button" onClick={() => setIndex(i)} aria-label={`Show photo ${i + 1}`} aria-current={i === index}
                    className={`block size-16 overflow-hidden rounded-lg ${i === index ? 'ring-2 ring-sky-500 ring-offset-1' : ''}`}>
                    <img src={image.url} alt="" className="size-full object-cover" />
                  </button>
                  <button type="button" onClick={() => removeImage(image.id)} aria-label={`Remove photo ${i + 1}`}
                    className="absolute -right-1.5 -top-1.5 rounded-full bg-neutral-900 p-1 text-white">
                    <X className="size-3" />
                  </button>
                </div>
              ))}
              {images.length < MAX_IMAGES && (
                <button type="button" onClick={() => fileInput.current.click()} aria-label="Add more photos"
                  className={`grid size-16 place-items-center rounded-lg border-2 border-dashed
                    ${dragging ? 'border-sky-500 bg-sky-50' : 'border-neutral-300 hover:bg-neutral-50'}`}>
                  <Plus className="size-5" />
                </button>
              )}
            </div>
          </fieldset>

          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Avatar user={user} size="sm" />
              <span className="text-sm font-semibold">{user.username}</span>
            </div>
            <div>
              <textarea aria-label="Caption" placeholder="Write a caption..." rows={8} maxLength={MAX_CAPTION}
                value={caption} onChange={(e) => setCaption(e.target.value)} disabled={submitting}
                className="w-full resize-none rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-sm outline-none transition focus:border-neutral-400 focus:bg-white" />
              <p className="text-right text-xs text-neutral-500">
                {caption.length.toLocaleString()}/{MAX_CAPTION.toLocaleString()}
              </p>
            </div>
            <SubmitButton loading={submitting}>Share</SubmitButton>
            {error && <p role="alert" className="text-center text-sm text-red-600">{error}</p>}
          </div>
        </form>
      )}
    </div>
  );
}

// Confirmation shown after sharing, using the stored images the server sent back.
function SharedPost({ post, onCreateAnother }) {
  const [index, setIndex] = useState(0);
  return (
    <div className="mx-auto max-w-md px-4 py-8">
      <h1 role="status" className="mb-6 flex items-center justify-center gap-2 text-xl font-semibold">
        <CircleCheck className="size-6 text-green-600" /> Your post has been shared
      </h1>
      <ImageCarousel images={post.media} index={index} onIndexChange={setIndex} alt="Shared photo" />
      {post.caption && (
        <p className="mt-4 whitespace-pre-wrap break-words text-sm">
          <span className="font-semibold">{post.author.username}</span> {post.caption}
        </p>
      )}
      <Link to={`/${post.author.username}`}
        className="mt-6 block w-full rounded-lg bg-sky-500 py-2.5 text-center text-sm font-semibold text-white hover:bg-sky-600">
        View on your profile
      </Link>
      <button type="button" onClick={onCreateAnother}
        className="mt-3 w-full rounded-lg bg-neutral-100 py-2.5 text-sm font-semibold hover:bg-neutral-200">
        Create another post
      </button>
    </div>
  );
}
