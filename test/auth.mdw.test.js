import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { isAuth, isEditor, isWriter, isAdmin } from '../src/middlewares/auth.mdw.js';

describe('Auth Middleware', () => {
	describe('isAuth', () => {
		it('should redirect to /login when user is not authenticated', () => {
			let redirectedUrl = null;
			let nextCalled = false;

			const req = { session: {} };
			const res = {
				redirect: (url) => {
					redirectedUrl = url;
				},
			};
			const next = () => {
				nextCalled = true;
			};

			isAuth(req, res, next);

			assert.strictEqual(redirectedUrl, '/login');
			assert.strictEqual(nextCalled, false);
		});

		it('should call next() when user is authenticated', () => {
			let redirected = false;
			let nextCalled = false;

			const req = { session: { user: { user_id: 1, username: 'testuser' } } };
			const res = {
				redirect: () => {
					redirected = true;
				},
			};
			const next = () => {
				nextCalled = true;
			};

			isAuth(req, res, next);

			assert.strictEqual(nextCalled, true);
			assert.strictEqual(redirected, false);
		});
	});

	describe('isEditor', () => {
		it('should respond with 403 and redirect to /404 if user is not an editor', () => {
			let statusCode = null;
			let redirectedUrl = null;
			let nextCalled = false;

			const req = { session: { user: { user_role: 'reader' } } };
			const res = {
				status: (code) => {
					statusCode = code;
					return {
						redirect: (url) => {
							redirectedUrl = url;
						},
					};
				},
			};
			const next = () => {
				nextCalled = true;
			};

			isEditor(req, res, next);

			assert.strictEqual(statusCode, 403);
			assert.strictEqual(redirectedUrl, '/404');
			assert.strictEqual(nextCalled, false);
		});

		it('should call next() when user has role editor', () => {
			let nextCalled = false;
			const req = { session: { user: { user_role: 'editor' } } };
			const res = {};
			const next = () => {
				nextCalled = true;
			};

			isEditor(req, res, next);

			assert.strictEqual(nextCalled, true);
		});
	});

	describe('isWriter', () => {
		it('should respond with 403 and redirect to /404 if user is not a writer', () => {
			let statusCode = null;
			let redirectedUrl = null;
			let nextCalled = false;

			const req = { session: { user: { user_role: 'reader' } } };
			const res = {
				status: (code) => {
					statusCode = code;
					return {
						redirect: (url) => {
							redirectedUrl = url;
						},
					};
				},
			};
			const next = () => {
				nextCalled = true;
			};

			isWriter(req, res, next);

			assert.strictEqual(statusCode, 403);
			assert.strictEqual(redirectedUrl, '/404');
			assert.strictEqual(nextCalled, false);
		});

		it('should call next() when user has role writer', () => {
			let nextCalled = false;
			const req = { session: { user: { user_role: 'writer' } } };
			const res = {};
			const next = () => {
				nextCalled = true;
			};

			isWriter(req, res, next);

			assert.strictEqual(nextCalled, true);
		});
	});

	describe('isAdmin', () => {
		it('should respond with 403 and redirect to /404 if user is not an admin', () => {
			let statusCode = null;
			let redirectedUrl = null;
			let nextCalled = false;

			const req = { session: { user: { user_role: 'reader' } } };
			const res = {
				status: (code) => {
					statusCode = code;
					return {
						redirect: (url) => {
							redirectedUrl = url;
						},
					};
				},
			};
			const next = () => {
				nextCalled = true;
			};

			isAdmin(req, res, next);

			assert.strictEqual(statusCode, 403);
			assert.strictEqual(redirectedUrl, '/404');
			assert.strictEqual(nextCalled, false);
		});

		it('should call next() when user has role admin', () => {
			let nextCalled = false;
			const req = { session: { user: { user_role: 'admin' } } };
			const res = {};
			const next = () => {
				nextCalled = true;
			};

			isAdmin(req, res, next);

			assert.strictEqual(nextCalled, true);
		});
	});
});
