import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { setUser } from '../src/middlewares/user.mdw.js';

describe('User Middleware', () => {
	it('should attach user to res.locals when session contains user', () => {
		const mockUser = { user_id: 1, username: 'johndoe', user_role: 'reader' };
		const req = { session: { user: mockUser } };
		const res = { locals: {} };
		let nextCalled = false;
		const next = () => {
			nextCalled = true;
		};

		setUser(req, res, next);

		assert.strictEqual(res.locals.user, mockUser);
		assert.strictEqual(nextCalled, true);
	});

	it('should set res.locals.user to null when session user does not exist', () => {
		const req = { session: {} };
		const res = { locals: {} };
		let nextCalled = false;
		const next = () => {
			nextCalled = true;
		};

		setUser(req, res, next);

		assert.strictEqual(res.locals.user, null);
		assert.strictEqual(nextCalled, true);
	});

	it('should set res.locals.user to null when session is undefined', () => {
		const req = {};
		const res = { locals: {} };
		let nextCalled = false;
		const next = () => {
			nextCalled = true;
		};

		setUser(req, res, next);

		assert.strictEqual(res.locals.user, null);
		assert.strictEqual(nextCalled, true);
	});
});
