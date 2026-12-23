import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ownWords } from '../token-usage.ts';

const RUN = 'library/demo/feature/android/runs/2000-01-01-r9-full';

test('a run is named by what the conversation says or does, not by attached context or tool output', () => {
  // the user's words and a brief
  assert.match(ownWords({ type: 'user', message: { content: `Run segment R3-a of ${RUN}` } }), /r9-full/);
  // the session's own tool calls that act on it
  assert.match(ownWords({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Bash', input: { command: `node scripts/run-log.ts ${RUN} next` } }] } }), /r9-full/);
  // tool output (a `git status` or `ls` listing), the git status snapshot the app attaches and a reminder do not
  assert.equal(ownWords({ type: 'user', message: { content: [{ type: 'tool_result', content: `?? ${RUN}/` }] } }), '');
  assert.equal(ownWords({ type: 'attachment', content: `?? ${RUN}/` }), '');
  assert.equal(ownWords({ type: 'api-request-blob', message: { content: [{ type: 'text', text: `?? ${RUN}/` }] } }), '');
  assert.doesNotMatch(ownWords({ type: 'user', message: { content: `go on <system-reminder>?? ${RUN}/</system-reminder>` } }), /r9-full/);
});

const said = (name: string, input: any) => ownWords({ type: 'assistant', message: { content: [{ type: 'tool_use', name, input }] } });
test('looking into a run does not name it; working on it does', () => {
  // prose, reads and searches
  assert.equal(ownWords({ type: 'assistant', message: { content: [{ type: 'text', text: `see ${RUN}` }] } }), '');
  assert.equal(said('Read', { file_path: `/x/${RUN}/run-state.md` }), '');
  assert.equal(said('Grep', { pattern: 'Fail', path: RUN }), '');
  // read-only shell, with the folder in a variable, a heredoc and a scratch script
  for (const command of [
    `cd /repo; R=${RUN}; ls -la $R; wc -l $R/tokens.jsonl; head -c 1500 $R/tokens.jsonl; tail -n 3 $R/tokens.jsonl`,
    `grep -l "2000-01-01-r9-full" ~/.claude/projects/p/*.jsonl 2>/dev/null`,
    `cat > /private/tmp/claude-501/s/1/scratchpad/cmp.mjs <<'EOF'\nconsole.log(1)\nEOF\nnode /private/tmp/claude-501/s/1/scratchpad/cmp.mjs ${RUN}/tokens.jsonl $(ls -t p/*.jsonl | head -8)`,
    `F=library/demo/feature/android; R=$F/runs/2000-01-01-r9-full; sed -n 1,40p $R/run-state.md | grep -n "a|b"`,
    `node scripts/token-ledger.ts demo/feature; git log --oneline -- ${RUN}`,
  ]) assert.doesNotMatch(said('Bash', { command }), /r9-full/, command);
  // acting on it: a run script through a variable, a write into it, a move, a commit, an edit, a brief
  for (const command of [
    `R=${RUN}; node scripts/run-log.ts $R carry --dry 2>&1 | tail -40`,
    `F=library/demo/feature/android; R=$F/runs/2000-01-01-r9-full; node scripts/segment-brief.ts $R R4-a`,
    `echo done >> ${RUN}/observations.md`,
    `cat <<'EOF' | tee ${RUN}/notes.md\nx\nEOF`,
    `mv ${RUN}/a.png ~/.Trash/`,
    `git add ${RUN}/results.csv && git commit -m x`,
    `sed -i '' 's/a/b/' ${RUN}/results.csv`,
    `node scripts/token-ledger.ts demo/feature --apply; R=${RUN}; node -e "x" $R`,
  ]) assert.match(said('Bash', { command }), /r9-full/, command);
  assert.match(said('Edit', { file_path: `/x/${RUN}/run-state.md`, old_string: 'a', new_string: 'b' }), /r9-full/);
  assert.doesNotMatch(said('Edit', { file_path: '/x/README.md', old_string: 'a', new_string: RUN }), /r9-full/);
  assert.match(said('Agent', { prompt: `Run segment R4-a of spec agent v2 run ${RUN}` }), /r9-full/);
});
