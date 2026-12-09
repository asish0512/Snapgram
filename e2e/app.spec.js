const { test, expect } = require('@playwright/test');

// Sign-up is limited to 10 attempts per test run (see auth.routes.js), so share accounts within a test.
const PASSWORD = 'correct-horse';
const photo = (name) => ({
  name,
  mimeType: 'image/png',
  buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64'),
});

// Opens a separate browser session and signs up.
async function signUp(browser, name) {
  const context = await browser.newContext();
  const page = await context.newPage();
  const username = `${name}_${Date.now().toString(36)}`;
  await page.goto('/register');
  await page.getByPlaceholder('Email').fill(`${username}@example.com`);
  await page.getByPlaceholder('Username').fill(username);
  await page.getByPlaceholder('Password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign up' }).click();
  await expect(page.getByText('Welcome to Snapgram')).toBeVisible();
  return { page, username };
}

async function sharePost(page, caption, files = [photo('one.png')]) {
  await page.goto('/create');
  await page.locator('input[type=file]').setInputFiles(files);
  await page.getByLabel('Caption').fill(caption);
  await page.getByRole('button', { name: 'Share' }).click();
  await expect(page.getByText('Your post has been shared')).toBeVisible();
}

test('logging out and back in returns you to the page you wanted', async ({ browser }) => {
  const { page, username } = await signUp(browser, 'auth');
  await page.getByRole('button', { name: 'More' }).click();
  await page.getByRole('menuitem', { name: 'Log out' }).click();
  await expect(page).toHaveURL('/login');

  await page.goto('/accounts/edit');
  await page.getByPlaceholder('Username or email').fill(username);
  await page.getByPlaceholder('Password').fill('wrong-password');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('alert')).toHaveText('Incorrect username/email or password');

  await page.getByPlaceholder('Password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('heading', { name: 'Edit profile' })).toBeVisible();
});

test('sharing, viewing and deleting a post', async ({ browser }) => {
  const { page, username } = await signUp(browser, 'poster');
  await page.goto('/create');
  await page.locator('input[type=file]').setInputFiles({ ...photo('clip.gif'), mimeType: 'image/gif' });
  await expect(page.getByRole('alert')).toHaveText('Only JPEG, PNG and WebP images are supported');

  await sharePost(page, 'Two photos', [photo('one.png'), photo('two.png')]);
  await page.getByRole('link', { name: 'View on your profile' }).click();
  await expect(page.getByRole('main').getByRole('listitem').filter({ hasText: '1 post' }).first()).toBeVisible();

  await page.getByRole('link', { name: 'Two photos' }).click();
  await page.getByRole('button', { name: 'Next photo' }).click();
  await expect(page.getByText('2/2')).toBeVisible();

  page.on('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Delete post' }).click();
  await expect(page).toHaveURL(`/${username}`);
  await expect(page.getByText('Share your first photo')).toBeVisible();
});

test('editing your profile', async ({ browser }) => {
  const { page, username } = await signUp(browser, 'editor');
  await page.goto('/accounts/edit');
  await page.getByLabel('Name').fill('Edie Tor');
  await page.getByLabel('Bio').fill('I edit things');
  await page.locator('input[type=file]').setInputFiles(photo('me.png'));
  await expect(page.getByRole('button', { name: 'Remove' })).toBeVisible();
  await page.getByRole('button', { name: 'Save' }).click();

  await expect(page).toHaveURL(`/${username}`);
  await expect(page.getByText('I edit things').filter({ visible: true })).toBeVisible();
  await expect(page.getByRole('main').getByAltText(`${username}'s profile picture`)).toBeVisible();
});

test('finding, following, liking and commenting reaches the other person', async ({ browser }) => {
  const author = await signUp(browser, 'author');
  const fan = await signUp(browser, 'fan');
  await sharePost(author.page, 'Hello fans');

  await fan.page.getByRole('link', { name: 'Search' }).click();
  await fan.page.getByLabel('Search people').fill(author.username);
  await fan.page.getByRole('button', { name: `Follow ${author.username}`, exact: true }).click();
  await expect(fan.page.getByRole('button', { name: `Unfollow ${author.username}` })).toBeVisible();

  await fan.page.getByRole('link', { name: 'Home', exact: true }).click();
  const post = fan.page.getByRole('article').filter({ hasText: 'Hello fans' });
  await post.getByRole('button', { name: 'Like, 0 likes' }).click();
  await expect(post.getByRole('button', { name: 'Like, 1 like' })).toHaveAttribute('aria-pressed', 'true');
  await post.getByRole('link', { name: '0 comments' }).click();
  await fan.page.getByLabel('Add a comment').fill('Lovely!');
  await fan.page.getByRole('button', { name: 'Post', exact: true }).click();
  await expect(fan.page.getByRole('link', { name: '1 comment' })).toBeVisible();

  await author.page.goto('/');
  await author.page.getByRole('link', { name: '3 unread' }).click();
  const notifications = author.page.getByRole('main').getByRole('listitem');
  await expect(notifications).toHaveText([/commented: Lovely!/, /liked your post/, /started following you/]);
  await expect(author.page.getByText('unread')).toHaveCount(0);
});

test('phones get the bottom menu instead of the sidebar', async ({ browser }) => {
  const { page } = await signUp(browser, 'phone');
  await page.setViewportSize({ width: 390, height: 800 });
  await expect(page.getByRole('complementary')).toBeHidden();
  await page.getByRole('navigation').getByRole('link', { name: 'Search' }).click();
  await expect(page.getByLabel('Search people')).toBeVisible();
});
