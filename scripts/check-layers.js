import * as sass from 'sass';

const { css } = sass.compile('src/styles/main.scss');

// Усе, що лежить у @layer, має відступ. Рядок без відступу (крім службових) означає стиль поза шаром
const leaks = css
  .split('\n')
  .map((text, index) => ({ line: index + 1, text }))
  .filter(({ text }) => text && !/^\s/.test(text) && !/^(@layer\b|@charset\b|\}|\/\*)/.test(text));

if (leaks.length > 0) {
  console.error('Styles outside of @layer:');
  for (const { line, text } of leaks) {
    console.error(`  ${line}: ${text}`);
  }
  process.exit(1);
}

console.log('✓ all styles are inside @layer');
