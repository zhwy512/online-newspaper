import { describe, it, mock, beforeEach, afterEach, after } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcrypt';
import db from '../src/config/db.js';
import userService from '../src/services/user.service.js';
import defaultController from '../src/controllers/default.controller.js';

describe('Default Controller', () => {
	beforeEach(() => {
		mock.method(userService, 'findByEmail', async () => null);
		mock.method(userService, 'findUserByUsername', async () => null);
	});

	afterEach(() => {
		mock.restoreAll();
	});

	after(async () => {
		await db.destroy();
	});

	describe('getLogin', () => {
		it('should render login view with correct layout', async () => {
			let renderedView = null;
			let renderOptions = null;

			const req = {};
			const res = {
				render: (view, options) => {
					renderedView = view;
					renderOptions = options;
				},
			};

			await defaultController.getLogin(req, res);

			assert.strictEqual(renderedView, 'vwLogin/login');
			assert.deepStrictEqual(renderOptions, { layout: 'layouts/login.main.ejs' });
		});
	});

	describe('getRegister', () => {
		it('should render register view with correct layout', async () => {
			let renderedView = null;
			let renderOptions = null;

			const req = {};
			const res = {
				render: (view, options) => {
					renderedView = view;
					renderOptions = options;
				},
			};

			await defaultController.getRegister(req, res);

			assert.strictEqual(renderedView, 'vwLogin/register');
			assert.deepStrictEqual(renderOptions, { layout: 'layouts/login.main.ejs' });
		});
	});

	describe('postLogin', () => {
		it('should return 400 if user is not found', async () => {
			let statusCode = null;
			let renderedView = null;
			let renderOptions = null;

			const req = {
				body: { email: 'nonexistent@example.com', password: 'password123' },
				session: {},
			};
			const res = {
				status: (code) => {
					statusCode = code;
					return {
						render: (view, options) => {
							renderedView = view;
							renderOptions = options;
						},
					};
				},
			};

			await defaultController.postLogin(req, res);

			assert.strictEqual(statusCode, 400);
			assert.strictEqual(renderedView, 'vwLogin/login');
			assert.deepStrictEqual(renderOptions.errors, [{ msg: 'Email/Username không tồn tại' }]);
		});

		it('should return 400 if password does not match', async () => {
			const hashedPassword = await bcrypt.hash('correctPassword', 10);
			mock.method(userService, 'findByEmail', async () => ({
				user_id: 1,
				email: 'user@example.com',
				password: hashedPassword,
				user_role: 'reader',
			}));

			let statusCode = null;
			let renderedView = null;
			let renderOptions = null;

			const req = {
				body: { email: 'user@example.com', password: 'wrongPassword' },
				session: {},
			};
			const res = {
				status: (code) => {
					statusCode = code;
					return {
						render: (view, options) => {
							renderedView = view;
							renderOptions = options;
						},
					};
				},
			};

			await defaultController.postLogin(req, res);

			assert.strictEqual(statusCode, 400);
			assert.strictEqual(renderedView, 'vwLogin/login');
			assert.deepStrictEqual(renderOptions.errors, [{ msg: 'Mật khẩu không đúng' }]);
		});

		it('should set session and redirect reader to /homepage upon successful login', async () => {
			const hashedPassword = await bcrypt.hash('secret123', 10);
			const mockUser = {
				user_id: 1,
				username: 'reader1',
				email: 'reader@example.com',
				password: hashedPassword,
				user_role: 'reader',
			};

			mock.method(userService, 'findByEmail', async () => mockUser);

			let redirectedUrl = null;
			const req = {
				body: { email: 'reader@example.com', password: 'secret123' },
				session: {},
			};
			const res = {
				status: () => res,
				redirect: (url) => {
					redirectedUrl = url;
				},
			};

			await defaultController.postLogin(req, res);

			assert.strictEqual(redirectedUrl, '/homepage');
			assert.deepStrictEqual(req.session.user, mockUser);
		});

		it('should redirect writer to /writer', async () => {
			const hashedPassword = await bcrypt.hash('secret123', 10);
			const mockUser = {
				user_id: 2,
				username: 'writer1',
				email: 'writer@example.com',
				password: hashedPassword,
				user_role: 'writer',
			};

			mock.method(userService, 'findByEmail', async () => mockUser);

			let redirectedUrl = null;
			const req = {
				body: { email: 'writer@example.com', password: 'secret123' },
				session: {},
			};
			const res = {
				status: () => res,
				redirect: (url) => {
					redirectedUrl = url;
				},
			};

			await defaultController.postLogin(req, res);

			assert.strictEqual(redirectedUrl, '/writer');
			assert.deepStrictEqual(req.session.user, mockUser);
		});

		it('should redirect editor to /editor/home', async () => {
			const hashedPassword = await bcrypt.hash('secret123', 10);
			const mockUser = {
				user_id: 3,
				username: 'editor1',
				email: 'editor@example.com',
				password: hashedPassword,
				user_role: 'editor',
			};

			mock.method(userService, 'findByEmail', async () => mockUser);

			let redirectedUrl = null;
			const req = {
				body: { email: 'editor@example.com', password: 'secret123' },
				session: {},
			};
			const res = {
				status: () => res,
				redirect: (url) => {
					redirectedUrl = url;
				},
			};

			await defaultController.postLogin(req, res);

			assert.strictEqual(redirectedUrl, '/editor/home');
			assert.deepStrictEqual(req.session.user, mockUser);
		});

		it('should redirect admin to /admin', async () => {
			const hashedPassword = await bcrypt.hash('secret123', 10);
			const mockUser = {
				user_id: 4,
				username: 'admin1',
				email: 'admin@example.com',
				password: hashedPassword,
				user_role: 'admin',
			};

			mock.method(userService, 'findByEmail', async () => mockUser);

			let redirectedUrl = null;
			const req = {
				body: { email: 'admin@example.com', password: 'secret123' },
				session: {},
			};
			const res = {
				status: () => res,
				redirect: (url) => {
					redirectedUrl = url;
				},
			};

			await defaultController.postLogin(req, res);

			assert.strictEqual(redirectedUrl, '/admin');
			assert.deepStrictEqual(req.session.user, mockUser);
		});

		it('should redirect to /500 with status 500 when an error occurs during login', async () => {
			mock.method(console, 'error', () => {});
			mock.method(userService, 'findByEmail', async () => {
				throw new Error('Database failure');
			});

			let statusCode = null;
			let redirectedUrl = null;

			const req = {
				body: { email: 'user@example.com', password: 'password123' },
				session: {},
			};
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

			await defaultController.postLogin(req, res);

			assert.strictEqual(statusCode, 500);
			assert.strictEqual(redirectedUrl, '/500');
		});
	});

	describe('getLogout', () => {
		it('should destroy session and redirect to /login', async () => {
			let redirectedUrl = null;
			let sessionDestroyed = false;

			const req = {
				session: {
					destroy: (callback) => {
						sessionDestroyed = true;
						callback(null);
					},
				},
			};
			const res = {
				locals: { user: { user_id: 1 } },
				redirect: (url) => {
					redirectedUrl = url;
				},
			};

			await defaultController.getLogout(req, res);

			assert.strictEqual(sessionDestroyed, true);
			assert.strictEqual(res.locals.user, null);
			assert.strictEqual(redirectedUrl, '/login');
		});
	});
});
