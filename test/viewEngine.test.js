import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'path';
import configViewEngine from '../src/config/viewEngine.js';

describe('ViewEngine Configuration', () => {
	it('should configure views path, view engine, and layout on app', () => {
		const settings = {};
		const middlewares = [];

		const mockApp = {
			set: (key, value) => {
				settings[key] = value;
			},
			use: (fn) => {
				middlewares.push(fn);
			},
		};

		configViewEngine(mockApp);

		assert.strictEqual(settings['views'], join('./src', 'views'));
		assert.strictEqual(settings['view engine'], 'ejs');
		assert.strictEqual(settings['layout'], 'layouts/reader.main.ejs');
		assert.strictEqual(middlewares.length, 2);
	});
});
