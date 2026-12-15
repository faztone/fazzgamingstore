const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function setup(client) {
  const elements = new Map();
  function element(id) {
    if (!elements.has(id)) elements.set(id, {
      value: '', textContent: '', innerHTML: '',
      classList: { toggle() {}, add() {}, remove() {} }
    });
    return elements.get(id);
  }
  const context = vm.createContext({
    window: { FAZZ_SUPABASE_CONFIG: { url: 'https://example.supabase.co', anonKey: 'public' },
      supabase: { createClient: () => client } },
    document: { addEventListener() {}, getElementById: element },
    console: { error() {}, warn() {} }, Date, Map, setTimeout, clearTimeout
  });
  vm.runInContext(fs.readFileSync('js/app.js', 'utf8'), context);
  vm.runInContext("state.activeDetailId = 'FZZ-101'; showToast = () => {};", context);
  return { context, element, run: (code) => vm.runInContext(code, context) };
}

test('submits and reloads comments for the selected post', async () => {
  const rows = [];
  const client = { from(table) {
    assert.equal(table, 'customer_comments');
    return {
      async insert(row) { rows.push({ ...row, created_at: new Date().toISOString() }); return { error: null }; },
      select() { return { eq(column, id) {
        assert.equal(column, 'post_id');
        return { order() { return { async limit() { return { data: rows.filter(r => r.post_id === id), error: null }; } }; } };
      } }; }
    };
  } };
  const { context, element, run } = setup(client);
  element('commentAuthorInput').value = ' Rina ';
  element('commentTextInput').value = ' Masih ready? ';
  const button = { disabled: false };
  await context.submitPostComment({ preventDefault() {}, currentTarget: { querySelector: () => button } });
  assert.equal(rows[0].post_id, 'FZZ-101');
  assert.equal(rows[0].body, 'Masih ready?');
  assert.equal(run('state.comments["FZZ-101"][0].author'), 'Rina');
  assert.equal(element('commentTextInput').value, '');
  assert.equal(button.disabled, false);
});

test('keeps the draft when Supabase rejects an insert', async () => {
  const { context, element } = setup({ from: () => ({ insert: async () => ({ error: new Error('denied') }) }) });
  element('commentAuthorInput').value = 'Rina';
  element('commentTextInput').value = 'Halo';
  const button = { disabled: false };
  await context.submitPostComment({ preventDefault() {}, currentTarget: { querySelector: () => button } });
  assert.equal(element('commentTextInput').value, 'Halo');
  assert.match(element('commentFeedback').textContent, /gagal dikirim/);
  assert.equal(button.disabled, false);
});

test('explains common Supabase errors', () => {
  const { context } = setup({});
  assert.match(context.describeCommentError({ code: '42501' }), /RLS/);
  assert.match(context.describeCommentError({ code: 'PGRST205' }), /customer_comments/);
  assert.match(context.describeCommentError({ message: 'Invalid API key' }), /publishable key/);
  assert.match(context.describeCommentError({ message: 'Failed to fetch' }), /menghubungi/);
});
