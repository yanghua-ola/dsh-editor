import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isEditablePath, setExtraEditableExtensions } from './address.js';
import { normalizeExtensionInput, normalizeSettings, parseExtensionList, buildSettingsWritePayload } from './settings.js';

test('extra extensions extend the allowlist and can be cleared', () => {
  assert.equal(isEditablePath('infra/terraform.tfvars'), false);
  setExtraEditableExtensions(['tf', 'tfvars']);
  assert.equal(isEditablePath('infra/terraform.tfvars'), true);
  assert.equal(isEditablePath('infra/MAIN.TF'), true);
  assert.equal(isEditablePath('img.png'), false);
  assert.equal(isEditablePath('notes.md'), true);
  setExtraEditableExtensions(undefined);
  assert.equal(isEditablePath('infra/terraform.tfvars'), false);
});

test('normalizeExtensionInput canonicalizes free-form input', () => {
  assert.deepEqual(normalizeExtensionInput(' .tf, *.TFVARS hcl,,tf '), { value: 'tf tfvars hcl' });
  assert.deepEqual(normalizeExtensionInput(''), { value: '' });
  assert.deepEqual(normalizeExtensionInput('tf, a/b, x y'), { invalid: ['a/b'] });
});

test('parseExtensionList validates the stored string', () => {
  assert.deepEqual(parseExtensionList('tf tfvars'), ['tf', 'tfvars']);
  assert.deepEqual(parseExtensionList(''), []);
  assert.equal(parseExtensionList('TF'), undefined);
  assert.equal(parseExtensionList(['tf']), undefined);
  assert.equal(parseExtensionList('x'.repeat(4001)), undefined);
});

test('extraEditableExtensions round-trips through the settings model', () => {
  assert.equal(normalizeSettings({}).extraEditableExtensions, '');
  assert.equal(normalizeSettings({ extraEditableExtensions: 'tf hcl' }).extraEditableExtensions, 'tf hcl');
  assert.equal(normalizeSettings({ extraEditableExtensions: 'bad/one' }), undefined);
  assert.deepEqual(buildSettingsWritePayload({ showRuler: true }, { extraEditableExtensions: 'tf' }), { showRuler: true, extraEditableExtensions: 'tf' });
});
