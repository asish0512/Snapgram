import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import healthRoutes from './modules/health/health.routes.js';
import authRoutes from './modules/auth/auth.routes.js';
import usersRoutes from './modules/users/users.routes.js';
import feedRoutes from './modules/feed/feed.routes.js';
import postsRoutes from './modules/posts/posts.routes.js';
import searchRoutes from './modules/search/search.routes.js';
import notificationsRoutes from './modules/notifications/notifications.routes.js';
import { registerNotificationSubscribers } from './modules/notifications/notifications.subscribers.js';
import { UPLOADS_DIR } from './modules/media/media.service.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

export const app = express();

app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
if (env.NODE_ENV !== 'test') app.use(morgan(env.NODE_ENV === 'development' ? 'dev' : 'combined'));

// Each module owns its routes; mount new modules here as we build them.
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/posts', postsRoutes);
app.use('/api/feed', feedRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/notifications', notificationsRoutes);

registerNotificationSubscribers();

// Filenames are unique and never reused, so browsers can cache them for good.
app.use('/uploads', express.static(UPLOADS_DIR, { immutable: true, maxAge: '1y', index: false }));

app.use(notFound);
app.use(errorHandler);
