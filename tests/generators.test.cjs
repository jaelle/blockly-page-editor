const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function setup() {
  const JavaScript = {
    ORDER_ATOMIC: 0,
    valueToCode: (block, key) => block.values?.[key] || '',
    statementToCode: (block, key) => block.statements?.[key] || '',
  };
  vm.runInNewContext(fs.readFileSync('javascript.js', 'utf8'), {Blockly: {JavaScript}});
  const field = value => ({getFieldValue: () => value});
  const text = value => JavaScript.page_text(field(value))[0];
  return {JavaScript, field, text};
}

function page() {
  const elements = {
    header: {textContent: 'Original title', style: {}},
    description: {textContent: 'Original paragraph', style: {}},
  };
  for (const element of Object.values(elements)) {
    Object.defineProperty(element, 'innerHTML', {set() {throw Error('Use literal text');}});
  }
  const document = {body: {style: {}}, getElementById: id => elements[id]};
  return {document, elements};
}

test('generated code applies connected text and color settings', () => {
  const {JavaScript: js, field, text} = setup();
  const target = page();
  const header = js.page_header({values: {
    header_text: text('A new title'),
    page_color: js.color_red(field('#123456'))[0],
  }});
  const code = js.page_settings({values: {
    page_color: js.color_white(field('#eeeeee'))[0],
    page_background: js.color_black(field('#101010'))[0],
    page_paragraph: text('A new paragraph'),
  }, statements: {page_header: header}});
  vm.runInNewContext(code, target);
  assert.equal(target.elements.header.textContent, 'A new title');
  assert.equal(target.elements.description.textContent, 'A new paragraph');
  assert.equal(target.document.body.style.color, '#eeeeee');
  assert.equal(target.document.body.style.backgroundColor, '#101010');
  assert.equal(target.elements.header.style.color, '#123456');
});

test('quotes, newlines, Unicode, and HTML-like text stay literal', () => {
  const {JavaScript: js, text} = setup();
  const target = page();
  const value = 'Jaelle’s "page" \\ path\n✨ <img src=x onerror="pwned=true">\'; pwned=true; //';
  const code = js.page_header({values: {header_text: text(value)}});
  const context = {...target, pwned: false};
  vm.runInNewContext(code, context);
  assert.equal(target.elements.header.textContent, value);
  assert.equal(context.pwned, false);
});

test('unconnected inputs preserve existing content and styles', () => {
  const {JavaScript: js} = setup();
  const target = page();
  vm.runInNewContext(js.page_settings({}) + js.page_header({}), target);
  assert.equal(target.elements.header.textContent, 'Original title');
  assert.equal(target.elements.description.textContent, 'Original paragraph');
  assert.deepEqual(target.document.body.style, {});
});

test('all color blocks use the selected picker value', () => {
  const {JavaScript: js, field} = setup();
  for (const name of ['blue', 'red', 'green', 'black', 'white']) {
    assert.equal(js['color_' + name](field('#abcdef'))[0], '"#abcdef"');
  }
});

test('an explicitly empty text block clears text', () => {
  const {JavaScript: js, text} = setup();
  const target = page();
  vm.runInNewContext(js.page_settings({values: {page_paragraph: text('')}}), target);
  assert.equal(target.elements.description.textContent, '');
});

test('run control handles loading, readiness, success, and errors', () => {
  const target = page();
  target.elements.editor_status = {textContent: ''};
  target.elements.button_run = {disabled: true};
  const window = {};
  vm.runInNewContext(fs.readFileSync('blockly_inject.js', 'utf8'), {...target, window, console: {error() {}}});
  window.run_code();
  assert.match(target.elements.editor_status.textContent, /still loading/);
  const Blockly = {mainWorkspace: {}, JavaScript: {workspaceToCode: () => 'document.getElementById("header").textContent = "Done";'}};
  window.blockly_loaded(Blockly);
  assert.equal(target.elements.button_run.disabled, false);
  window.run_code();
  assert.equal(target.elements.header.textContent, 'Done');
  assert.equal(target.elements.editor_status.textContent, 'Page updated.');
  Blockly.JavaScript.workspaceToCode = () => {throw Error('Disconnected block');};
  assert.doesNotThrow(() => window.run_code());
  assert.match(target.elements.editor_status.textContent, /could not run/);
});
