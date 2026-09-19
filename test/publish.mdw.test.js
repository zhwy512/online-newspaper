import { describe, it, mock, afterEach, after } from 'node:test';
import assert from 'node:assert/strict';
import db from '../src/config/db.js';
import articleService from '../src/services/article.service.js';
import { publish } from '../src/middlewares/publish.js';

describe('Publish Middleware', () => {
	afterEach(() => {
		mock.restoreAll();
	});

	after(async () => {
		await db.destroy();
	});

	it('should publish archived articles whose publish date has passed', async () => {
		const pastDate = new Date(Date.now() - 1000 * 60 * 60).toISOString(); // 1 hour ago
		const updatedArticleIds = [];

		mock.method(articleService, 'findByStatus', async (status) => {
			assert.strictEqual(status, 'archived');
			return [
				{ article_id: 101, published_date: pastDate },
				{ article_id: 102, published_date: pastDate },
			];
		});

		mock.method(articleService, 'updateArticleStatus', async (id, status) => {
			updatedArticleIds.push({ id, status });
			return 1;
		});

		let nextCalled = false;
		const req = {};
		const res = {};
		const next = () => {
			nextCalled = true;
		};

		await publish(req, res, next);

		assert.strictEqual(nextCalled, true);
		assert.strictEqual(updatedArticleIds.length, 2);
		assert.deepStrictEqual(updatedArticleIds, [
			{ id: 101, status: 'published' },
			{ id: 102, status: 'published' },
		]);
	});

	it('should not publish articles whose publish date is in the future', async () => {
		const futureDate = new Date(Date.now() + 1000 * 60 * 60).toISOString(); // 1 hour in future
		const updatedArticleIds = [];

		mock.method(articleService, 'findByStatus', async () => {
			return [{ article_id: 201, published_date: futureDate }];
		});

		mock.method(articleService, 'updateArticleStatus', async (id, status) => {
			updatedArticleIds.push({ id, status });
			return 1;
		});

		let nextCalled = false;
		const req = {};
		const res = {};
		const next = () => {
			nextCalled = true;
		};

		await publish(req, res, next);

		assert.strictEqual(nextCalled, true);
		assert.strictEqual(updatedArticleIds.length, 0);
	});

	it('should handle errors and respond with status 500', async () => {
		mock.method(console, 'error', () => {});
		mock.method(articleService, 'findByStatus', async () => {
			throw new Error('Database query failure');
		});

		let statusCode = null;
		let sentMessage = null;
		let nextCalled = false;

		const req = {};
		const res = {
			status: (code) => {
				statusCode = code;
				return {
					send: (msg) => {
						sentMessage = msg;
					},
				};
			},
		};
		const next = () => {
			nextCalled = true;
		};

		await publish(req, res, next);

		assert.strictEqual(statusCode, 500);
		assert.strictEqual(sentMessage, 'Internal Server Error');
		assert.strictEqual(nextCalled, false);
	});
});
