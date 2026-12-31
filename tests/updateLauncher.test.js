const test = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const { launchVisibleInstaller } = require('../src/main/updates');

test('запускает обычный видимый установщик и закрывает приложение только после spawn', async () => {
  const child = new EventEmitter();
  child.unrefCalled = false;
  child.unref = () => { child.unrefCalled = true; };
  let args, options, exitCode = null;
  const pending = launchVisibleInstaller((...values) => {
    args = values;
    return child;
  }, 'C:\\Temp\\setup.exe', 'C:\\Program Files\\Redmine Companion', code => { exitCode = code; });
  assert.equal(exitCode, null, 'приложение не завершается до запуска процесса');
  assert.equal(args[0], 'C:\\Temp\\setup.exe');
  assert.deepEqual(args[1], ['/D=C:\\Program Files\\Redmine Companion']);
  assert.equal(args[2].windowsHide, false);
  assert.equal(args[2].detached, true);
  child.emit('spawn');
  assert.deepEqual(await pending, { started: true });
  assert.equal(child.unrefCalled, true);
  assert.equal(exitCode, 0);
});

test('при ошибке запуска не закрывает приложение и возвращает понятную ошибку', async () => {
  const child = new EventEmitter();
  child.unref = () => {};
  let exitCalled = false;
  const pending = launchVisibleInstaller(() => child, 'C:\\Temp\\setup.exe', 'C:\\Program Files\\App', () => { exitCalled = true; });
  child.emit('error', new Error('EACCES'));
  await assert.rejects(pending, /Не удалось запустить установщик: EACCES/);
  assert.equal(exitCalled, false);
});
