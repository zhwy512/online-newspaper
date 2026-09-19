import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validationResult } from 'express-validator';
import { updateProfileValidation } from '../src/validators/profile.validator.js';

async function validate(data) {
	const req = { body: data };
	for (const chain of updateProfileValidation) {
		await chain.run(req);
	}
	return validationResult(req);
}

describe('Profile Validator', () => {
	it('should pass with valid profile data without password change', async () => {
		const result = await validate({
			username: 'johndoe',
			email: 'john@example.com',
			full_name: 'John Doe',
			dob: '1995-05-20',
		});

		assert.strictEqual(result.isEmpty(), true);
	});

	it('should pass with valid profile data with password change', async () => {
		const result = await validate({
			username: 'johndoe',
			email: 'john@example.com',
			full_name: 'John Doe',
			dob: '1995-05-20',
			old_password: 'currentPassword123',
			password: 'newPassword123',
			confirm_password: 'newPassword123',
		});

		assert.strictEqual(result.isEmpty(), true);
	});

	it('should fail when required profile fields are missing', async () => {
		const result = await validate({});
		assert.strictEqual(result.isEmpty(), false);

		const messages = result.array().map((err) => err.msg);
		assert.ok(messages.includes('Username is required'));
		assert.ok(messages.includes('Email is required'));
		assert.ok(messages.includes('Full name is required'));
		assert.ok(messages.includes('Date of birth is required'));
	});

	it('should fail when username length is invalid', async () => {
		const result = await validate({
			username: 'ab',
			email: 'john@example.com',
			full_name: 'John Doe',
			dob: '1995-05-20',
		});
		const messages = result.array().map((err) => err.msg);
		assert.ok(messages.includes('Username must be between 3 and 20 characters'));
	});

	it('should fail when changing password without providing old_password', async () => {
		const result = await validate({
			username: 'johndoe',
			email: 'john@example.com',
			full_name: 'John Doe',
			dob: '1995-05-20',
			password: 'newPassword123',
			confirm_password: 'newPassword123',
		});
		const messages = result.array().map((err) => err.msg);
		assert.ok(messages.includes('Current password is required when changing password'));
	});

	it('should fail when new password is too short', async () => {
		const result = await validate({
			username: 'johndoe',
			email: 'john@example.com',
			full_name: 'John Doe',
			dob: '1995-05-20',
			old_password: 'oldpass123',
			password: 'short',
			confirm_password: 'short',
		});
		const messages = result.array().map((err) => err.msg);
		assert.ok(messages.includes('New password must be at least 6 characters'));
	});

	it('should fail when confirm_password does not match new password', async () => {
		const result = await validate({
			username: 'johndoe',
			email: 'john@example.com',
			full_name: 'John Doe',
			dob: '1995-05-20',
			old_password: 'oldpass123',
			password: 'newPassword123',
			confirm_password: 'mismatchedPassword',
		});
		const messages = result.array().map((err) => err.msg);
		assert.ok(messages.includes("New passwords don't match"));
	});
});
