import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validationResult } from 'express-validator';
import { registerValidation } from '../src/validators/register.validator.js';

async function validate(data) {
	const req = { body: data };
	for (const chain of registerValidation) {
		await chain.run(req);
	}
	return validationResult(req);
}

describe('Register Validator', () => {
	it('should pass with valid registration data', async () => {
		const result = await validate({
			username: 'validuser1',
			email: 'user@example.com',
			password: 'password123',
			password2: 'password123',
			fullname: 'Nguyen Van A',
			dob: '2000-01-15',
		});

		assert.strictEqual(result.isEmpty(), true);
	});

	it('should fail when fields are missing or empty', async () => {
		const result = await validate({});
		assert.strictEqual(result.isEmpty(), false);

		const messages = result.array().map((err) => err.msg);
		assert.ok(messages.includes('Tên người dùng không được để trống'));
		assert.ok(messages.includes('Email không được để trống'));
		assert.ok(messages.includes('Mật khẩu không được để trống'));
		assert.ok(messages.includes('Vui lòng nhập lại mật khẩu'));
		assert.ok(messages.includes('Họ và tên không được để trống'));
		assert.ok(messages.includes('Ngày sinh không được để trống'));
	});

	it('should fail when username contains invalid characters or is too short/long', async () => {
		const resultShort = await validate({
			username: 'ab',
			email: 'user@example.com',
			password: 'password123',
			password2: 'password123',
			fullname: 'Nguyen Van A',
			dob: '2000-01-15',
		});
		assert.strictEqual(resultShort.isEmpty(), false);
		const shortMsgs = resultShort.array().map((err) => err.msg);
		assert.ok(shortMsgs.includes('Tên người dùng phải từ 3 đến 20 ký tự'));

		const resultSpecial = await validate({
			username: 'user_name!',
			email: 'user@example.com',
			password: 'password123',
			password2: 'password123',
			fullname: 'Nguyen Van A',
			dob: '2000-01-15',
		});
		const specialMsgs = resultSpecial.array().map((err) => err.msg);
		assert.ok(specialMsgs.includes('Tên người dùng chỉ được chứa chữ và số'));
	});

	it('should fail with invalid email format', async () => {
		const result = await validate({
			username: 'validuser',
			email: 'not-an-email',
			password: 'password123',
			password2: 'password123',
			fullname: 'Nguyen Van A',
			dob: '2000-01-15',
		});
		const messages = result.array().map((err) => err.msg);
		assert.ok(messages.includes('Email không hợp lệ'));
	});

	it('should fail when password is less than 6 chars or lacks a number', async () => {
		const resultShort = await validate({
			username: 'validuser',
			email: 'user@example.com',
			password: 'pass1',
			password2: 'pass1',
			fullname: 'Nguyen Van A',
			dob: '2000-01-15',
		});
		const shortMsgs = resultShort.array().map((err) => err.msg);
		assert.ok(shortMsgs.includes('Mật khẩu phải có ít nhất 6 ký tự'));

		const resultNoDigit = await validate({
			username: 'validuser',
			email: 'user@example.com',
			password: 'passwordnoletter',
			password2: 'passwordnoletter',
			fullname: 'Nguyen Van A',
			dob: '2000-01-15',
		});
		const noDigitMsgs = resultNoDigit.array().map((err) => err.msg);
		assert.ok(noDigitMsgs.includes('Mật khẩu phải chứa ít nhất một chữ số'));
	});

	it('should fail when password2 does not match password', async () => {
		const result = await validate({
			username: 'validuser',
			email: 'user@example.com',
			password: 'password123',
			password2: 'mismatch456',
			fullname: 'Nguyen Van A',
			dob: '2000-01-15',
		});
		const messages = result.array().map((err) => err.msg);
		assert.ok(messages.includes('Mật khẩu xác nhận không khớp'));
	});

	it('should fail when dob is not ISO8601 formatted', async () => {
		const result = await validate({
			username: 'validuser',
			email: 'user@example.com',
			password: 'password123',
			password2: 'password123',
			fullname: 'Nguyen Van A',
			dob: 'invalid-date',
		});
		const messages = result.array().map((err) => err.msg);
		assert.ok(messages.includes('Ngày sinh không hợp lệ'));
	});
});
